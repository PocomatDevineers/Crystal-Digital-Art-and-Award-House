import { deleteOne, fail, getAll, mapDoc, updateOne } from "../../utils/crud.js";
import { GalleryModel } from "./model.js";
import { enqueueGallery } from "../newsletter/queue.js";

// Gallery CRUD through the generic factory. withImages is what makes replace
// and delete clean up the old Cloudinary asset instead of orphaning it.
const withImages = { withImages: true };

export const getGallery = getAll(GalleryModel);

// Hand-written (rather than the createOne factory) so a new piece can be
// snapshotted into the newsletter queue. The saved doc, the 201 and the mapDoc
// body are unchanged.
export const createGalleryItem = async (req, res) => {
  try {
    const doc = await GalleryModel.create(req.body);

    // Fire-and-forget: a queue failure must not fail the gallery save.
    enqueueGallery(doc);

    res.status(201).json({ status: true, data: mapDoc(doc) });
  } catch (error) {
    fail(res, error, 400);
  }
};

export const updateGalleryItem = updateOne(GalleryModel, withImages);
export const deleteGalleryItem = deleteOne(GalleryModel, withImages);
