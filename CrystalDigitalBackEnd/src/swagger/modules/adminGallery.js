/**
 * Admin Gallery API
 * Gallery items with optional product linking, Cloudinary image cleanup
 */

export default [
  {
    path: "/admin/gallery",
    get: {
      tags: ["Admin Gallery"],
      summary: "List all gallery items",
      description: `
Returns all gallery items for the admin dashboard.

**Key behaviors:**
- **Includes**: \`imgPublicId\` for image management, \`linkedProductId\` (Mongo _id of linked product)
- **Sorting**: By \`order\` then \`createdAt\`
- **Category (\`cat\`)**: Stores category name string (shared with products)
      `,
      operationId: "adminGetGallery",
      security: [{ bearerAuth: [] }],
      parameters: [
        { $ref: "#/components/parameters/Page" },
        { $ref: "#/components/parameters/Limit" },
      ],
      responses: {
        "200": { $ref: "#/components/responses/SuccessArray", parameters: { schemaRef: "#/components/schemas/AdminGalleryItem" } },
        "401": { $ref: "#/components/responses/Unauthorized" },
        "500": { $ref: "#/components/responses/InternalError" },
      },
    },
  },
  {
    path: "/admin/gallery",
    post: {
      tags: ["Admin Gallery"],
      summary: "Create a gallery item",
      description: `
Create a gallery item (image with optional product link).

**Key behaviors:**
- **Image**: Requires \`imgUrl\` + \`imgPublicId\` from \`POST /admin/upload\` (folder: \`gallery\`)
- **Product link (\`linkedProductId\`)**: Optional Mongo _id of a product. Public side resolves to slug.
- **Category (\`cat\`)**: Category name string (shared list with products). Optional.
- **Order**: Integer for display ordering.
- **Label**: Display label/title for the gallery item.
- **Response**: Returns created gallery item.
      `,
      operationId: "adminCreateGalleryItem",
      security: [{ bearerAuth: [] }],
      requestBody: { $ref: "#/components/requestBodies/AdminGalleryInput" },
      responses: {
        "201": { $ref: "#/components/responses/Created", parameters: { schemaRef: "#/components/schemas/AdminGalleryItem" } },
        "400": { $ref: "#/components/responses/BadRequest" },
        "401": { $ref: "#/components/responses/Unauthorized" },
        "500": { $ref: "#/components/responses/InternalError" },
      },
    },
  },
  {
    path: "/admin/gallery/{id}",
    get: {
      tags: ["Admin Gallery"],
      summary: "Get a single gallery item by ID",
      description: "Returns the full gallery item document including \`imgPublicId\` and \`linkedProductId\`.",
      operationId: "adminGetGalleryItem",
      security: [{ bearerAuth: [] }],
      parameters: [{ $ref: "#/components/parameters/GalleryId" }],
      responses: {
        "200": { $ref: "#/components/responses/SuccessObject", parameters: { schemaRef: "#/components/schemas/AdminGalleryItem" } },
        "401": { $ref: "#/components/responses/Unauthorized" },
        "404": { $ref: "#/components/responses/NotFound" },
        "500": { $ref: "#/components/responses/InternalError" },
      },
    },
  },
  {
    path: "/admin/gallery/{id}",
    put: {
      tags: ["Admin Gallery"],
      summary: "Update a gallery item (partial)",
      description: `
Partial update — only provided fields are changed. \`findByIdAndUpdate\` with \`runValidators\`.

**Key behaviors:**
- **Image replacement**: Send new \`imgUrl\` + \`imgPublicId\` to replace. Old Cloudinary asset deleted automatically (\`withImages: true\`).
- **Product link**: \`linkedProductId\` accepts Mongo _id string or empty string to clear.
- **Category**: \`cat\` as name string. Empty string = uncategorized.
- **Order/label**: Updatable.
- **Response**: Returns updated gallery item.
      `,
      operationId: "adminUpdateGalleryItem",
      security: [{ bearerAuth: [] }],
      parameters: [{ $ref: "#/components/parameters/GalleryId" }],
      requestBody: { $ref: "#/components/requestBodies/AdminGalleryInput" },
      responses: {
        "200": { $ref: "#/components/responses/SuccessObject", parameters: { schemaRef: "#/components/schemas/AdminGalleryItem" } },
        "400": { $ref: "#/components/responses/BadRequest" },
        "401": { $ref: "#/components/responses/Unauthorized" },
        "404": { $ref: "#/components/responses/NotFound" },
        "500": { $ref: "#/components/responses/InternalError" },
      },
    },
  },
  {
    path: "/admin/gallery/{id}",
    delete: {
      tags: ["Admin Gallery"],
      summary: "Delete a gallery item (destroys Cloudinary image)",
      description: `
Deletes the gallery item and its Cloudinary image (\`imgPublicId\`).

**Key behaviors:**
- **Image cleanup**: \`withImages: true\` destroys the Cloudinary asset.
- **Product link**: Deleting a gallery item does NOT affect the linked product.
- **Response**: \`{ status: true, message: "Gallery item deleted" }\` (no \`data\` key).
      `,
      operationId: "adminDeleteGalleryItem",
      security: [{ bearerAuth: [] }],
      parameters: [{ $ref: "#/components/parameters/GalleryId" }],
      responses: {
        "200": { $ref: "#/components/responses/Deleted" },
        "401": { $ref: "#/components/responses/Unauthorized" },
        "404": { $ref: "#/components/responses/NotFound" },
        "500": { $ref: "#/components/responses/InternalError" },
      },
    },
  },
];