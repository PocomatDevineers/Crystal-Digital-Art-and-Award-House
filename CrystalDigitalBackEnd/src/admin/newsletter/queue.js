import { NewsletterQueueModel } from "./model.js";
import { siteLink } from "../../utils/siteUrl.js";

// Queue a newly created product for the next newsletter. Fire-and-forget: a
// queue write must never fail the product save, so errors are logged and
// swallowed. The snapshot copies the values now, not a reference to the doc.
export const enqueueProduct = (product) =>
  NewsletterQueueModel.create({
    kind: "product",
    title: product.name,
    description: product.desc || product.fullDesc || "",
    imageUrl: product.imgUrl || "",
    link: product.slug
      ? siteLink(`/products/${encodeURIComponent(product.slug)}`)
      : siteLink("/products"),
    refId: String(product._id || ""),
  }).catch((error) => {
    console.error("[newsletter] failed to queue product:", error.message);
  });

// Queue a newly created gallery piece. Same fire-and-forget contract as above.
export const enqueueGallery = (item) =>
  NewsletterQueueModel.create({
    kind: "gallery",
    title: item.label || "New gallery piece",
    description: "",
    imageUrl: item.imgUrl || "",
    link: item.linkedProductId
      ? siteLink(`/products/${encodeURIComponent(item.linkedProductId)}`)
      : siteLink("/gallery"),
    refId: String(item._id || ""),
  }).catch((error) => {
    console.error("[newsletter] failed to queue gallery item:", error.message);
  });

const removeQueuedItem = async (kind, refId) => {
  if (!refId) return;
  try {
    await NewsletterQueueModel.deleteMany({ kind, refId: String(refId) });
  } catch (error) {
    console.error(`[newsletter] failed to remove queued ${kind}:`, error.message);
  }
};

export const removeQueuedProduct = (product) => removeQueuedItem("product", product?._id);
export const removeQueuedGallery = (item) => removeQueuedItem("gallery", item?._id);
