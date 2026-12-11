/**
 * Reusable OpenAPI Components
 * Schemas, responses, parameters, and request bodies shared across modules
 */

// ──────────────────────────────────────────────────────────────────────────────
// Common Schemas
// ──────────────────────────────────────────────────────────────────────────────

const schemas = {
  // ─── Response Envelope ───────────────────────────────────────────────────────
  ApiResponse: {
    type: "object",
    required: ["status"],
    properties: {
      status: {
        type: "boolean",
        description: "true = success (2xx), false = failure (4xx/5xx)",
      },
      message: {
        type: "string",
        description: "Human-readable message (present on failure, sometimes on success)",
      },
      data: {
        description: "Response payload (object or array). Absent on DELETE.",
      },
      errors: {
        type: "object",
        description: "Field→message map for validation failures (400)",
        additionalProperties: { type: "string" },
      },
    },
  },

  // ─── Error Responses ─────────────────────────────────────────────────────────
  Error400: {
    allOf: [
      { $ref: "#/components/schemas/ApiResponse" },
      {
        type: "object",
        properties: {
          status: { type: "boolean", enum: [false], const: false },
          message: { type: "string", example: "Please fix the highlighted fields." },
          errors: {
            type: "object",
            example: { name: "Give the category a name.", email: "Invalid email format." },
          },
        },
      },
    ],
  },

  Error401: {
    allOf: [
      { $ref: "#/components/schemas/ApiResponse" },
      {
        type: "object",
        properties: {
          status: { type: "boolean", enum: [false], const: false },
          message: { type: "string", example: "Unauthorized" },
        },
      },
    ],
  },

  Error403: {
    allOf: [
      { $ref: "#/components/schemas/ApiResponse" },
      {
        type: "object",
        properties: {
          status: { type: "boolean", enum: [false], const: false },
          message: { type: "string", example: "Admin access required" },
        },
      },
    ],
  },

  Error404: {
    allOf: [
      { $ref: "#/components/schemas/ApiResponse" },
      {
        type: "object",
        properties: {
          status: { type: "boolean", enum: [false], const: false },
          message: { type: "string", example: "Not found" },
        },
      },
    ],
  },

  Error429: {
    allOf: [
      { $ref: "#/components/schemas/ApiResponse" },
      {
        type: "object",
        properties: {
          status: { type: "boolean", enum: [false], const: false },
          message: { type: "string", example: "Too many requests from this device. Please try again later." },
        },
      },
    ],
  },

  Error500: {
    allOf: [
      { $ref: "#/components/schemas/ApiResponse" },
      {
        type: "object",
        properties: {
          status: { type: "boolean", enum: [false], const: false },
          message: { type: "string", example: "Internal server error" },
        },
      },
    ],
  },

  Error503: {
    allOf: [
      { $ref: "#/components/schemas/ApiResponse" },
      {
        type: "object",
        properties: {
          status: { type: "boolean", enum: [false], const: false },
          message: { type: "string", example: "Service unavailable: Cloudinary not configured" },
        },
      },
    ],
  },

  // ─── Pagination / Meta ──────────────────────────────────────────────────────
  // Note: The API does NOT use pagination — it returns full arrays.
  // This is documented here for clarity.

  // ─── Common Field Schemas ───────────────────────────────────────────────────
  ObjectId: {
    type: "string",
    pattern: "^[a-fA-F0-9]{24}$",
    description: "MongoDB ObjectId (24 hex chars)",
    example: "64f1a2b3c4d5e6f7a8b9c0d1",
  },

  Slug: {
    type: "string",
    pattern: "^[a-z0-9-]+$",
    description: "URL-safe slug (lowercase, hyphens only)",
    example: "crystal-award-premium",
  },

  Timestamp: {
    type: "string",
    format: "date-time",
    description: "ISO 8601 datetime",
    example: "2026-10-15T14:30:00.000Z",
  },

  // ─── Rate Limit Headers ─────────────────────────────────────────────────────
  RateLimitHeaders: {
    type: "object",
    properties: {
      "Retry-After": {
        type: "string",
        description: "Seconds until the rate limit resets",
        example: "1200",
      },
    },
  },
};

// ──────────────────────────────────────────────────────────────────────────────
// Public API Schemas
// ──────────────────────────────────────────────────────────────────────────────

// Public Product (returned by GET /api/products)
schemas.PublicProduct = {
  type: "object",
  properties: {
    id: { $ref: "#/components/schemas/Slug", description: "The product slug (NOT MongoDB _id)" },
    name: { type: "string", example: "Crystal Award Premium" },
    desc: { type: "string", example: "Premium crystal award with custom engraving" },
    fullDesc: { type: "string", example: "Full description with details..." },
    cat: { type: "string", example: "Crystal Awards" },
    features: { type: "array", items: { type: "string" }, example: ["Custom engraving", "Gift box included"] },
    price: { type: "string", example: "Rs. 2,500", description: "Free-text price, empty = N/A on website" },
    allowImageUpload: { type: "boolean", example: true },
    customizationFields: {
      type: "array",
      items: { $ref: "#/components/schemas/CustomizationField" },
    },
    tags: { type: "array", items: { type: "string" } },
    sizes: { type: "array", items: { type: "string" }, example: ["Small", "Medium", "Large"] },
    imgUrl: { type: "string", format: "uri", example: "https://res.cloudinary.com/.../image.png" },
    createdAt: { $ref: "#/components/schemas/Timestamp" },
    updatedAt: { $ref: "#/components/schemas/Timestamp" },
  },
};

// Public Category
schemas.PublicCategory = {
  type: "object",
  properties: {
    id: { $ref: "#/components/schemas/ObjectId" },
    name: { type: "string", example: "Crystal Awards" },
    order: { type: "integer", example: 0 },
    createdAt: { $ref: "#/components/schemas/Timestamp" },
    updatedAt: { $ref: "#/components/schemas/Timestamp" },
  },
};

// Public Gallery Item
schemas.PublicGalleryItem = {
  type: "object",
  properties: {
    id: { $ref: "#/components/schemas/ObjectId" },
    label: { type: "string", example: "Annual Awards Ceremony 2025" },
    cat: { type: "string", example: "Events" },
    imgUrl: { type: "string", format: "uri", example: "https://res.cloudinary.com/.../gallery.png" },
    linkedProductId: {
      type: "string",
      description: "Product slug (NOT ObjectId) for 'Open Product Page' link",
      example: "crystal-award-premium",
    },
    createdAt: { $ref: "#/components/schemas/Timestamp" },
    updatedAt: { $ref: "#/components/schemas/Timestamp" },
  },
};

// Public Testimonial
schemas.PublicTestimonial = {
  type: "object",
  properties: {
    id: { $ref: "#/components/schemas/ObjectId" },
    name: { type: "string", example: "Ramesh Sharma" },
    company: { type: "string", example: "ABC Corp" },
    text: { type: "string", example: "Excellent service and quality!" },
    rating: { type: "integer", minimum: 1, maximum: 5, default: 5, example: 5 },
    createdAt: { $ref: "#/components/schemas/Timestamp" },
    updatedAt: { $ref: "#/components/schemas/Timestamp" },
  },
};

// Public Settings
schemas.PublicSettings = {
  type: "object",
  properties: {
    id: { $ref: "#/components/schemas/ObjectId" },
    businessName: { type: "string", example: "Crystal Digital Art & Award House" },
    tagline: { type: "string", example: "Crafting Memories in Crystal" },
    phone: { type: "string", example: "+977-61-XXXXXX" },
    email: { type: "string", format: "email", example: "info@crystaldigital.com.np" },
    address: { type: "string", example: "Pokhara, Nepal" },
    mapLink: { type: "string", format: "uri", example: "https://maps.google.com/..." },
    facebookUrl: { type: "string", format: "uri", example: "https://facebook.com/crystaldigital" },
    instagramUrl: { type: "string", format: "uri", example: "https://instagram.com/crystaldigital" },
    workingHours: { type: "string", example: "Sun-Fri: 10:00-18:00" },
    whatsapp: { type: "string", example: "9779856012712", description: "Bare digits for wa.me link" },
    createdAt: { $ref: "#/components/schemas/Timestamp" },
    updatedAt: { $ref: "#/components/schemas/Timestamp" },
  },
};

// Quote Submission (POST /api/quotes)
schemas.QuoteSubmission = {
  type: "object",
  required: ["name", "email"],
  properties: {
    name: { type: "string", maxLength: 120, example: "John Doe" },
    email: { type: "string", format: "email", maxLength: 160, example: "john@example.com" },
    phone: { type: "string", maxLength: 40, example: "+977-98XXXXXXXX" },
    product: { type: "string", maxLength: 160, example: "Crystal Award Premium" },
    productSlug: { type: "string", maxLength: 160, example: "crystal-award-premium" },
    size: { type: "string", maxLength: 80, example: "Medium" },
    service: { type: "string", maxLength: 120, example: "Engraving" },
    quantity: { type: "string", maxLength: 20, example: "10" },
    neededBy: { type: "string", maxLength: 40, pattern: "^\\d{4}-\\d{2}-\\d{2}$", example: "2026-12-25" },
    message: { type: "string", maxLength: 2000, example: "Need this for annual awards ceremony" },
    customization: {
      type: "array",
      items: { $ref: "#/components/schemas/CustomizationAnswer" },
      description: "Answers to product's customizationFields. Sent as JSON string in multipart.",
    },
    attachment: { type: "string", maxLength: 160, description: "Original filename (if file uploaded)" },
    isCustom: { type: "boolean", default: false, description: "Custom product request flag" },
    // Honeypot field (hidden from user)
    website: { type: "string", description: "Honeypot — if filled, request is silently accepted but not stored" },
  },
};

// Quote Response (what the public API returns on success)
schemas.QuoteResponse = {
  type: "object",
  properties: {
    id: { $ref: "#/components/schemas/ObjectId" },
    createdAt: { $ref: "#/components/schemas/Timestamp" },
  },
};

// Subscriber Submission (POST /api/subscribers)
schemas.SubscriberSubmission = {
  type: "object",
  required: ["email"],
  properties: {
    email: { type: "string", format: "email", maxLength: 160, example: "subscriber@example.com" },
    // Honeypot field
    website: { type: "string", description: "Honeypot — if filled, request is silently accepted but not stored" },
  },
};

// Confirm/Unsubscribe token submission
schemas.TokenSubmission = {
  type: "object",
  required: ["token"],
  properties: {
    token: { type: "string", description: "JWT token from email link" },
  },
};

// Customization Field (defined on product)
schemas.CustomizationField = {
  type: "object",
  required: ["label"],
  properties: {
    label: { type: "string", maxLength: 120, example: "Recipient Name" },
    required: { type: "boolean", default: false },
    maxLength: { type: "integer", minimum: 20, maximum: 1000, default: 300 },
  },
};

// Customization Answer (submitted in quote)
schemas.CustomizationAnswer = {
  type: "object",
  required: ["label", "value"],
  properties: {
    label: { type: "string", maxLength: 120, example: "Recipient Name" },
    value: { type: "string", maxLength: 1000, example: "Ramesh Sharma" },
  },
};

// ──────────────────────────────────────────────────────────────────────────────
// Admin API Schemas
// ──────────────────────────────────────────────────────────────────────────────

// Admin Product (includes MongoDB _id, slug, imgPublicId)
schemas.AdminProduct = {
  allOf: [
    { $ref: "#/components/schemas/PublicProduct" },
    {
      type: "object",
      properties: {
        id: { $ref: "#/components/schemas/ObjectId", description: "MongoDB _id (admin uses this)" },
        slug: { $ref: "#/components/schemas/Slug", description: "Server-owned, frozen on update" },
        imgPublicId: { type: "string", example: "crystal-digital/products/abc123" },
      },
    },
  ],
};

// Admin Product Create Request
schemas.AdminProductCreate = {
  type: "object",
  required: ["name", "desc"],
  properties: {
    name: { type: "string", example: "Crystal Award Premium" },
    desc: { type: "string", example: "Premium crystal award with custom engraving" },
    fullDesc: { type: "string", example: "Full description..." },
    cat: { type: "string", example: "Crystal Awards" },
    features: { type: "array", items: { type: "string" } },
    price: { type: "string", maxLength: 60, example: "Rs. 2,500" },
    allowImageUpload: { type: "boolean", default: false },
    customizationFields: {
      type: "array",
      items: { $ref: "#/components/schemas/CustomizationField" },
    },
    tags: { type: "array", items: { type: "string" } },
    sizes: { type: "array", items: { type: "string" } },
    imgUrl: { type: "string", format: "uri" },
    imgPublicId: { type: "string" },
    // slug is NOT accepted - server derives from name
  },
};

// Admin Product Update Request (partial, slug frozen)
schemas.AdminProductUpdate = {
  type: "object",
  properties: {
    name: { type: "string" },
    desc: { type: "string" },
    fullDesc: { type: "string" },
    cat: { type: "string" },
    features: { type: "array", items: { type: "string" } },
    price: { type: "string", maxLength: 60 },
    allowImageUpload: { type: "boolean" },
    customizationFields: {
      type: "array",
      items: { $ref: "#/components/schemas/CustomizationField" },
    },
    tags: { type: "array", items: { type: "string" } },
    sizes: { type: "array", items: { type: "string" } },
    imgUrl: { type: "string", format: "uri" },
    imgPublicId: { type: "string" },
    // slug, id, _id, __v are stripped server-side
  },
};

// Admin Category
schemas.AdminCategory = {
  type: "object",
  properties: {
    id: { $ref: "#/components/schemas/ObjectId" },
    name: { type: "string", maxLength: 60, example: "Crystal Awards" },
    order: { type: "integer", default: 0, example: 0 },
    createdAt: { $ref: "#/components/schemas/Timestamp" },
    updatedAt: { $ref: "#/components/schemas/Timestamp" },
  },
};

// Admin Category Create/Update
schemas.AdminCategoryInput = {
  type: "object",
  required: ["name"],
  properties: {
    name: { type: "string", maxLength: 60, example: "Crystal Awards" },
    order: { type: "integer", example: 1 },
  },
};

// Admin Quote (full quote document)
schemas.AdminQuote = {
  type: "object",
  properties: {
    id: { $ref: "#/components/schemas/ObjectId" },
    name: { type: "string", example: "John Doe" },
    email: { type: "string", format: "email", example: "john@example.com" },
    phone: { type: "string", example: "+977-98XXXXXXXX" },
    product: { type: "string", example: "Crystal Award Premium" },
    productSlug: { type: "string", example: "crystal-award-premium" },
    size: { type: "string", example: "Medium" },
    service: { type: "string", example: "Engraving" },
    quantity: { type: "string", example: "10" },
    neededBy: { type: "string", example: "2026-12-25" },
    customization: {
      type: "array",
      items: { $ref: "#/components/schemas/CustomizationAnswer" },
    },
    attachment: { type: "string", example: "logo-final.png" },
    attachmentUrl: { type: "string", format: "uri", example: "https://res.cloudinary.com/.../logo.png" },
    attachmentPublicId: { type: "string", example: "crystal-digital/quote-artwork/abc123" },
    message: { type: "string", example: "Need this for annual awards" },
    isCustom: { type: "boolean", default: false },
    status: { type: "string", enum: ["new", "reviewed", "quoted", "closed"], default: "new" },
    createdAt: { $ref: "#/components/schemas/Timestamp" },
    updatedAt: { $ref: "#/components/schemas/Timestamp" },
  },
};

// Admin Quote Status Update
schemas.AdminQuoteStatusUpdate = {
  type: "object",
  required: ["status"],
  properties: {
    status: { type: "string", enum: ["new", "reviewed", "quoted", "closed"] },
  },
};

// Admin Gallery Item
schemas.AdminGalleryItem = {
  type: "object",
  properties: {
    id: { $ref: "#/components/schemas/ObjectId" },
    label: { type: "string", example: "Annual Awards Ceremony 2025" },
    cat: { type: "string", example: "Events" },
    imgUrl: { type: "string", format: "uri", example: "https://res.cloudinary.com/.../gallery.png" },
    imgPublicId: { type: "string", example: "crystal-digital/gallery/abc123" },
    linkedProductId: { type: "string", description: "Product slug", example: "crystal-award-premium" },
    createdAt: { $ref: "#/components/schemas/Timestamp" },
    updatedAt: { $ref: "#/components/schemas/Timestamp" },
  },
};

// Admin Gallery Create/Update
schemas.AdminGalleryInput = {
  type: "object",
  properties: {
    label: { type: "string", example: "Annual Awards Ceremony 2025" },
    cat: { type: "string", example: "Events" },
    imgUrl: { type: "string", format: "uri" },
    imgPublicId: { type: "string" },
    linkedProductId: { type: "string", description: "Product slug (empty = gallery-only)", example: "crystal-award-premium" },
  },
};

// Admin Testimonial
schemas.AdminTestimonial = {
  type: "object",
  properties: {
    id: { $ref: "#/components/schemas/ObjectId" },
    name: { type: "string", example: "Ramesh Sharma" },
    company: { type: "string", example: "ABC Corp" },
    text: { type: "string", example: "Excellent service and quality!" },
    rating: { type: "integer", minimum: 1, maximum: 5, default: 5, example: 5 },
    createdAt: { $ref: "#/components/schemas/Timestamp" },
    updatedAt: { $ref: "#/components/schemas/Timestamp" },
  },
};

// Admin Testimonial Create/Update
schemas.AdminTestimonialInput = {
  type: "object",
  required: ["name", "text"],
  properties: {
    name: { type: "string", example: "Ramesh Sharma" },
    company: { type: "string", example: "ABC Corp" },
    text: { type: "string", example: "Excellent service!" },
    rating: { type: "integer", minimum: 1, maximum: 5, default: 5 },
  },
};

// Admin Subscriber
schemas.AdminSubscriber = {
  type: "object",
  properties: {
    id: { $ref: "#/components/schemas/ObjectId" },
    email: { type: "string", format: "email", example: "subscriber@example.com" },
    status: { type: "string", enum: ["pending", "active", "unsubscribed"], default: "pending" },
    confirmedAt: { type: "string", format: "date-time", nullable: true },
    unsubscribedAt: { type: "string", format: "date-time", nullable: true },
    createdAt: { $ref: "#/components/schemas/Timestamp" },
    updatedAt: { $ref: "#/components/schemas/Timestamp" },
  },
};

// Admin Settings
schemas.AdminSettings = {
  type: "object",
  properties: {
    id: { $ref: "#/components/schemas/ObjectId" },
    businessName: { type: "string", example: "Crystal Digital Art & Award House" },
    tagline: { type: "string", example: "Crafting Memories in Crystal" },
    phone: { type: "string", example: "+977-61-XXXXXX" },
    email: { type: "string", format: "email", example: "info@crystaldigital.com.np" },
    address: { type: "string", example: "Pokhara, Nepal" },
    mapLink: { type: "string", format: "uri", example: "https://maps.google.com/..." },
    facebookUrl: { type: "string", format: "uri", example: "https://facebook.com/crystaldigital" },
    instagramUrl: { type: "string", format: "uri", example: "https://instagram.com/crystaldigital" },
    workingHours: { type: "string", example: "Sun-Fri: 10:00-18:00" },
    whatsapp: { type: "string", example: "9779856012712", description: "Bare digits for wa.me link" },
    createdAt: { $ref: "#/components/schemas/Timestamp" },
    updatedAt: { $ref: "#/components/schemas/Timestamp" },
  },
};

// Admin Settings Update (partial upsert)
schemas.AdminSettingsUpdate = {
  type: "object",
  properties: {
    businessName: { type: "string" },
    tagline: { type: "string" },
    phone: { type: "string" },
    email: { type: "string", format: "email" },
    address: { type: "string" },
    mapLink: { type: "string", format: "uri" },
    facebookUrl: { type: "string", format: "uri" },
    instagramUrl: { type: "string", format: "uri" },
    workingHours: { type: "string" },
    whatsapp: { type: "string" },
  },
};

// Admin User
schemas.AdminUser = {
  type: "object",
  properties: {
    id: { $ref: "#/components/schemas/ObjectId" },
    name: { type: "string", example: "Admin User" },
    email: { type: "string", format: "email", example: "admin@example.com" },
    role: { type: "string", enum: ["admin", "staff"], default: "admin" },
    createdAt: { $ref: "#/components/schemas/Timestamp" },
    updatedAt: { $ref: "#/components/schemas/Timestamp" },
  },
};

// Admin User Create
schemas.AdminUserCreate = {
  type: "object",
  required: ["name", "email", "password"],
  properties: {
    name: { type: "string", example: "New Admin" },
    email: { type: "string", format: "email", example: "newadmin@example.com" },
    password: { type: "string", format: "password", minLength: 8, maxLength: 72, example: "SecurePass123" },
    role: { type: "string", enum: ["admin", "staff"], default: "admin" },
  },
};

// Admin Register (secret-gated)
schemas.AdminRegister = {
  type: "object",
  required: ["name", "email", "password", "secret"],
  properties: {
    name: { type: "string", example: "Owner" },
    email: { type: "string", format: "email", example: "owner@example.com" },
    password: { type: "string", format: "password", minLength: 8, maxLength: 72, example: "AtLeast8Chars" },
    secret: { type: "string", description: "Must match ADMIN_REGISTER_SECRET env var" },
  },
};

// Admin Login
schemas.AdminLogin = {
  type: "object",
  required: ["email", "password"],
  properties: {
    email: { type: "string", format: "email", example: "admin@example.com" },
    password: { type: "string", format: "password", example: "SecurePass123" },
  },
};

// Admin Login Response
schemas.AdminLoginResponse = {
  allOf: [
    { $ref: "#/components/schemas/ApiResponse" },
    {
      type: "object",
      properties: {
        status: { type: "boolean", enum: [true], const: true },
        data: {
          type: "object",
          properties: {
            token: { type: "string", description: "JWT access token" },
            user: { $ref: "#/components/schemas/AdminUser" },
          },
        },
      },
    },
  ],
};

// Admin Me Response
schemas.AdminMeResponse = {
  allOf: [
    { $ref: "#/components/schemas/ApiResponse" },
    {
      type: "object",
      properties: {
        status: { type: "boolean", enum: [true], const: true },
        data: { $ref: "#/components/schemas/AdminUser" },
      },
    },
  ],
};

// Forgot Password Request
schemas.AdminForgotPassword = {
  type: "object",
  required: ["email"],
  properties: {
    email: { type: "string", format: "email", example: "admin@example.com" },
  },
};

// Reset Password Request
schemas.AdminResetPassword = {
  type: "object",
  required: ["token", "password"],
  properties: {
    token: { type: "string", description: "Reset token from email link" },
    password: { type: "string", format: "password", minLength: 8, maxLength: 72, example: "NewSecurePass123" },
  },
};

// Upload Response
schemas.UploadResponse = {
  allOf: [
    { $ref: "#/components/schemas/ApiResponse" },
    {
      type: "object",
      properties: {
        status: { type: "boolean", enum: [true], const: true },
        data: {
          type: "object",
          properties: {
            url: { type: "string", format: "uri", example: "https://res.cloudinary.com/.../image.png" },
            publicId: { type: "string", example: "crystal-digital/products/abc123" },
            width: { type: "integer", example: 1600 },
            height: { type: "integer", example: 1200 },
            bytes: { type: "integer", example: 245760 },
            format: { type: "string", example: "png" },
          },
        },
      },
    },
  ],
};

// ──────────────────────────────────────────────────────────────────────────────
// Reusable Responses
// ──────────────────────────────────────────────────────────────────────────────

const responses = {
  // Standard error responses
  BadRequest: {
    description: "Validation failed",
    content: {
      "application/json": {
        schema: { $ref: "#/components/schemas/Error400" },
      },
    },
  },
  Unauthorized: {
    description: "Missing or invalid JWT token",
    content: {
      "application/json": {
        schema: { $ref: "#/components/schemas/Error401" },
      },
    },
    headers: {
      "Retry-After": { $ref: "#/components/schemas/RateLimitHeaders/properties/Retry-After" },
    },
  },
  Forbidden: {
    description: "Valid token but insufficient role (admin required)",
    content: {
      "application/json": {
        schema: { $ref: "#/components/schemas/Error403" },
      },
    },
  },
  NotFound: {
    description: "Resource not found (or invalid ObjectId)",
    content: {
      "application/json": {
        schema: { $ref: "#/components/schemas/Error404" },
      },
    },
  },
  TooManyRequests: {
    description: "Rate limit exceeded",
    content: {
      "application/json": {
        schema: { $ref: "#/components/schemas/Error429" },
      },
    },
    headers: {
      "Retry-After": {
        description: "Seconds until limit resets",
        schema: { type: "string" },
      },
    },
  },
  InternalError: {
    description: "Server error",
    content: {
      "application/json": {
        schema: { $ref: "#/components/schemas/Error500" },
      },
    },
  },
  ServiceUnavailable: {
    description: "Service unavailable (e.g., Cloudinary not configured)",
    content: {
      "application/json": {
        schema: { $ref: "#/components/schemas/Error503" },
      },
    },
  },

  // Success responses with data
  SuccessArray: (schemaRef) => ({
    description: "Success",
    content: {
      "application/json": {
        schema: {
          allOf: [
            { $ref: "#/components/schemas/ApiResponse" },
            {
              type: "object",
              properties: {
                status: { type: "boolean", enum: [true], const: true },
                data: { type: "array", items: { $ref: schemaRef } },
              },
            },
          ],
        },
      },
    },
  }),

  SuccessPaginated: (schemaRef) => ({
    description: "Success (paginated)",
    content: {
      "application/json": {
        schema: {
          allOf: [
            { $ref: "#/components/schemas/ApiResponse" },
            {
              type: "object",
              properties: {
                status: { type: "boolean", enum: [true], const: true },
                data: {
                  type: "object",
                  properties: {
                    items: { type: "array", items: { $ref: schemaRef } },
                    total: { type: "integer", example: 42 },
                    page: { type: "integer", example: 1 },
                    pageSize: { type: "integer", example: 12 },
                    totalPages: { type: "integer", example: 4 },
                    uncategorizedCount: { type: "integer", example: 3 },
                  },
                },
              },
            },
          ],
        },
      },
    },
  }),

  SuccessObject: (schemaRef) => ({
    description: "Success",
    content: {
      "application/json": {
        schema: {
          allOf: [
            { $ref: "#/components/schemas/ApiResponse" },
            {
              type: "object",
              properties: {
                status: { type: "boolean", enum: [true], const: true },
                data: { $ref: schemaRef },
              },
            },
          ],
        },
      },
    },
  }),

  Created: (schemaRef) => ({
    description: "Created",
    content: {
      "application/json": {
        schema: {
          allOf: [
            { $ref: "#/components/schemas/ApiResponse" },
            {
              type: "object",
              properties: {
                status: { type: "boolean", enum: [true], const: true },
                data: { $ref: schemaRef },
              },
            },
          ],
        },
      },
    },
  }),

  Deleted: {
    description: "Deleted",
    content: {
      "application/json": {
        schema: {
          allOf: [
            { $ref: "#/components/schemas/ApiResponse" },
            {
              type: "object",
              properties: {
                status: { type: "boolean", enum: [true], const: true },
                message: { type: "string", example: "Deleted" },
              },
            },
          ],
        },
      },
    },
  },

  // Public quote/subscribe specific
  QuoteSubmitted: {
    description: "Quote submitted (honeypot: 201 without storage)",
    content: {
      "application/json": {
        schema: {
          allOf: [
            { $ref: "#/components/schemas/ApiResponse" },
            {
              type: "object",
              properties: {
                status: { type: "boolean", enum: [true], const: true },
                data: { $ref: "#/components/schemas/QuoteResponse" },
              },
            },
          ],
        },
      },
    },
  },

  SubscriberAction: {
    description: "Subscriber action completed",
    content: {
      "application/json": {
        schema: {
          allOf: [
            { $ref: "#/components/schemas/ApiResponse" },
            {
              type: "object",
              properties: {
                status: { type: "boolean", enum: [true], const: true },
                message: { type: "string", example: "Subscription confirmed" },
              },
            },
          ],
        },
      },
    },
  },
};

// ──────────────────────────────────────────────────────────────────────────────
// Reusable Parameters
// ──────────────────────────────────────────────────────────────────────────────

const parameters = {
  ProductId: {
    name: "id",
    in: "path",
    required: true,
    schema: { $ref: "#/components/schemas/ObjectId" },
    description: "Product MongoDB ObjectId (admin) or slug (public)",
  },
  CategoryId: {
    name: "id",
    in: "path",
    required: true,
    schema: { $ref: "#/components/schemas/ObjectId" },
    description: "Category MongoDB ObjectId",
  },
  GalleryId: {
    name: "id",
    in: "path",
    required: true,
    schema: { $ref: "#/components/schemas/ObjectId" },
    description: "Gallery item MongoDB ObjectId",
  },
  QuoteId: {
    name: "id",
    in: "path",
    required: true,
    schema: { $ref: "#/components/schemas/ObjectId" },
    description: "Quote MongoDB ObjectId",
  },
  TestimonialId: {
    name: "id",
    in: "path",
    required: true,
    schema: { $ref: "#/components/schemas/ObjectId" },
    description: "Testimonial MongoDB ObjectId",
  },
  SubscriberId: {
    name: "id",
    in: "path",
    required: true,
    schema: { $ref: "#/components/schemas/ObjectId" },
    description: "Subscriber MongoDB ObjectId",
  },
  UserId: {
    name: "id",
    in: "path",
    required: true,
    schema: { $ref: "#/components/schemas/ObjectId" },
    description: "Admin user MongoDB ObjectId",
  },
};

// ──────────────────────────────────────────────────────────────────────────────
// Reusable Request Bodies
// ──────────────────────────────────────────────────────────────────────────────

const requestBodies = {
  AdminProductCreate: {
    description: "Create a new product (slug is server-derived)",
    required: true,
    content: {
      "application/json": {
        schema: { $ref: "#/components/schemas/AdminProductCreate" },
      },
    },
  },
  AdminProductUpdate: {
    description: "Update product (partial, slug frozen)",
    required: true,
    content: {
      "application/json": {
        schema: { $ref: "#/components/schemas/AdminProductUpdate" },
      },
    },
  },
  AdminCategoryInput: {
    description: "Category name and optional order",
    required: true,
    content: {
      "application/json": {
        schema: { $ref: "#/components/schemas/AdminCategoryInput" },
      },
    },
  },
  AdminQuoteStatusUpdate: {
    description: "Update quote status (emails customer on change)",
    required: true,
    content: {
      "application/json": {
        schema: { $ref: "#/components/schemas/AdminQuoteStatusUpdate" },
      },
    },
  },
  AdminGalleryInput: {
    description: "Gallery item data",
    required: true,
    content: {
      "application/json": {
        schema: { $ref: "#/components/schemas/AdminGalleryInput" },
      },
    },
  },
  AdminTestimonialInput: {
    description: "Testimonial data",
    required: true,
    content: {
      "application/json": {
        schema: { $ref: "#/components/schemas/AdminTestimonialInput" },
      },
    },
  },
  AdminSettingsUpdate: {
    description: "Settings partial update (upsert)",
    required: true,
    content: {
      "application/json": {
        schema: { $ref: "#/components/schemas/AdminSettingsUpdate" },
      },
    },
  },
  AdminUserCreate: {
    description: "Create admin/staff account",
    required: true,
    content: {
      "application/json": {
        schema: { $ref: "#/components/schemas/AdminUserCreate" },
      },
    },
  },
  AdminRegister: {
    description: "Register first admin (requires secret)",
    required: true,
    content: {
      "application/json": {
        schema: { $ref: "#/components/schemas/AdminRegister" },
      },
    },
  },
  AdminLogin: {
    description: "Admin credentials",
    required: true,
    content: {
      "application/json": {
        schema: { $ref: "#/components/schemas/AdminLogin" },
      },
    },
  },
  AdminForgotPassword: {
    description: "Request password reset",
    required: true,
    content: {
      "application/json": {
        schema: { $ref: "#/components/schemas/AdminForgotPassword" },
      },
    },
  },
  AdminResetPassword: {
    description: "Reset password with token",
    required: true,
    content: {
      "application/json": {
        schema: { $ref: "#/components/schemas/AdminResetPassword" },
      },
    },
  },
  QuoteSubmission: {
    description: "Quote/contact form submission (multipart with optional artwork file)",
    required: true,
    content: {
      "multipart/form-data": {
        schema: { $ref: "#/components/schemas/QuoteSubmission" },
        encoding: {
          customization: {
            contentType: "application/json",
            description: "JSON string of customization answers array",
          },
        },
      },
    },
  },
  SubscriberSubmission: {
    description: "Newsletter subscription",
    required: true,
    content: {
      "application/json": {
        schema: { $ref: "#/components/schemas/SubscriberSubmission" },
      },
    },
  },
  TokenSubmission: {
    description: "Confirm/unsubscribe token",
    required: true,
    content: {
      "application/json": {
        schema: { $ref: "#/components/schemas/TokenSubmission" },
      },
    },
  },
  ImageUpload: {
    description: "Multipart image upload (field name: 'image')",
    required: true,
    content: {
      "multipart/form-data": {
        schema: {
          type: "object",
          properties: {
            image: { type: "string", format: "binary" },
            folder: { type: "string", enum: ["products", "gallery", "testimonials"], description: "Cloudinary folder (optional)" },
          },
          required: ["image"],
        },
      },
    },
  },
};

export const components = { schemas, responses, parameters, requestBodies };