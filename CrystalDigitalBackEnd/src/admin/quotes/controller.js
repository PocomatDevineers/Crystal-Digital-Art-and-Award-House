import { createOne, deleteOne, fail, getAll, isObjectId, mapDoc } from "../../utils/crud.js";
import { QuoteModel } from "./model.js";

// Admin list (newest first) and the dashboard's own create. The public path is
// POST /api/quotes, which is the one that validates against the product's
// customization fields.
export const getQuotes = getAll(QuoteModel);
export const createQuote = createOne(QuoteModel);

// withImages so deleting a quote also destroys its Cloudinary artwork, and
// imageField because quotes name the column `attachmentPublicId`, not
// `imgPublicId` like products and gallery do.
export const deleteQuote = deleteOne(QuoteModel, {
  withImages: true,
  imageField: "attachmentPublicId",
});

// Hand-written rather than the generic crud updateOne() so a bad id answers 404
// and validation errors keep their field map. A status change no longer emails
// the customer (Resend's free tier is reserved for resets + subscription opt-ins),
// so this is now a plain update.
export const updateQuote = async (req, res) => {
  if (!isObjectId(req.params.id)) {
    return res.status(404).json({ status: false, message: "Not found" });
  }

  try {
    const doc = await QuoteModel.findByIdAndUpdate(req.params.id, req.body, {
      returnDocument: "after",
      runValidators: true,
    });

    if (!doc) {
      return res.status(404).json({ status: false, message: "Not found" });
    }

    res.json({ status: true, data: mapDoc(doc) });
  } catch (error) {
    fail(res, error, 400);
  }
};
