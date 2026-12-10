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
