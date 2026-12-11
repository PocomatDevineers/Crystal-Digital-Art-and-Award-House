import mongoose from "mongoose";

// A queue of new products/gallery pieces waiting to go out in the next manual
// newsletter. Each row is a SNAPSHOT taken when the item was created — title,
// description, image and link — so editing or deleting the source later does
// not change what was already announced. Sending the newsletter clears the queue.
const NewsletterQueueSchema = new mongoose.Schema(
  {
    kind: {
      type: String,
      enum: ["product", "gallery"],
      required: true,
    },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "", trim: true },
    imageUrl: { type: String, default: "" },
    // Absolute site link built at enqueue time (SITE_URL + path).
    link: { type: String, default: "" },
    // Source document id, kept for debugging only — never sent to a recipient.
    refId: { type: String, default: "" },
  },
  { timestamps: true }
);

NewsletterQueueSchema.index({ createdAt: 1 });

export const NewsletterQueueModel = mongoose.model(
  "newsletterqueueitem",
  NewsletterQueueSchema
);

// How long must pass between two newsletters before another send is allowed.
// One per day is the rule the Subscribers page enforces.
export const NEWSLETTER_COOLDOWN_MS = 24 * 60 * 60 * 1000;

// A log of every newsletter that actually went out. The most recent `sentAt` is
// the cooldown anchor: the send handler refuses to send again until 24h have
// elapsed since it. `sentAt` is the moment the send was STARTED (captured before
// calling the provider), not when it finished.
const NewsletterSendSchema = new mongoose.Schema(
  {
    sentAt: { type: Date, required: true },
    // How many queued items were in that newsletter, and the provider's id for
    // the broadcast it created — useful for tracing a send after the fact.
    count: { type: Number, default: 0 },
    broadcastId: { type: String, default: "" },
  },
  { timestamps: true }
);

NewsletterSendSchema.index({ sentAt: -1 });

export const NewsletterSendModel = mongoose.model(
  "newslettersend",
  NewsletterSendSchema
);
