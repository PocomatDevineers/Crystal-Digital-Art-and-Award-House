/**
 * Public Gallery API
 * Gallery images with optional product links (by slug), paginated.
 */

export default [
  {
    path: "/api/gallery",
    get: {
      tags: ["Public Gallery"],
      summary: "List gallery items (paginated)",
      description: "Returns gallery items one page at a time, oldest first, with an optional category filter. Response data: { items, total, page, pageSize, totalPages, uncategorizedCount }. linkedProductId is normalized to a product slug (not ObjectId) for 'Open Product Page' links, and linkedProductPrice carries that product's price label.",
      operationId: "getPublicGallery",
      parameters: [
        { name: "page", in: "query", schema: { type: "integer", minimum: 1, default: 1 } },
        { name: "limit", in: "query", schema: { type: "integer", minimum: 1, maximum: 60, default: 12 } },
        { name: "cat", in: "query", schema: { type: "string" }, description: "Category name, or 'Uncategorized'. Absent/All = no filter." },
      ],
      responses: {
        "200": {
          $ref: "#/components/responses/SuccessPaginated",
          parameters: { schemaRef: "#/components/schemas/PublicGalleryItem" },
        },
        "500": { $ref: "#/components/responses/InternalError" },
      },
    },
  },
];
