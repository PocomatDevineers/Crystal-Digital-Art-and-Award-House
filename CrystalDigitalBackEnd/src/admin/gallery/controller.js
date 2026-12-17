import { deleteImage } from "../../claudinery/claudineryService.js";
import {
  deleteOne,
  fail,
  getAll,
  mapDoc,
  readText,
  safeImageUrl,
  updateOneWithImage,
  uploadRequestImage,
} from "../../utils/crud.js";
import { GalleryModel } from "./model.js";
import { enqueueGallery, removeQueuedGallery } from "../newsletter/queue.js";

const withImages = { withImages: true, afterDelete: removeQueuedGallery };

export const getGallery = getAll(GalleryModel);

const parseGalleryBody = (input, partial = false) => {
  const source = input || {};
  const body = {};

  if (partial) {
    if (Object.prototype.hasOwnProperty.call(source, "label")) body.label = readText(source.label);
    if (Object.prototype.hasOwnProperty.call(source, "cat")) body.cat = readText(source.cat);
    if (Object.prototype.hasOwnProperty.call(source, "imgUrl")) body.imgUrl = safeImageUrl(source.imgUrl);
    if (Object.prototype.hasOwnProperty.call(source, "imgPublicId")) body.imgPublicId = readText(source.imgPublicId);
    if (Object.prototype.hasOwnProperty.call(source, "linkedProductId")) body.linkedProductId = readText(source.linkedProductId);
    return body;
  }

  return {
    label: readText(source.label),
    cat: readText(source.cat),
    imgUrl: safeImageUrl(source.imgUrl),
    imgPublicId: readText(source.imgPublicId),
    linkedProductId: readText(source.linkedProductId),
  };
};

// Hand-written (rather than the createOne factory) so a new piece can be
// snapshotted into the newsletter queue. The saved doc, the 201 and the mapDoc
// body are unchanged.
export const createGalleryItem = async (req, res) => {
  let uploadedPublicId = "";

  try {
    const body = parseGalleryBody(req.body);
    const uploaded = await uploadRequestImage(req, "gallery");

    if (uploaded) {
      body.imgUrl = uploaded.url;
      body.imgPublicId = uploaded.publicId;
      uploadedPublicId = uploaded.publicId;
    }

    const doc = await GalleryModel.create(body);

    uploadedPublicId = "";
    enqueueGallery(doc);

    res.status(201).json({ status: true, data: mapDoc(doc) });
  } catch (error) {
    if (uploadedPublicId) await deleteImage(uploadedPublicId);
    fail(res, error, 400);
  }
};

export const updateGalleryItem = updateOneWithImage(GalleryModel, {
  folder: "gallery",
  parseBody: (body) => parseGalleryBody(body, true),
});
export const deleteGalleryItem = deleteOne(GalleryModel, withImages);
