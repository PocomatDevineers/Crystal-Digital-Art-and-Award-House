/**
 * Public Products API - GET /api/products
 * Published products (slug != "") for the public website
 */

export default [
  {
    path: "/api/products",
    get: {
      tags: ["Public Products"],
      summary: "List all published products",
      description: "Returns products that HAVE a slug (slug != \"\"), ordered by createdAt ascending (oldest first). The frontend handles sorting (Newest/Name A-Z/Name Z-A).",
      operationId: "getPublicProducts",
      responses: {
        "200": {
          $ref: "#/components/responses/SuccessArray",
          parameters: { schemaRef: "#/components/schemas/PublicProduct" },
        },
        "500": { $ref: "#/components/responses/InternalError" },
      },
    },
  },
];