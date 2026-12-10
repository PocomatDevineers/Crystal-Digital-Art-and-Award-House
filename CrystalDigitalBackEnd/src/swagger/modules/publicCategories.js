/**
 * Public Categories API - GET /api/categories
 * Shared category list for products and gallery filter pills
 */

export default [
  {
    path: "/api/categories",
    get: {
      tags: ["Public Categories"],
      summary: "List all categories",
      description: "Returns every category in the admin's display order (order, name). Used for filter pills on public pages.",
      operationId: "getPublicCategories",
      responses: {
        "200": {
          $ref: "#/components/responses/SuccessArray",
          parameters: { schemaRef: "#/components/schemas/PublicCategory" },
        },
        "500": { $ref: "#/components/responses/InternalError" },
      },
    },
  },
];