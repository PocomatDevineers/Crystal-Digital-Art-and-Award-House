/**
 * Admin Categories API
 * Shared product/gallery category list. Stores name not ObjectId.
 * Rename follows through to products/gallery; delete clears references.
 */

export default [
  {
    path: "/admin/categories",
    get: {
      tags: ["Admin Categories"],
      summary: "List all categories",
      description: `
Returns all categories in display order (\`order: 1, name: 1\`).

**Key behaviors:**
- **Name stored, not ObjectId**: Products/gallery store \`cat\` as the category name string
- **Order preserved**: \`order\` field set on creation (appends with \`countDocuments()\`), controls pill order on public site
- **Uncategorized items**: Products/gallery with \`cat\` not in this list show as "Uncategorized" on public site
      `,
      operationId: "adminGetCategories",
      security: [{ bearerAuth: [] }],
      responses: {
        "200": { $ref: "#/components/responses/SuccessArray", parameters: { schemaRef: "#/components/schemas/AdminCategory" } },
        "401": { $ref: "#/components/responses/Unauthorized" },
        "500": { $ref: "#/components/responses/InternalError" },
      },
    },
  },
  {
    path: "/admin/categories",
    post: {
      tags: ["Admin Categories"],
      summary: "Create a new category",
      description: `
Create a category. Appends to the end of the list (\`order = count + 1\`).

**Key behaviors:**
- **Duplicate check**: Case-insensitive name uniqueness. Returns 400 with field-level error if taken.
- **Order**: Auto-assigned as next available position.
- **Response**: Returns created category with \`id\`, \`name\`, \`order\`.
      `,
      operationId: "adminCreateCategory",
      security: [{ bearerAuth: [] }],
      requestBody: { $ref: "#/components/requestBodies/AdminCategoryInput" },
      responses: {
        "201": { $ref: "#/components/responses/Created", parameters: { schemaRef: "#/components/schemas/AdminCategory" } },
        "400": { $ref: "#/components/responses/BadRequest" },
        "401": { $ref: "#/components/responses/Unauthorized" },
        "500": { $ref: "#/components/responses/InternalError" },
      },
    },
  },
  {
    path: "/admin/categories/{id}",
    put: {
      tags: ["Admin Categories"],
      summary: "Rename a category (follows through to products/gallery)",
      description: `
Rename a category. **Must follow through** to products and gallery items.

**Key behaviors:**
- **Server-side rewrite**: Controller runs \`updateMany\` on \`ProductModel\` and \`GalleryModel\` where \`cat === oldName\` to set new name.
- **Admin state mirror**: \`adminProvider.renameCategory\` mirrors the change into its local \`products\`/\`gallery\` state.
- **Missing mirror = stale UI**: Admin tables show old name until reload if mirror omitted.
- **Duplicate check**: New name must not exist (case-insensitive).
- **Response**: Returns updated category.
      `,
      operationId: "adminRenameCategory",
      security: [{ bearerAuth: [] }],
      parameters: [{ $ref: "#/components/parameters/CategoryId" }],
      requestBody: { $ref: "#/components/requestBodies/AdminCategoryInput" },
      responses: {
        "200": { $ref: "#/components/responses/SuccessObject", parameters: { schemaRef: "#/components/schemas/AdminCategory" } },
        "400": { $ref: "#/components/responses/BadRequest" },
        "401": { $ref: "#/components/responses/Unauthorized" },
        "404": { $ref: "#/components/responses/NotFound" },
        "500": { $ref: "#/components/responses/InternalError" },
      },
    },
  },
  {
    path: "/admin/categories/{id}",
    delete: {
      tags: ["Admin Categories"],
      summary: "Delete a category (clears references, does not delete products)",
      description: `
Deletes a category. **Clears \`cat\` on products/gallery that used it** — never deletes them.

**Key behaviors:**
- **Label, not container**: A category is a label. Deleting it just uncategorizes items.
- **Product update**: \`ProductModel.updateMany({ cat: name }, { $set: { cat: "" } })\`
- **Gallery update**: Same for \`GalleryModel\`
- **Public effect**: Uncategorized items appear under "Uncategorized" filter tab (only when count > 0)
- **Response**: \`{ status: true, message: "Category deleted" }\`
      `,
      operationId: "adminDeleteCategory",
      security: [{ bearerAuth: [] }],
      parameters: [{ $ref: "#/components/parameters/CategoryId" }],
      responses: {
        "200": { $ref: "#/components/responses/Deleted" },
        "401": { $ref: "#/components/responses/Unauthorized" },
        "404": { $ref: "#/components/responses/NotFound" },
        "500": { $ref: "#/components/responses/InternalError" },
      },
    },
  },
];