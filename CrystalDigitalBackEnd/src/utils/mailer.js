import { Resend } from "resend";

// Transactional email via Resend's HTTPS API. Render (and most PaaS hosts) block
// outbound SMTP, so Nodemailer over SMTP silently fails there — Resend sends over
// HTTPS, which works everywhere.
//
// This is the ONLY place the Resend credentials are read, and it runs
// server-side only — the browser must never see them.
//
// Nothing in here throws. Every caller is fire-and-forget: a quote that is
// already saved in MongoDB must not turn into a failed form submission because
// the mail provider had a bad minute. Failures are logged, not surfaced.

let client;

const apiKey = () => process.env.RESEND_API_KEY?.trim() || "";

const getClient = () => {
  const key = apiKey();
  if (!key) return null;

  client ??= new Resend(key);
  return client;
};

// True when a Resend API key is set — callers use it to skip work that could not
// possibly send anything.
export const isMailConfigured = () => Boolean(apiKey());

// The "from" address must be a domain verified in Resend. RESEND_FROM wins;
// MAIL_FROM is kept as a fallback so an existing setup keeps working. Resend's
// shared onboarding@resend.dev address is a safe dev default (it can only send
// to the account owner until a domain is verified).
export const mailFrom = () =>
  process.env.RESEND_FROM?.trim() ||
  process.env.MAIL_FROM?.trim() ||
  "Crystal Digital <onboarding@resend.dev>";

// OWNER_EMAIL, or "" when unset — every caller checks for "" and logs rather
// than handing an empty recipient to the mail provider.
export const ownerEmail = () => process.env.OWNER_EMAIL?.trim() || "";

// Broadcasts (newsletter to the active-subscriber segment) need both a key and a
// segment id. Unlike sendMail, they are not a single-recipient send.
const segmentId = () => process.env.RESEND_SEGMENT_ID?.trim() || "";

export const isBroadcastConfigured = () => Boolean(apiKey() && segmentId());

// Returns { sent: true, id } or { sent: false, reason } and never throws, so
// every caller can fire-and-forget without a try/catch. `reason` is a short
// token ("not_configured", "no_recipient") or the Resend error's message.
export const sendMail = async ({ to, subject, html, replyTo, headers }) => {
  const mailer = getClient();

  if (!mailer) {
    console.warn(`[mailer] RESEND_API_KEY is not set — "${subject}" was NOT sent`);
    return { sent: false, reason: "not_configured" };
  }

  if (!to) {
    console.warn(`[mailer] no recipient for "${subject}"`);
    return { sent: false, reason: "no_recipient" };
  }

  try {
    // Resend resolves to { data, error } instead of throwing on API errors.
    const { data, error } = await mailer.emails.send({
      from: mailFrom(),
      to,
      subject,
      html,
      ...(replyTo ? { replyTo } : {}),
      // Only the newsletter broadcast (now handled by Resend Broadcasts) used
      // this, but it is kept so a caller can still pass List-Unsubscribe.
      ...(headers && Object.keys(headers).length > 0 ? { headers } : {}),
    });

    if (error) {
      console.error(`[mailer] "${subject}" to ${to} failed:`, error.message);
      return { sent: false, reason: error.message || "send_failed" };
    }

    console.log(`[mailer] sent "${subject}" to ${to} (${data?.id})`);
    return { sent: true, id: data?.id };
  } catch (error) {
    console.error(`[mailer] "${subject}" to ${to} threw:`, error);
    return { sent: false, reason: error.message };
  }
};

// Sends a one-off newsletter broadcast to the Resend segment (active subscribers).
// Resend owns the audience + unsubscribe handling, so no per-recipient loop and
// no List-Unsubscribe plumbing here. Returns the same shape as sendMail and never
// throws. `send: true` dispatches immediately rather than leaving a draft.
export const sendBroadcast = async ({ subject, html, previewText }) => {
  const mailer = getClient();

  if (!mailer) {
    console.warn(`[mailer] RESEND_API_KEY is not set — broadcast "${subject}" was NOT sent`);
    return { sent: false, reason: "not_configured" };
  }

  const segment = segmentId();

  if (!segment) {
    console.warn(`[mailer] RESEND_SEGMENT_ID is not set — broadcast "${subject}" was NOT sent`);
    return { sent: false, reason: "no_segment" };
  }

  try {
    const { data, error } = await mailer.broadcasts.create({
      segmentId: segment,
      from: mailFrom(),
      subject,
      html,
      ...(previewText ? { previewText } : {}),
      send: true,
    });

    if (error) {
      console.error(`[mailer] broadcast "${subject}" failed:`, error.message);
      return { sent: false, reason: error.message || "send_failed" };
    }

    console.log(`[mailer] broadcast "${subject}" sent (${data?.id})`);
    return { sent: true, id: data?.id };
  } catch (error) {
    console.error(`[mailer] broadcast "${subject}" threw:`, error);
    return { sent: false, reason: error.message };
  }
};

// ── Contact sync (segment membership) ────────────────────────────────────────
//
// Broadcasts go to a Resend segment, so the segment is the actual mailing list:
// a confirmed subscriber who is not a contact IN the segment would never receive
// a newsletter, and an unsubscribe that only touched Mongo would leave Resend
// still mailing an address the site has opted out. These two helpers keep the
// provider in step with the database.
//
// Both are idempotent and never throw. The Mongo row is the source of truth and
// the confirm/unsubscribe request must not fail just because Resend had a bad
// minute — failures are logged and the caller carries on.

const contactSync = (error, action, email) => {
  if (error) {
    console.error(`[mailer] ${action} "${email}" failed:`, error.message);
    return { synced: false, reason: error.message || "sync_failed" };
  }
  return { synced: true };
};

// Add (or re-activate) a contact in the broadcast segment. Called on confirm.
export const addContactToSegment = async (email) => {
  const mailer = getClient();

  if (!mailer) {
    console.warn(`[mailer] RESEND_API_KEY is not set — "${email}" was NOT added to the segment`);
    return { synced: false, reason: "not_configured" };
  }

  const segment = segmentId();

  if (!segment) {
    console.warn(`[mailer] RESEND_SEGMENT_ID is not set — "${email}" was NOT added to the segment`);
    return { synced: false, reason: "no_segment" };
  }

  try {
    // Create and place in the segment in one call. A brand-new address succeeds
    // here; an address that already exists (re-subscribe, or a repeat confirm)
    // returns an error, so fall through to the idempotent update/add path.
    const { error } = await mailer.contacts.create({
      email,
      unsubscribed: false,
      segments: [{ id: segment }],
    });

    if (!error) {
      console.log(`[mailer] contact "${email}" added to the segment`);
      return { synced: true };
    }

    const updated = await mailer.contacts.update({ email, unsubscribed: false });
    if (updated.error) return contactSync(updated.error, "re-activate contact", email);

    const added = await mailer.contacts.segments.add({ email, segmentId: segment });
    // Already in the segment is the desired end state, not a failure.
    if (added.error && !/already|exists/i.test(added.error.message ?? "")) {
      return contactSync(added.error, "add contact to segment", email);
    }

    console.log(`[mailer] contact "${email}" is in the segment`);
    return { synced: true };
  } catch (error) {
    console.error(`[mailer] adding contact "${email}" threw:`, error);
    return { synced: false, reason: error.message };
  }
};

// Delete a contact from Resend entirely. Called when an admin hard-deletes a
// subscriber row: unlike an unsubscribe (which just flips status and drops the
// segment membership), the database row is gone, so keeping the Resend contact
// around would leave the address on the provider with no matching record.
export const deleteContact = async (email) => {
  const mailer = getClient();

  if (!mailer) {
    console.warn(`[mailer] RESEND_API_KEY is not set — contact "${email}" was NOT deleted`);
    return { synced: false, reason: "not_configured" };
  }

  try {
    const { error } = await mailer.contacts.remove({ email });

    // Already absent is the desired end state.
    if (error && !/not found|not exist|no longer|unknown/i.test(error.message ?? "")) {
      return contactSync(error, "delete contact", email);
    }

    console.log(`[mailer] contact "${email}" deleted`);
    return { synced: true };
  } catch (error) {
    console.error(`[mailer] deleting contact "${email}" threw:`, error);
    return { synced: false, reason: error.message };
  }
};

// Take a contact out of the broadcast segment. Called on unsubscribe. The
// contact record is kept (not deleted) so a later re-subscribe re-adds the same
// address without losing its history.
export const removeContactFromSegment = async (email) => {
  const mailer = getClient();

  if (!mailer) {
    console.warn(`[mailer] RESEND_API_KEY is not set — "${email}" was NOT removed from the segment`);
    return { synced: false, reason: "not_configured" };
  }

  const segment = segmentId();

  if (!segment) {
    console.warn(`[mailer] RESEND_SEGMENT_ID is not set — "${email}" was NOT removed from the segment`);
    return { synced: false, reason: "no_segment" };
  }

  try {
    const { error } = await mailer.contacts.segments.remove({ email, segmentId: segment });

    // Not being in the segment (or not being a contact at all) is exactly the
    // state an unsubscribe wants, so treat "not found" as success.
    if (error && !/not found|not exist|no longer|unknown/i.test(error.message ?? "")) {
      return contactSync(error, "remove contact from segment", email);
    }

    console.log(`[mailer] contact "${email}" removed from the segment`);
    return { synced: true };
  } catch (error) {
    console.error(`[mailer] removing contact "${email}" threw:`, error);
    return { synced: false, reason: error.message };
  }
};
