/**
 * Public Settings API - GET /api/settings
 * Business details driving public copy
 */

export default [
  {
    path: "/api/settings",
    get: {
      tags: ["Public Settings"],
      summary: "Get site settings",
      description: "Returns the single settings document with business details (phone, address, hours, social links, WhatsApp). Used by Footer, ContactPage, AboutPage, and QuoteModal.",
      operationId: "getPublicSettings",
      responses: {
        "200": {
          $ref: "#/components/responses/SuccessObject",
          parameters: { schemaRef: "#/components/schemas/PublicSettings" },
        },
        "500": { $ref: "#/components/responses/InternalError" },
      },
    },
  },
];