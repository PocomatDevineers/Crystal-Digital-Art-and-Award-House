import express from "express";
import { sendNewsletter } from "./controller.js";

export const NewsletterRoute = express.Router();

// Manual send from the Subscribers page. Mounted behind authMiddleware +
// requireAdmin in admin/route.js.
NewsletterRoute.post("/send", sendNewsletter);
