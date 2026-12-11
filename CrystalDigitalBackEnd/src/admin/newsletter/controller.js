import {
  NewsletterQueueModel,
  NewsletterSendModel,
  NEWSLETTER_COOLDOWN_MS,
} from "./model.js";
import { notifySubscribersOfNewsletter } from "../../utils/notifications.js";

// POST /admin/newsletter/send — sends every queued product/gallery item to the
// Resend broadcast segment (the active subscribers) and, only on success, clears
// the rows it just sent.
//
// Two conditions gate a send:
//   1. Something must be queued (otherwise there is nothing to announce).
//   2. The last recorded send must be at least 24h old (one newsletter a day).
// The cooldown is anchored on the START time of the previous successful send,
// which is what NewsletterSendModel stores.
export const sendNewsletter = async (req, res) => {
  try {
    const items = await NewsletterQueueModel.find()
      .sort({ createdAt: 1 })
      .lean();

    if (items.length === 0) {
      return res.status(200).json({
        status: true,
        data: { sent: false, reason: "empty", count: 0 },
      });
    }

    // Capture the start time now; it is what gets recorded once the send
    // succeeds, so a slow provider call does not stretch the cooldown window.
    const startedAt = new Date();

    const lastSend = await NewsletterSendModel.findOne()
      .sort({ sentAt: -1 })
      .lean();

    if (lastSend?.sentAt) {
      const lastSentAt = new Date(lastSend.sentAt).getTime();
      const elapsed = startedAt.getTime() - lastSentAt;

      if (elapsed < NEWSLETTER_COOLDOWN_MS) {
        return res.status(200).json({
          status: true,
          data: {
            sent: false,
            reason: "cooldown",
            count: 0,
            nextAllowedAt: new Date(lastSentAt + NEWSLETTER_COOLDOWN_MS).toISOString(),
          },
        });
      }
    }

    const result = await notifySubscribersOfNewsletter(items);

    if (!result.sent) {
      const unconfigured =
        result.reason === "not_configured" || result.reason === "no_segment";

      return res.status(unconfigured ? 503 : 502).json({
        status: false,
        message: unconfigured
          ? "Newsletter sending is not configured (RESEND_API_KEY / RESEND_SEGMENT_ID)."
          : "The newsletter could not be sent. Please try again.",
      });
    }

    // Only a real send arms the cooldown, so a failed attempt can be retried
    // immediately. Recorded after success but stamped with the start time.
    await NewsletterSendModel.create({
      sentAt: startedAt,
      count: items.length,
      broadcastId: result.id || "",
    });

    // Delete only the rows that went out, so an item created mid-send survives
    // for the next newsletter.
    await NewsletterQueueModel.deleteMany({
      _id: { $in: items.map((item) => item._id) },
    });

    return res.status(200).json({
      status: true,
      data: { sent: true, count: items.length, id: result.id },
    });
  } catch (error) {
    console.error("[newsletter] send failed:", error);
    return res.status(500).json({
      status: false,
      message: "Internal server error",
    });
  }
};
