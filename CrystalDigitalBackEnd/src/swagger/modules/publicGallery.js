/**
 * Public Gallery API - GET /api/gallery
 * Gallery images with optional product links (by slug)
 */

export default [
  {
    path: "/api/gallery",
    get: {
      tags: ["Public Gallery"],
      summary: "List all gallery items",
      description: "Returns all gallery items. The linkedProductId is normalized to a product slug (not ObjectId) for 'Open Product Page' links.",
      operationId: "getPublicGallery",
      responses: {
        "200": {
          $ref: "#/components/responses/SuccessArray",
          parameters: { schemaRef: "#/components/schemas/PublicGalleryItem" },
        },
        "500": { $ref: "#/components/responses/InternalError" },
      },
    },
  },
];