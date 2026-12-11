import { SettingModel } from "../admin/settings/model.js";
import { ownerEmail, sendMail, sendBroadcast } from "./mailer.js";
import { siteLink } from "./siteUrl.js";
import { signSubscriberToken } from "./subscribeTokens.js";
import { signResetToken } from "./resetTokens.js";

// Every email this business sends — built here, transported by utils/mailer.js,
// sent from the server only (a browser-side sender would ship the API key and
// make the recipient caller-controlled).
//
// Scope is deliberately small now that sending is on Resend's free tier (100/day):
//   - admin password reset
//   - confirmation to whoever submits a quote or the contact form
//   - newsletter double opt-in confirmation (part of the newsletter system)
// Owner alerts (new-enquiry/form-fill notices), per-quote status emails, and the
// per-product newsletter blast were removed. New-product announcements go out
// through Resend Broadcasts; the broadcast segment's membership is kept in sync
// by the confirm/unsubscribe handlers (see addContactToSegment /
// removeContactFromSegment in mailer.js).
//
// Everything is escaped: these bodies carry customer-supplied name/message text
// and are rendered as HTML by the mail client.

const esc = (value) =>
  String(value ?? "")
    .trim()
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

// IANA reserved example domains (RFC 2606 / RFC 6761). They can never be a real
// mailbox, and the e2e suite submits them by the dozen. Without this, a real
// Resend key would burn quota delivering to addresses that can never receive.
export const isTestAddress = (email) =>
  /@(example\.(com|net|org)|test|invalid)$/i.test(String(email ?? "").trim());

// Real contact details come from the settings doc, so the email footer stays
// correct when the admin edits the phone number.
const business = async () => {
  try {
    const doc = await SettingModel.findOne().lean();
    return {
      name: doc?.businessName || "Crystal Digital Art & Award House",
      phone: doc?.phone || "",
      address: doc?.address || "",
      hours: doc?.workingHours || "",
    };
  } catch (error) {
    console.warn("[notifications] could not read settings for the email footer:", error.message);
    return { name: "Crystal Digital Art & Award House", phone: "", address: "", hours: "" };
  }
};

// The 4th argument, when supplied, renders an "Unsubscribe" link in the footer.
// Newsletter mail passes Resend's `{{{RESEND_UNSUBSCRIBE_URL}}}` placeholder (it
// is swapped per recipient at send time); our own mail passes a signed link to
// /unsubscribe. Transactional mail (quotes, password reset) omits it.
const layout = (heading, inner, business, unsubscribeHref) => `<!doctype html>
<html>
  <body style="margin:0;padding:0;background:#F1F5F9;font-family:Segoe UI,Helvetica,Arial,sans-serif;color:#1F2937;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F1F5F9;padding:24px 0;">
      <tr><td align="center">
        <table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;background:#FFFFFF;border-radius:14px;overflow:hidden;border:1px solid #E5E7EB;">
          <tr><td style="background:linear-gradient(135deg,#2563EB,#1D4ED8);padding:22px 28px;">
            <div style="color:#FFFFFF;font-size:13px;font-weight:700;letter-spacing:2px;">CRYSTAL DIGITAL</div>
            <div style="color:#BFDBFE;font-size:11px;letter-spacing:2px;margin-top:2px;">ART &amp; AWARD HOUSE</div>
          </td></tr>
          <tr><td style="padding:28px;">
            <h1 style="margin:0 0 18px;font-size:20px;line-height:1.3;">${esc(heading)}</h1>
            ${inner}
          </td></tr>
          <tr><td style="background:#F8FAFC;border-top:1px solid #E5E7EB;padding:18px 28px;font-size:12px;color:#6B7280;line-height:1.6;">
            <strong style="color:#374151;">${esc(business.name)}</strong><br />
            ${business.phone ? esc(business.phone) : ""}
            ${business.address ? `<br />${esc(business.address)}` : ""}
            ${business.hours ? `<br />${esc(business.hours)}` : ""}
            ${unsubscribeHref ? `<div style="margin-top:12px;padding-top:12px;border-top:1px solid #E5E7EB;">You are receiving this email because you subscribed to updates from ${esc(business.name)}. <a href="${esc(unsubscribeHref)}" style="color:#6B7280;text-decoration:underline;">Unsubscribe</a></div>` : ""}
          </td></tr>
        </table>
      </td></tr>
    </table>
  </body>
</html>`;

const button = (href, text) => `
  <table role="presentation" cellpadding="0" cellspacing="0" style="margin:22px 0 0;">
    <tr><td style="border-radius:8px;background:linear-gradient(135deg,#2563EB,#1D4ED8);">
      <a href="${esc(href)}" style="display:inline-block;padding:12px 26px;font-size:15px;font-weight:600;color:#FFFFFF;text-decoration:none;border-radius:8px;">
        ${esc(text)}
      </a>
    </td></tr>
  </table>`;

const row = (label, value) => `
  <tr>
    <td style="padding:8px 0;border-bottom:1px solid #F1F5F9;font-size:12px;color:#6B7280;width:140px;vertical-align:top;">${esc(label)}</td>
    <td style="padding:8px 0;border-bottom:1px solid #F1F5F9;font-size:14px;color:#111827;">${value}</td>
  </tr>`;

const table = (rows) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rows.join("")}</table>`;

const block = (text) => `
  <div style="margin-top:18px;padding:14px 16px;background:#F8FAFC;border-left:3px solid #2563EB;border-radius:6px;font-size:14px;line-height:1.6;white-space:pre-wrap;">${esc(text)}</div>`;

// ── Enquiry / quote confirmation ─────────────────────────────────────────────

/**
 * Sent to the person who submitted the quote request or the contact form. There
 * is no owner copy any more (the admin reads enquiries in the dashboard), so this
 * is purely a receipt so the customer knows their message arrived.
 *
 * `isCustom` or a product name means it came from a product quote; otherwise it
 * came from the general contact form.
 */
export const notifySubmitterOfEnquiry = async (quote) => {
  if (isTestAddress(quote?.email)) {
    return { sent: false, reason: "test_address" };
  }

  const isQuote = Boolean(quote.isCustom || quote.product);
  const info = await business();

  const rows = [
    quote.product ? row("Product", esc(quote.product)) : "",
    quote.service ? row("Service", esc(quote.service)) : "",
    quote.size ? row("Size", esc(quote.size)) : "",
    quote.quantity ? row("Quantity", esc(quote.quantity)) : "",
    quote.neededBy ? row("Needed by", esc(quote.neededBy)) : "",
  ].filter(Boolean);

  const heading = isQuote ? "We received your quote request" : "We received your message";
  const intro = isQuote
    ? `Thanks ${esc(quote.name)} — your request is in our queue. Our team will get back to you shortly with pricing and details.`
    : `Thanks ${esc(quote.name)} — your message has reached us. Our team will reply shortly.`;

  const html = layout(
    heading,
    `<p style="margin:0;font-size:14px;line-height:1.6;color:#4B5563;">${intro}</p>
     ${rows.length ? table(rows) : ""}
     ${quote.message ? block(quote.message) : ""}
     <p style="margin:20px 0 0;font-size:14px;color:#4B5563;">
       If you need to add anything, just reply to this email.
     </p>`,
    info
  );

  return sendMail({
    to: quote.email,
    subject: isQuote
      ? "We received your quote request — Crystal Digital"
      : "We received your message — Crystal Digital",
    html,
    replyTo: ownerEmail() || undefined,
  });
};

// ── Admin password reset ──────────────────────────────────────────────────────

/**
 * Sent to an admin/staff member who used "Forgot password". The link carries a
 * single-use, hour-long token and points at a page on the site rather than at the
 * API, so an email scanner's automatic GET cannot spend the token — the page only
 * POSTs when a human submits a new password.
 *
 * `admin` must have been loaded with .select("+password"), because the token is
 * fingerprinted against the current hash.
 */
export const notifyAdminPasswordReset = async (admin) => {
  if (isTestAddress(admin?.email)) {
    return { sent: false, reason: "test_address" };
  }

  const token = signResetToken(admin);

  // No token secret means no usable link, so mailing one would only teach people
  // that our mail does not work.
  if (!token) {
    return { sent: false, reason: "no_token_secret" };
  }

  const info = await business();
  const href = siteLink(`/admin/reset-password?token=${encodeURIComponent(token)}`);

  const html = layout(
    "Reset your password",
    `<p style="margin:0 0 6px;font-size:15px;">Hello ${esc(admin.name)},</p>
     <p style="margin:0;font-size:14px;line-height:1.6;color:#4B5563;">
       We received a request to reset the password for your ${esc(admin.role)} account.
       This link works once and expires in one hour.
     </p>
     ${button(href, "Choose a new password")}
     <p style="margin:18px 0 0;font-size:12px;color:#9CA3AF;">
       If you did not request this, you can ignore this email — your password will
       not change.
     </p>`,
    info
  );

  return sendMail({
    to: admin.email,
    subject: "Reset your Crystal Digital password",
    html,
    replyTo: ownerEmail() || undefined,
  });
};

// ── Newsletter ────────────────────────────────────────────────────────────────

/**
 * Double opt-in step one: the visitor left an address in the footer, and this is
 * the mail that turns that address into a real subscriber. Nothing is ever sent
 * to a `pending` row, so if this is never opened the list stays clean.
 */
export const notifySubscriberOfConfirmation = async (subscriber) => {
  if (isTestAddress(subscriber?.email)) {
    return { sent: false, reason: "test_address" };
  }

  // Without a token there is no way to confirm, so mailing a dead-end link would
  // only teach people that our mail does not work.
  const token = signSubscriberToken(subscriber.email, "confirm");

  if (!token) {
    return { sent: false, reason: "no_token_secret" };
  }

  // So the recipient can opt out straight from this email, not only from a
  // future newsletter. Same signed-token scheme the /unsubscribe page POSTs.
  const unsubscribeToken = signSubscriberToken(subscriber.email, "unsubscribe");
  const unsubscribeHref = unsubscribeToken
    ? siteLink(`/unsubscribe?token=${encodeURIComponent(unsubscribeToken)}`)
    : "";

  const info = await business();
  const href = siteLink(`/subscribe/confirm?token=${encodeURIComponent(token)}`);

  const html = layout(
    "One click and you're subscribed",
    `<p style="margin:0 0 6px;font-size:15px;">Please confirm your subscription to product updates from ${esc(info.name)}.</p>
     <p style="margin:0;font-size:14px;line-height:1.6;color:#4B5563;">
       We only email when something new is added to the site. Nothing else, ever.
     </p>
     ${button(href, "Confirm my subscription")}
     <p style="margin:18px 0 0;font-size:12px;color:#9CA3AF;">
       If you did not request this, ignore this email — the address will not be
       added to any list.
     </p>`,
    info,
    unsubscribeHref
  );

  return sendMail({
    to: subscriber.email,
    subject: "Confirm your subscription",
    html,
    replyTo: ownerEmail() || undefined,
  });
};

// ── Newsletter broadcast ─────────────────────────────────────────────────────

// One card per queued product/gallery item. The raw Cloudinary URL is used (no
// f_auto,q_auto transform): email clients cannot be trusted to negotiate WebP.
const newsletterCard = (item) => {
  const image = item.imageUrl
    ? `<img src="${esc(item.imageUrl)}" alt="${esc(item.title)}" width="504" style="width:100%;max-width:504px;border-radius:10px;display:block;border:1px solid #E5E7EB;margin:0 0 12px;" />`
    : "";

  const description = item.description
    ? `<p style="margin:6px 0 0;font-size:14px;line-height:1.6;color:#4B5563;">${esc(item.description)}</p>`
    : "";

  const cta = item.link
    ? button(item.link, item.kind === "product" ? "View product" : "View gallery")
    : "";

  return `
    <div style="margin:22px 0 0;padding-top:22px;border-top:1px solid #E5E7EB;">
      ${image}
      <h2 style="margin:0;font-size:16px;line-height:1.35;">${esc(item.title)}</h2>
      ${description}
      ${cta}
    </div>`;
};

/**
 * Manual newsletter: every product/gallery item queued since the last send, to
 * the Resend broadcast segment (active subscribers). The body must carry
 * Resend's `{{{RESEND_UNSUBSCRIBE_URL}}}` placeholder — it is the only thing that
 * makes Resend swap in a per-recipient opt-out link, and Resend marks the contact
 * unsubscribed (so future broadcasts skip them) when it is clicked. Without the
 * tag an API/HTML broadcast goes out with no unsubscribe link at all.
 *
 * Returns { sent, id } or { sent: false, reason } — never throws.
 */
export const notifySubscribersOfNewsletter = async (items) => {
  if (!Array.isArray(items) || items.length === 0) {
    return { sent: false, reason: "empty" };
  }

  const info = await business();
  const cards = items.map(newsletterCard).join("");

  const intro =
    items.length === 1
      ? "Here is the latest addition to our collection."
      : `Here are the ${items.length} latest additions to our collection.`;

  const html = layout(
    "New from Crystal Digital",
    `<p style="margin:0;font-size:14px;line-height:1.6;color:#4B5563;">${esc(intro)}</p>
     ${cards}`,
    info,
    "{{{RESEND_UNSUBSCRIBE_URL}}}"
  );

  const previewText =
    items.length === 1 ? `Just added: ${items[0].title}` : `${items.length} new additions`;

  return sendBroadcast({
    subject: "New from Crystal Digital",
    html,
    previewText,
  });
};
