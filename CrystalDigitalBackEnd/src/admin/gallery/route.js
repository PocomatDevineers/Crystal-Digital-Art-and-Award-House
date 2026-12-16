import express from "express";
import { singleImage, uploadErrorHandler } from "../../middleware/imageUpload.js";
import {
  createGalleryItem,
  deleteGalleryItem,
  getGallery,
  updateGalleryItem,
} from "./controller.js";

export const GalleryRoute = express.Router();

GalleryRoute.get("/", getGallery);
GalleryRoute.post("/", singleImage("image"), createGalleryItem, uploadErrorHandler);
GalleryRoute.put("/:id", singleImage("image"), updateGalleryItem, uploadErrorHandler);
GalleryRoute.delete("/:id", deleteGalleryItem);