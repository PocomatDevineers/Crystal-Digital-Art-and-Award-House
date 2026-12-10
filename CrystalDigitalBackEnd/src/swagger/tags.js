/**
 * OpenAPI Tags - organized by module
 */

export const tags = [
  // Public API
  {
    name: "Public Products",
    description: "Published products (slug != \"\") for the public website. Ordered oldest-first; frontend sorts.",
  },
  {
    name: "Public Categories",
    description: "Shared category list for products and gallery filter pills. Admin's display order.",
  },
  {
    name: "Public Gallery",
    description: "Gallery images with optional product links (by slug).",
  },
  {
    name: "Public Testimonials",
    description: "Customer testimonials displayed on the website.",
  },
  {
    name: "Public Settings",
    description: "Business details (phone, address, hours, social links) driving public copy.",
  },
  {
    name: "Public Quotes",
    description: "Quote/contact form submissions. Rate limited, honeypot protected, multipart with optional artwork.",
  },
  {
    name: "Public Subscribers",
    description: "Newsletter double opt-in: subscribe → email confirm → active. Confirm/unsubscribe via POST with token.",
  },

  // Admin API
  {
    name: "Admin Auth",
    description: "Registration (secret-gated), login (JWT), me, password reset flow.",
  },
  {
    name: "Admin Products",
    description: "Full CRUD. Slug is server-owned (derived from name, frozen on update). Image cleanup on replace/delete.",
  },
  {
    name: "Admin Categories",
    description: "Shared category list. Rename follows through to products/gallery. Delete clears references.",
  },
  {
    name: "Admin Quotes",
    description: "Admin CRUD for quotes. Partial update emails customer on status change. Delete destroys artwork.",
  },
  {
    name: "Admin Gallery",
    description: "Gallery CRUD with Cloudinary image cleanup on replace/delete.",
  },
  {
    name: "Admin Testimonials",
    description: "Plain CRUD for testimonials.",
  },
  {
    name: "Admin Subscribers",
    description: "Read + delete only. Rows created by public form; status changes only via email links.",
  },
  {
    name: "Admin Settings",
    description: "Single-document settings (no :id). Partial upsert.",
  },
  {
    name: "Admin Users",
    description: "Admin/staff accounts. requireAdmin role gate. Self-delete prevented.",
  },
  {
    name: "Admin Upload",
    description: "Multipart image → Cloudinary. Returns { url, publicId }. Requires auth.",
  },
];