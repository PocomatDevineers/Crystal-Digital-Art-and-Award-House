import { NewsletterQueueModel } from "./model.js";
import { notifySubscribersOfNewsletter } from "../../utils/notifications.js";

// POST /admin/newsletter/send — sends every queued product/gallery item to the
// Resend broadcast segment (the active subscribers) and, only on success, clears
// the rows it just sent. Nothing queued means nothing to do.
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
