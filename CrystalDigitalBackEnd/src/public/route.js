import express from "express";
import {
  getPublicProducts,
  getPublicProduct,
  getPublicGallery,
  getPublicTestimonials,
  getPublicSettings,
  getPublicCategories,
  createPublicQuote,
  createPublicSubscriber,
  confirmPublicSubscriber,
  unsubscribePublicSubscriber,
} from "./controller.js";
import { quoteRateLimit, subscribeRateLimit, artworkDailyBudget } from "../middleware/rateLimit.js";
import { singleAnyFile, artworkUploadFallback } from "../middleware/imageUpload.js";

// The /api router: unauthenticated reads plus the three public writes (quote,
// subscribe, confirm/unsubscribe). Guards live on the writes only.

export const PublicRoute = express.Router();

// Unauthenticated reads — no guard beyond the router being public:
//
//   products      published rows only (slug != ""), paginated/filtered/sorted
//   categories    in the admin's display order
//   gallery       paginated/filtered
//   testimonials
//   settings      the business details the site copy is built from
PublicRoute.get("/products", getPublicProducts);
// Single product by slug; must come after /products but is a distinct path.
PublicRoute.get("/products/:slug", getPublicProduct);
PublicRoute.get("/categories", getPublicCategories);
PublicRoute.get("/gallery", getPublicGallery);
PublicRoute.get("/testimonials", getPublicTestimonials);
PublicRoute.get("/settings", getPublicSettings);

//   quoteRateLimit       per-IP, before any bytes are read
//   singleAnyFile        parses multipart so req.body/req.file exist; size-capped
//   artworkUploadFallback  a bad attachment is logged, not fatal
//   artworkDailyBudget   the site-wide ceiling, only spends a slot if there is a file
//
// The per-IP limiter runs first so a flood is rejected without buffering a single
// 5MB upload. The budget runs after multer because it can only tell whether a
// file was attached once the body has been parsed.
PublicRoute.post(
  "/quotes",
  quoteRateLimit,
  singleAnyFile("artwork"),
  artworkUploadFallback,
  artworkDailyBudget,
  createPublicQuote
);

// Rate limited on the subscribe POST only. Confirm and unsubscribe are POSTs
// carrying a signed token, so they are not guessable and are not worth a bucket
// of their own — a person clicking their link twice should not be turned away.
PublicRoute.post("/subscribers", subscribeRateLimit, createPublicSubscriber);
PublicRoute.post("/subscribers/confirm", confirmPublicSubscriber);
PublicRoute.post("/subscribers/unsubscribe", unsubscribePublicSubscriber);
