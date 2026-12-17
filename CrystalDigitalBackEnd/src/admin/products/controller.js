import { deleteImage } from "../../claudinery/claudineryService.js";
import {
  deleteOne,
  fail,
  getAll,
  mapDoc,
  readBool,
  readList,
  readNumber,
  readText,
  safeImageUrl,
  updateOneWithImage,
  uploadRequestImage,
} from "../../utils/crud.js";
import { ProductModel } from "./model.js";
import { enqueueProduct, removeQueuedProduct } from "../newsletter/queue.js";

const withImages = { withImages: true, afterDelete: removeQueuedProduct };

export const getProducts = getAll(ProductModel);

const hasOwn = (body, key) => Object.prototype.hasOwnProperty.call(body, key);

const setField = (source, body, key, value) => {
  if (hasOwn(source, key)) body[key] = value;
};

const parseProductBody = (input, partial = false) => {
  const source = input || {};
  const body = {};

  if (partial) {
    setField(source, body, "name", readText(source.name));
    setField(source, body, "desc", readText(source.desc));
    setField(source, body, "fullDesc", readText(source.fullDesc));
    setField(source, body, "cat", readText(source.cat));
    setField(source, body, "features", readList(source.features).map(readText));
    setField(source, body, "price", readText(source.price));
    setField(source, body, "allowImageUpload", readBool(source.allowImageUpload));
    setField(source, body, "customizationFields", readList(source.customizationFields).map((field) => ({
      label: readText(field.label),
      required: readBool(field.required),
      maxLength: readNumber(field.maxLength, 300),
    })));
    setField(source, body, "tags", readList(source.tags).map(readText));
    setField(source, body, "sizes", readList(source.sizes).map(readText));
    setField(source, body, "imgUrl", safeImageUrl(source.imgUrl));
    setField(source, body, "imgPublicId", readText(source.imgPublicId));
    return body;
  }

  return {
    name: readText(source.name),
    desc: readText(source.desc),
    fullDesc: readText(source.fullDesc),
    cat: readText(source.cat),
    features: readList(source.features).map(readText),
    price: readText(source.price),
    allowImageUpload: readBool(source.allowImageUpload),
    customizationFields: readList(source.customizationFields).map((field) => ({
      label: readText(field.label),
      required: readBool(field.required),
      maxLength: readNumber(field.maxLength, 300),
    })),
    tags: readList(source.tags).map(readText),
    sizes: readList(source.sizes).map(readText),
    imgUrl: safeImageUrl(source.imgUrl),
    imgPublicId: readText(source.imgPublicId),
  };
};

const validateProductBody = (body) => {
  if (hasOwn(body, "name") && !body.name.trim()) return false;
  if (hasOwn(body, "desc") && !body.desc.trim()) return false;
  return true;
};

// The admin form does not ask for a slug any more, so the server derives it from
// the product name. Kept deliberately naive — it only has to produce a readable,
// URL-safe segment; the uniqueness check below is what actually protects the
// column, not the quality of the transformation.
const slugify = (value) =>
  String(value || "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);

// A second "Crystal Award" must not 500 on the unique index, so collisions get a
// numeric suffix. Loops rather than one shot because a deletion can free a slug
// and a name can be reused.
const uniqueSlug = async (name) => {
  const base = slugify(name) || "product";
  let candidate = base;
  let n = 2;

  while (await ProductModel.findOne({ slug: candidate }).select("_id").lean()) {
    candidate = `${base}-${n++}`;
  }

  return candidate;
};

// Hand-written rather than the createOne factory because the slug is derived and
// de-duplicated here. A ValidationError still surfaces through fail() as a 400
// with the field map the admin modal renders. New-product announcements are sent
// separately via Resend Broadcasts, not from this endpoint.
export const createProduct = async (req, res) => {
  let uploadedPublicId = "";

  try {
    const body = parseProductBody(req.body);

    if (!validateProductBody(body)) {
      return res.status(400).json({ status: false, message: "Please fix the highlighted fields." });
    }

    const uploaded = await uploadRequestImage(req, "products");

    if (uploaded) {
      body.imgUrl = uploaded.url;
      body.imgPublicId = uploaded.publicId;
      uploadedPublicId = uploaded.publicId;
    }

    const doc = await ProductModel.create({
      ...body,
      slug: await uniqueSlug(body.name),
    });

    uploadedPublicId = "";
    enqueueProduct(doc);

    res.status(201).json({ status: true, data: mapDoc(doc) });
  } catch (error) {
    if (uploadedPublicId) await deleteImage(uploadedPublicId);
    fail(res, error, 400);
  }
};

// The update is still the generic partial-update factory, but the slug is frozen
// on an existing product: renaming "Crystal Award" to "Premium Award" must not
// break a URL that has already been printed on somebody's invoice, and
// `runValidators` would otherwise reject a body carrying no slug at all.
export const updateProduct = updateOneWithImage(ProductModel, {
  folder: "products",
  parseBody: (body) => parseProductBody(body, true),
  validate: validateProductBody,
});

export const deleteProduct = deleteOne(ProductModel, withImages);
