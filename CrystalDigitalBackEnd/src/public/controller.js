import { randomUUID } from "node:crypto";
import mongoose from "mongoose";
import { ProductModel } from "../admin/products/model.js";
import { CategoryModel } from "../admin/categories/model.js";
import { GalleryModel } from "../admin/gallery/model.js";
import { TestimonialModel } from "../admin/testimonials/model.js";
import { SettingModel } from "../admin/settings/model.js";
import { QuoteModel, QUOTE_EMAIL_PATTERN } from "../admin/quotes/model.js";
import { SubscriberModel, SUBSCRIBER_EMAIL_PATTERN } from "../admin/subscribers/model.js";
import { fail, mapDoc } from "../utils/crud.js";
import {
  notifySubmitterOfEnquiry,
  notifySubscriberOfConfirmation,
  isTestAddress,
} from "../utils/notifications.js";
import { addContactToSegment, removeContactFromSegment } from "../utils/mailer.js";
import { verifySubscriberToken } from "../utils/subscribeTokens.js";
import { uploadImage } from "../claudinery/claudineryService.js";
import { ALLOWED_IMAGE_MIME_TYPES } from "../middleware/imageUpload.js";

// The public read shape of a product. `id` is the SLUG, not the Mongo id: the
// site's /products/:slug URLs are slug-based, and the gallery lightbox resolves
// its linkedProductId to a slug to match (see getPublicGallery). imgPublicId is
// deliberately absent — it is the key that destroys the Cloudinary asset and has
// no business being public.
const publicProduct = (doc) => ({
  id: doc.slug,
  slug: doc.slug,
  name: doc.name,
  img: doc.imgUrl,
  desc: doc.desc,
  fullDesc: doc.fullDesc,
  cat: doc.cat,
  features: doc.features,
  price: doc.price,
  allowImageUpload: Boolean(doc.allowImageUpload),
  customizationFields: doc.customizationFields,
  tags: doc.tags,
  sizes: doc.sizes,
  // The products listing sorts by "Newest", so the timestamp has to reach the
  // browser — the API itself returns them oldest-first.
  createdAt: doc.createdAt,
});

// Gallery items are addressed by their own id (only products use slugs), and
// carry the same public fields the lightbox grid renders.
const publicGallery = (doc) => ({
  id: String(doc._id),
  label: doc.label,
  cat: doc.cat,
  img: doc.imgUrl,
  linkedProductId: doc.linkedProductId,
});

// Testimonials as the home page renders them; no admin-only fields exist here.
const publicTestimonial = (doc) => ({
  id: String(doc._id),
  name: doc.name,
  company: doc.company,
  text: doc.text,
  rating: doc.rating,
});

// GET /api/categories — the filter pills on the home and gallery pages.
export const getPublicCategories = async (_req, res) => {
  try {
    // Same order the admin arranged them in — this list *is* the filter pills on
    // the home and gallery pages, so the ordering is visible copy, not noise.
    // Hidden categories stay in the database and still work via ?cat= links.
    const docs = await CategoryModel.find({ hidden: { $ne: true } }).sort({ order: 1, name: 1 });
    res.json({
      status: true,
      data: docs.map((doc) => ({ id: String(doc._id), name: doc.name, order: doc.order })),
    });
  } catch (error) {
    fail(res, error);
  }
};

// ── Public listing pagination ────────────────────────────────────────────────
//
// Products and gallery used to come back as one big array and the browser did
// the filtering, sorting and "Load more" slicing. That meant the whole catalogue
// (and every image URL) was downloaded up front. These endpoints now page on the
// server: the browser asks for one page, with the category/sort/search applied
// in the query.

const DEFAULT_PAGE_SIZE = 12;
const MAX_PAGE_SIZE = 60;

// The pills treat "uncategorized" as a filter of its own, but the column stores
// "" / null / missing rather than a magic string.
const UNCATEGORIZED_LABEL = "Uncategorized";
const UNCATEGORIZED_FILTER = {
  $or: [{ cat: "" }, { cat: { $exists: false } }, { cat: null }],
};

const escapeRegex = (value) =>
  String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Clamp ?page/?limit so a crafted URL cannot ask for page 1,000,000 or limit 1e9.
const readPaging = (req) => {
  const rawPage = Number.parseInt(req.query.page, 10);
  const rawLimit = Number.parseInt(req.query.limit, 10);

  const page = Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1;
  const pageSize =
    Number.isFinite(rawLimit) && rawLimit > 0
      ? Math.min(rawLimit, MAX_PAGE_SIZE)
      : DEFAULT_PAGE_SIZE;

  return { page, pageSize, skip: (page - 1) * pageSize };
};

// Translate the pill's ?cat= value into a Mongo match. "All"/absent means no
// filter; "Uncategorized" means the empty/null/missing column.
const categoryQuery = (cat) => {
  const value = String(cat ?? "").trim();
  if (!value || value === "All") return {};
  if (value === UNCATEGORIZED_LABEL) return UNCATEGORIZED_FILTER;
  return { cat: value };
};

const PRODUCT_SORTS = {
  newest: { createdAt: -1 },
  "name-asc": { name: 1 },
  "name-desc": { name: -1 },
};

// How many rows would sit under the "Uncategorized" pill, so the pill only shows
// when there is actually something to find there. Scoped by `base` so products
// only count published rows.
const countUncategorized = (Model, base = {}) =>
  Object.keys(base).length
    ? Model.countDocuments({ $and: [base, UNCATEGORIZED_FILTER] })
    : Model.countDocuments(UNCATEGORIZED_FILTER);

const paginated = (items, total, page, pageSize, uncategorizedCount) => ({
  items,
  total,
  page,
  pageSize,
  totalPages: Math.ceil(total / pageSize),
  uncategorizedCount,
});

// GET /api/products — what the site is allowed to show, one page at a time.
// Query: page, limit, cat, sort (newest|name-asc|name-desc), q (name/desc search).
export const getPublicProducts = async (req, res) => {
  try {
    const { page, pageSize, skip } = readPaging(req);

    // Only products carrying a slug are published to the site — a slug is what
    // the public /products/:slug URLs resolve against, so a product without one
    // is unreachable and must not be listed.
    const base = { slug: { $exists: true, $ne: "" } };
    const cat = categoryQuery(req.query.cat);

    const search = String(req.query.q ?? "").trim();
    const searchQuery = search
      ? {
          $or: [
            { name: { $regex: escapeRegex(search), $options: "i" } },
            { desc: { $regex: escapeRegex(search), $options: "i" } },
          ],
        }
      : {};

    const parts = [base, cat, searchQuery].filter(
      (part) => Object.keys(part).length > 0
    );
    const query = parts.length ? { $and: parts } : {};

    // _id is the tiebreaker so rows with equal sort keys keep a stable order
    // across pages (no duplicates/omissions when paging).
    const sort = PRODUCT_SORTS[String(req.query.sort ?? "")] ?? PRODUCT_SORTS.newest;

    const [docs, total, uncategorized] = await Promise.all([
      ProductModel.find(query)
        .sort({ ...sort, _id: 1 })
        .skip(skip)
        .limit(pageSize),
      ProductModel.countDocuments(query),
      countUncategorized(ProductModel, base),
    ]);

    res.json({
      status: true,
      data: paginated(docs.map(publicProduct), total, page, pageSize, uncategorized),
    });
  } catch (error) {
    res.status(500).json({ status: false, message: error.message });
  }
};

// GET /api/products/:slug — a single published product. The detail page used to
// find this row in the full catalogue it had already downloaded; now it asks for
// just the one product.
export const getPublicProduct = async (req, res) => {
  try {
    const slug = String(req.params.slug ?? "").trim();

    if (!slug) {
      return res.status(404).json({ status: false, message: "Product not found" });
    }

    const doc = await ProductModel.findOne({ slug });

    if (!doc) {
      return res.status(404).json({ status: false, message: "Product not found" });
    }

    res.json({ status: true, data: publicProduct(doc) });
  } catch (error) {
    res.status(500).json({ status: false, message: error.message });
  }
};

// GET /api/gallery — one page of gallery items, oldest first so the grid order
// stays stable. Query: page, limit, cat.
export const getPublicGallery = async (req, res) => {
  try {
    const { page, pageSize, skip } = readPaging(req);
    const cat = categoryQuery(req.query.cat);
    const query = Object.keys(cat).length ? cat : {};

    const [docs, total, uncategorized] = await Promise.all([
      GalleryModel.find(query)
        .sort({ createdAt: 1, _id: 1 })
        .skip(skip)
        .limit(pageSize)
        .lean(),
      GalleryModel.countDocuments(query),
      countUncategorized(GalleryModel),
    ]);

    // The admin links a gallery item to a product by its Mongo `_id` (the only id
    // the dashboard knows), but the public product id is its slug. Resolve the
    // ids that appear on THIS page only — previously every product was loaded to
    // build the map, which defeats the point of paging.
    const linkedIds = [
      ...new Set(docs.map((doc) => doc.linkedProductId).filter(Boolean)),
    ];
    const slugFor = new Map();
    const priceFor = new Map();

    if (linkedIds.length > 0) {
      const objectIds = linkedIds.filter((id) => mongoose.isValidObjectId(id));
      const products = await ProductModel.find({
        slug: { $exists: true, $ne: "" },
        $or: [
          ...(objectIds.length > 0 ? [{ _id: { $in: objectIds } }] : []),
          { slug: { $in: linkedIds } },
        ],
      })
        .select("_id slug price")
        .lean();

      for (const p of products) {
        slugFor.set(String(p._id), p.slug);
        slugFor.set(p.slug, p.slug);
        priceFor.set(String(p._id), p.price ?? "");
        priceFor.set(p.slug, p.price ?? "");
      }
    }

    // An unresolvable link — deleted or slugless product — becomes "", i.e. no
    // button, rather than a dead route.
    const items = docs.map((doc) => {
      const linked = slugFor.get(doc.linkedProductId || "") ?? "";
      return {
        ...publicGallery(doc),
        linkedProductId: linked,
        linkedProductPrice: linked
          ? priceFor.get(doc.linkedProductId || "") ?? ""
          : "",
      };
    });

    res.json({
      status: true,
      data: paginated(items, total, page, pageSize, uncategorized),
    });
  } catch (error) {
    fail(res, error);
  }
};

// GET /api/testimonials — home-page quotes, oldest first.
export const getPublicTestimonials = async (req, res) => {
  try {
    const docs = await TestimonialModel.find().sort({ createdAt: 1 });
    res.json({ status: true, data: docs.map(publicTestimonial) });
  } catch (error) {
    res.status(500).json({ status: false, message: error.message });
  }
};

// GET /api/settings — the business details the site's footer/contact/about copy
// is built from. `null` only on a database with no settings row yet.
export const getPublicSettings = async (req, res) => {
  try {
    const doc = await SettingModel.findOne();
    if (!doc) {
      return res.json({ status: true, data: null });
    }
    // mapDoc, like every other route: it is what turns Mongo's _id/__v into the
    // public `id`. This one used to hand back doc.toObject() verbatim.
    res.json({ status: true, data: mapDoc(doc) });
  } catch (error) {
    res.status(500).json({ status: false, message: error.message });
  }
};

// Trim and hard-cap every public string at `max`, so a crafted body cannot
// write an absurd value past the schema's maxlength.
const field = (value, max) => String(value ?? "").trim().slice(0, max);

// Reads the customer's answers to the product's customizationFields and checks
// them against the product's own definition. The product is loaded from its
// slug rather than trusting the posted labels, which is the whole point: the
// browser enforces "required" as a courtesy, this is what actually holds.
//
// Returns the pairs to store plus any per-label errors. An answer to a field the
// product does not define is dropped rather than rejected — the admin deleted the
// field between page load and submit, and that is not the customer's fault.
const readCustomization = (product, raw) => {
  // The form posts multipart, so this arrives as a JSON string rather than an
  // array. A JSON body (the contact form, or curl) gives a real array. Anything
  // else is treated as "nothing answered" rather than throwing on a bad cast.
  let rows = raw;

  if (typeof rows === "string") {
    try {
      rows = JSON.parse(rows);
    } catch {
      rows = [];
    }
  }

  const posted = new Map(
    (Array.isArray(rows) ? rows : []).map((row) => [
      field(row?.label, 120),
      field(row?.value, 1000),
    ])
  );

  const stored = [];
  const errors = {};

  for (const def of product?.customizationFields ?? []) {
    const value = posted.get(def.label) ?? "";

    if (def.required && !value) {
      errors[`customization.${def.label}`] = `${def.label} is required.`;
      continue;
    }

    // Truncated rather than rejected: a long answer is a nuisance, not an
    // attack, and the field's own maxLength is the admin's stated limit.
    stored.push({
      label: def.label,
      value: value.slice(0, def.maxLength ?? 300),
    });
  }

  return { stored, errors };
};

// Customer artwork is named randomly rather than after the file the customer
// chose. A predictable public_id ("logo-final") means anyone can enumerate the
// quote-artwork folder and read other customers' designs before they are
// publicly launched. The original name is kept on the document as `attachment`
// so the admin still recognises it.
const artworkId = () => randomUUID().replace(/-/g, "");

// Uploads the customer's artwork and writes the link onto the saved quote.
// Never throws: a Cloudinary outage must cost the artwork, never the enquiry,
// which is already in the database by the time this runs.
//
// A file that is not a raster image is skipped rather than uploaded. The route
// deliberately does not filter by mimetype (see middleware/imageUpload.js), so a
// customer who attaches a PDF keeps their quote and the admin sees the usual
// "ask them to email it" fallback.
const attachArtwork = async (doc, file) => {
  if (!ALLOWED_IMAGE_MIME_TYPES.includes(file.mimetype)) {
    console.warn(`[quotes] ${doc._id} artwork is ${file.mimetype}, not an image — skipped`);
    return doc;
  }

  try {
    const uploaded = await uploadImage(file.buffer, {
      folder: "quote-artwork",
      mimetype: file.mimetype,
      publicId: artworkId(),
      // maxWidth 0 keeps the original pixels. Artwork is judged on print
      // resolution, so the 1600px limit applied to product photos would
      // destroy the detail the admin needs to see.
      maxWidth: 0,
    });

    const updated = await QuoteModel.findByIdAndUpdate(
      doc._id,
      { attachmentUrl: uploaded.url, attachmentPublicId: uploaded.publicId },
      { returnDocument: "after" }
    );

    return updated ?? doc;
  } catch (error) {
    console.error(`[quotes] artwork upload failed for ${doc._id}:`, error.message);
    return doc;
  }
};

// POST /api/quotes — the public quote/contact submission. Validation is
// hand-rolled so the messages are human-readable, the document is built field
// by field (server-owned status), and both the artwork upload and the owner
// alert run after the row exists so neither can cost the enquiry.
export const createPublicQuote = async (req, res) => {
  // Honeypot: the field is hidden from humans, so anything in it is a bot.
  // Answer 201 anyway — replying with an error tells the bot it was caught.
  //
  // This runs before the file is looked at, so a bot cannot use the honeypot
  // endpoint as free image hosting for your Cloudinary account.
  if (field(req.body.website, 200)) {
    return res.status(201).json({ status: true, data: { id: null, received: true } });
  }

  const name = field(req.body.name, 120);
  const email = field(req.body.email, 160).toLowerCase();
  const message = field(req.body.message, 2000);

  const errors = {};

  if (!name) {
    errors.name = "Please enter your name.";
  }

  if (!email) {
    errors.email = "Please enter your email address.";
  } else if (!QUOTE_EMAIL_PATTERN.test(email)) {
    errors.email = "Please enter a valid email address.";
  }

  const productSlug = field(req.body.productSlug, 160);

  // A custom-product request asks for something that does not match the catalogue
  // product it started from, so the product's size list and required
  // customization fields must NOT be enforced — the customer describes the piece
  // in `message` instead. Multipart posts it as the string "true".
  const isCustom = field(req.body.isCustom, 10) === "true";

  // Whether an attached file may be stored. True for a general enquiry (the
  // contact form never sends one, so there is nothing to gate) and for a custom
  // request (the reference image is the point); for a product-scoped quote it
  // mirrors the product's admin-set flag.
  let artworkAllowed = true;

  // A product-scoped quote has to resolve to a real product before its size and
  // customization rules can be checked. The general contact form posts no slug,
  // so this is skipped entirely for it rather than being an error.
  let product = null;

  if (productSlug) {
    product = await ProductModel.findOne({ slug: productSlug }).lean();

    if (!product) {
      errors.product = "This product is no longer available.";
    }
  }

  if (product && !isCustom) {
    const size = field(req.body.size, 80);

    // Only enforced when the product actually offers sizes — a one-size product
    // must not demand one, and the sizes themselves are the admin's list, so an
    // invented size is rejected rather than stored.
    if (product.sizes.length > 0) {
      if (!size) {
        errors.size = "Please select a size.";
      } else if (!product.sizes.includes(size)) {
        errors.size = "Please select a valid size.";
      }
    }

    const answers = readCustomization(product, req.body.customization);
    Object.assign(errors, answers.errors);
    req.quoteCustomization = answers.stored;

    // The artwork upload is only accepted for a product whose admin turned it on.
    // Products without the flag drop the file rather than reject the quote, so
    // the endpoint is never free image hosting.
    artworkAllowed = product.allowImageUpload === true;
  }

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({
      status: false,
      message: "Please fix the highlighted fields.",
      errors,
    });
  }

  try {
    // Built field by field rather than spreading req.body: "status" and the
    // timestamps are server-owned, so a crafted POST cannot pre-close its own
    // quote or backdate it.
    let doc = await QuoteModel.create({
      name,
      email,
      message,
      phone: field(req.body.phone, 40),
      product: field(req.body.product, 160),
      productSlug,
      size: field(req.body.size, 80),
      service: field(req.body.service, 120),
      quantity: field(req.body.quantity, 20),
      neededBy: field(req.body.neededBy, 40),
      isCustom,
      customization: req.quoteCustomization ?? [],
      // Taken from the uploaded part rather than a separate field, so the name
      // the admin reads always describes the image that was actually stored.
      // A file on a product that does not accept uploads is ignored outright.
      attachment:
        req.file && artworkAllowed
          ? field(req.file.originalname, 160)
          : field(req.body.attachment, 160),
      status: "new",
    });

    // The artwork rides along on this same request rather than being uploaded
    // when the file was picked, so a customer who attaches a file and then
    // abandons the form leaves nothing behind on Cloudinary. The quote row is
    // written first, so the worst case is a quote with the filename and no
    // image — the state the form used to be in permanently.
    if (req.file && artworkAllowed && !req.artworkOverBudget) {
      doc = await attachArtwork(doc, req.file);
    } else if (req.file && !artworkAllowed) {
      console.warn(`[artwork] ${doc._id} product does not accept image uploads — file dropped`);
    } else if (req.file) {
      console.warn(`[artwork] over daily budget — ${doc._id} saved without its image`);
    }

    // One confirmation to the submitter (quote receipt or "message received").
    // No owner alert: the admin reads enquiries in the dashboard, and this keeps
    // Resend's 100/day free tier for the three emails that matter. Fire-and-forget
    // — the row is already saved, so a mail outage must not fail the submission.
    notifySubmitterOfEnquiry(doc);

    res.status(201).json({
      status: true,
      data: { id: String(doc._id), createdAt: doc.createdAt },
    });
  } catch (error) {
    fail(res, error, 400);
  }
};




// ── Newsletter ────────────────────────────────────────────────────────────────

// The email itself is never echoed back, and neither is the stored document.
// The one thing the response does reveal is whether the address was already
// confirmed, because otherwise somebody who is already subscribed gets told to
// "check your inbox" for a mail that will never arrive.
export const createPublicSubscriber = async (req, res) => {
  // Honeypot, exactly as on the quote form: hidden from humans, so anything in
  // it is a bot. Answer 201 without storing anything.
  if (field(req.body.website, 200)) {
    return res.status(201).json({
      status: true,
      data: { id: null, alreadySubscribed: false },
    });
  }

  const email = field(req.body.email, 160).toLowerCase();

  if (!email) {
    return res.status(400).json({
      status: false,
      message: "Please fix the highlighted fields.",
      errors: { email: "Please enter your email address." },
    });
  }

  if (!SUBSCRIBER_EMAIL_PATTERN.test(email)) {
    return res.status(400).json({
      status: false,
      message: "Please fix the highlighted fields.",
      errors: { email: "Please enter a valid email address." },
    });
  }

  try {
    const existing = await SubscriberModel.findOne({ email });

    // Already confirmed: nothing to do and nothing to send. Silently succeeding
    // is right here — this is the path a repeat visitor takes, and an error
    // would read as "we rejected you".
    if (existing?.status === "active") {
      return res.status(201).json({
        status: true,
        data: { id: String(existing._id), alreadySubscribed: true },
      });
    }

    // Reused rather than re-inserted, because `email` is uniquely indexed: a
    // fresh row would be an E11000. This covers both "clicked subscribe twice,
    // never confirmed" and "unsubscribed, then came back" — the second sets
    // status back to pending so the confirmation link is what re-activates it.
    const doc = existing
      ? await SubscriberModel.findByIdAndUpdate(
          existing._id,
          { status: "pending", unsubscribedAt: null },
          { returnDocument: "after", runValidators: true }
        )
      : await SubscriberModel.create({ email, status: "pending" });

    // Fire-and-forget, like the owner alert: the row is saved either way, and a
    // mail outage must not read as a failed subscription. The person can always
    // submit the form again to get another link.
    notifySubscriberOfConfirmation(doc);

    res.status(201).json({
      status: true,
      data: { id: String(doc._id), alreadySubscribed: false },
    });
  } catch (error) {
    // Two identical submissions racing past the findOne above. The winner has
    // already stored the row and sent the link, so this is a success too.
    if (error.code === 11000) {
      return res.status(201).json({
        status: true,
        data: { id: null, alreadySubscribed: false },
      });
    }

    fail(res, error, 400);
  }
};




// One reply for every bad/expired/wrong-purpose token. It never distinguishes
// between them, so a probed URL learns nothing about what was wrong with it.
const badToken = (res) =>
  res.status(400).json({
    status: false,
    message:
      "This link is invalid or has expired. Please use the most recent email we sent you.",
  });



// Step two of the double opt-in. POSTed from a page on the site rather than
// linked straight at this endpoint: email clients auto-follow links with
// security scanners, and a GET would let those scanners confirm every
// subscription before the person ever saw it.
export const confirmPublicSubscriber = async (req, res) => {
  const email = verifySubscriberToken(field(req.body.token, 2000), "confirm");

  if (!email) {
    return badToken(res);
  }

  try {
    const doc = await SubscriberModel.findOne({ email });

    if (!doc) {
      return res.status(404).json({
        status: false,
        message: "We couldn't find that subscription. Please subscribe again.",
      });
    }

    // A confirmation link that outlived an unsubscribe must not undo the
    // unsubscribe. Re-subscribing goes through the footer form, which puts the
    // row back to pending and issues a fresh link.
    if (doc.status === "unsubscribed") {
      return res.status(409).json({
        status: false,
        message: "You unsubscribed from this list. Subscribe again to rejoin.",
      });
    }

    const confirmed = await SubscriberModel.findByIdAndUpdate(
      doc._id,
      { status: "active", confirmedAt: new Date() },
      { returnDocument: "after" }
    );

    // The Resend segment is the real broadcast audience, so a confirmation has
    // to put the address on it too — otherwise the row says "active" but the
    // newsletter would never reach them. Fire-and-forget: the row is already
    // saved and a provider hiccup must not fail a valid confirm.
    if (!isTestAddress(confirmed.email)) addContactToSegment(confirmed.email);

    res.json({ status: true, data: { email: confirmed.email } });
  } catch (error) {
    fail(res, error);
  }
};



// Deliberately idempotent: unsubscribing twice, or clicking a very old link, is
// a 200 rather than an error. It is a one-way request and there is nothing to
// retry.
export const unsubscribePublicSubscriber = async (req, res) => {
  const email = verifySubscriberToken(field(req.body.token, 2000), "unsubscribe");

  if (!email) {
    return badToken(res);
  }

  try {
    const doc = await SubscriberModel.findOneAndUpdate(
      { email },
      { status: "unsubscribed", unsubscribedAt: new Date() },
      { returnDocument: "after" }
    );

    if (!doc) {
      return res.status(404).json({
        status: false,
        message: "We couldn't find that subscription — you may already be off the list.",
      });
    }

    // Mirror the DB status onto the Resend segment so an opted-out address stops
    // being part of the broadcast audience. Fire-and-forget, same reasoning as
    // the confirm path.
    if (!isTestAddress(doc.email)) removeContactFromSegment(doc.email);

    res.json({ status: true, data: { email: doc.email } });
  } catch (error) {
    fail(res, error);
  }
};
