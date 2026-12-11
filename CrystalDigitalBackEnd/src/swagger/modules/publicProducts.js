/**
 * Public Products API
 * Published products (slug != "") for the public website, paginated.
 */

const listParams = [
  { name: "page", in: "query", schema: { type: "integer", minimum: 1, default: 1 } },
  { name: "limit", in: "query", schema: { type: "integer", minimum: 1, maximum: 60, default: 12 } },
  { name: "cat", in: "query", schema: { type: "string" }, description: "Category name, or 'Uncategorized'. Absent/All = no filter." },
  { name: "sort", in: "query", schema: { type: "string", enum: ["newest", "name-asc", "name-desc"], default: "newest" } },
  { name: "q", in: "query", schema: { type: "string" }, description: "Case-insensitive search over name and description." },
];

export default [
  {
    path: "/api/products",
    get: {
      tags: ["Public Products"],
      summary: "List published products (paginated)",
      description: "Returns products that HAVE a slug (slug != \"\"), one page at a time, with server-side category filter, sort and search. Response data: { items, total, page, pageSize, totalPages, uncategorizedCount }.",
      operationId: "getPublicProducts",
      parameters: listParams,
      responses: {
        "200": {
          $ref: "#/components/responses/SuccessPaginated",
          parameters: { schemaRef: "#/components/schemas/PublicProduct" },
        },
        "500": { $ref: "#/components/responses/InternalError" },
      },
    },
  },
  {
    path: "/api/products/{slug}",
    get: {
      tags: ["Public Products"],
      summary: "Get one published product by slug",
      operationId: "getPublicProduct",
      parameters: [
        { name: "slug", in: "path", required: true, schema: { type: "string" } },
      ],
      responses: {
        "200": {
          $ref: "#/components/responses/SuccessObject",
          parameters: { schemaRef: "#/components/schemas/PublicProduct" },
        },
        "404": { $ref: "#/components/responses/NotFound" },
        "500": { $ref: "#/components/responses/InternalError" },
      },
    },
  },
];
