import {
  adminLogin,
  adminRegister,
  adminRefresh,
  adminLogout,
  getMe,
  adminForgotPassword,
  adminResetPassword,
} from "./auth/controller.js";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { forgotPasswordRateLimit } from "../middleware/rateLimit.js";
import { ProductRoute } from "./products/route.js";
import { CategoryRoute } from "./categories/route.js";
import { QuoteRoute } from "./quotes/route.js";
import { GalleryRoute } from "./gallery/route.js";
import { TestimonialRoute } from "./testimonials/route.js";
import { SettingRoute } from "./settings/route.js";
import { SubscriberRoute } from "./subscribers/route.js";
import { NewsletterRoute } from "./newsletter/route.js";
import { UploadRoute } from "./upload/route.js";
import { UsersRoute } from "./users/route.js";
import { requireAdmin } from "../middleware/requireAdmin.js";
import express from "express";


// The /admin router. Two auth endpoints sit in front of the middleware; every
// route registered after `AdminRoute.use(authMiddleware)` needs a Bearer token.

export const AdminRoute = express.Router();


// Public: creates the first admin. Secret-gated (ADMIN_REGISTER_SECRET,
// compared with timingSafeEqual) and 503 when that secret is unset — it never
// falls back to open access.
AdminRoute.post("/register", adminRegister);

// Public: exchanges email + password for httpOnly access + refresh cookies plus
// a whitelisted user object (no token in the body).
AdminRoute.post("/admin-login", adminLogin);

// Public: rotates the refresh cookie into a new access + refresh pair.
AdminRoute.post("/refresh", adminRefresh);

// Public: clears the auth cookies so a session can always be ended.
AdminRoute.post("/logout", adminLogout);

// Public: starts a password reset. Always answers 200 without revealing whether
// the address exists; rate-limited because each hit sends an email.
AdminRoute.post("/forgot-password", forgotPasswordRateLimit, adminForgotPassword);

// Public: finishes a reset with the single-use token from that email.
AdminRoute.post("/reset-password", adminResetPassword);

// Everything below requires a valid token.
AdminRoute.use(authMiddleware);

// Echoes the req.admin set by the middleware — a token health check.
AdminRoute.get("/me", getMe);

// Sub-routers, every one of them behind the token check above:
//
//   upload        multipart image → Cloudinary, for the admin forms
//   products      CRUD; the slug is server-owned and images are cleaned up
//   categories    the one product/gallery category list
//   quotes        CRUD; a status change emails the customer, no public read
//   gallery       CRUD; images are cleaned up on replace and delete
//   testimonials  plain CRUD
//   subscribers   GET + DELETE only, by design (see subscribers/controller.js)
//   settings      single document, no :id
//   users         admin/staff accounts — requireAdmin adds a role gate
AdminRoute.use("/upload", UploadRoute);
AdminRoute.use("/products", ProductRoute);
AdminRoute.use("/categories", CategoryRoute);
AdminRoute.use("/quotes", QuoteRoute);
AdminRoute.use("/gallery", GalleryRoute);
AdminRoute.use("/testimonials", TestimonialRoute);
AdminRoute.use("/subscribers", SubscriberRoute);
AdminRoute.use("/newsletter", requireAdmin, NewsletterRoute);
AdminRoute.use("/settings", SettingRoute);
AdminRoute.use("/users", requireAdmin, UsersRoute);