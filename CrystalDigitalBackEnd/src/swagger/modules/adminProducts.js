/**
 * Admin Products API
 * Full CRUD for products with server-owned slugs, price as string, customization fields, Cloudinary image cleanup
 */

export default [
  {
    path: "/admin/products",
    get: {
      tags: ["Admin Products"],
      summary: "List all products (admin view)",
      description: `
Returns all products for the admin dashboard. Includes products without slugs (hidden from public).

**Key differences from public endpoint:**
- Includes products with empty slug (e.g., "test product 1")
- Returns MongoDB \`_id\` mapped to \`id\` (not slug)
- Includes \`imgPublicId\` for image management
- Includes \`customizationFields\`, \`sizes\`, \`allowImageUpload\`
- No category filter — returns everything
      `,
      operationId: "adminGetProducts",
      security: [{ bearerAuth: [] }],
      parameters: [
        { $ref: "#/components/parameters/Page" },
        { $ref: "#/components/parameters/Limit" },
      ],
      responses: {
        "200": { $ref: "#/components/responses/SuccessArray", parameters: { schemaRef: "#/components/schemas/AdminProduct" } },
        "401": { $ref: "#/components/responses/Unauthorized" },
        "500": { $ref: "#/components/responses/InternalError" },
      },
    },
  },
  {
    path: "/admin/products",
    post: {
      tags: ["Admin Products"],
      summary: "Create a new product",
      description: `
Create a product. The **slug is server-owned** — derived from name, frozen on update.

**Key behaviors:**
- **Slug**: Generated from \`name\` via \`slugify\` + \`uniqueSlug\` (appends \`-2\`, \`-3\` on collision). Body \`slug\` is ignored.
- **Price**: Free-form string (\`"Rs. 2,500"\`, \`"Starting from Rs. 1,200"\`, etc.). Empty = \`N/A\` on frontend.
- **Customization fields**: Array of \`{ label, required, maxLength }\` — drives the quote form.
- **Sizes**: Array of strings (e.g., \`["S", "M", "L"]\`). If present, size becomes required on quote.
- **allowImageUpload**: Boolean (default false) — enables artwork upload on quote form.
- **Category (\`cat\`)**: Stores category *name*, not ObjectId. Optional.
- **Image**: Provide \`imgUrl\` + \`imgPublicId\` from \`POST /admin/upload\`.
- **Response**: Returns created product with generated slug.
      `,
      operationId: "adminCreateProduct",
      security: [{ bearerAuth: [] }],
      requestBody: { $ref: "#/components/requestBodies/AdminProductCreate" },
      responses: {
        "201": { $ref: "#/components/responses/Created", parameters: { schemaRef: "#/components/schemas/AdminProduct" } },
        "400": { $ref: "#/components/responses/BadRequest" },
        "401": { $ref: "#/components/responses/Unauthorized" },
        "500": { $ref: "#/components/responses/InternalError" },
      },
    },
  },
  {
    path: "/admin/products/{id}",
    get: {
      tags: ["Admin Products"],
      summary: "Get a single product by ID",
      description: "Returns the full admin product document including \`imgPublicId\`, \`customizationFields\`, \`sizes\`.",
      operationId: "adminGetProduct",
      security: [{ bearerAuth: [] }],
      parameters: [{ $ref: "#/components/parameters/ProductId" }],
      responses: {
        "200": { $ref: "#/components/responses/SuccessObject", parameters: { schemaRef: "#/components/schemas/AdminProduct" } },
        "401": { $ref: "#/components/responses/Unauthorized" },
        "404": { $ref: "#/components/responses/NotFound" },
        "500": { $ref: "#/components/responses/InternalError" },
      },
    },
  },
  {
    path: "/admin/products/{id}",
    put: {
      tags: ["Admin Products"],
      summary: "Update a product (partial)",
      description: `
Partial update — only provided fields are changed. \`findByIdAndUpdate\` with \`runValidators\`.

**Critical behaviors:**
- **Slug is frozen**: Body \`slug\`/\`id\`/\`_id\`/\`__v\` are stripped before update. Cannot move a product's public URL.
- **Price**: String, empty allowed.
- **Customization fields**: Replaces entire array if provided. Each field: \`label\` (required), \`required\` (bool), \`maxLength\` (20-1000, default 300).
- **Sizes**: Replaces array if provided.
- **allowImageUpload**: Boolean.
- **Category (\`cat\`)**: Name string. Empty string = uncategorized.
- **Image**: Send new \`imgUrl\` + \`imgPublicId\` to replace. Old Cloudinary asset deleted automatically (\`withImages: true\`).
- **Response**: Returns updated product.
      `,
      operationId: "adminUpdateProduct",
      security: [{ bearerAuth: [] }],
      parameters: [{ $ref: "#/components/parameters/ProductId" }],
      requestBody: { $ref: "#/components/requestBodies/AdminProductUpdate" },
      responses: {
        "200": { $ref: "#/components/responses/SuccessObject", parameters: { schemaRef: "#/components/schemas/AdminProduct" } },
        "400": { $ref: "#/components/responses/BadRequest" },
        "401": { $ref: "#/components/responses/Unauthorized" },
        "404": { $ref: "#/components/responses/NotFound" },
        "500": { $ref: "#/components/responses/InternalError" },
      },
    },
  },
  {
    path: "/admin/products/{id}",
    delete: {
      tags: ["Admin Products"],
      summary: "Delete a product",
      description: `
Deletes the product and its Cloudinary image (\`imgPublicId\`).

**Key behaviors:**
- **Image cleanup**: \`withImages: true\` destroys the Cloudinary asset.
- **No cascade**: Gallery items linking to this product via \`linkedProductId\` keep their reference (becomes unresolvable on public side).
- **Response**: \`{ status: true, message: "Product deleted" }\` (no \`data\` key).
      `,
      operationId: "adminDeleteProduct",
      security: [{ bearerAuth: [] }],
      parameters: [{ $ref: "#/components/parameters/ProductId" }],
      responses: {
        "200": { $ref: "#/components/responses/Deleted" },
        "401": { $ref: "#/components/responses/Unauthorized" },
        "404": { $ref: "#/components/responses/NotFound" },
        "500": { $ref: "#/components/responses/InternalError" },
      },
    },
  },
];