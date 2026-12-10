/**
 * Admin Quotes API
 * Quote management: list, detail, status updates (triggers email), delete (destroys artwork)
 */

export default [
  {
    path: "/admin/quotes",
    get: {
      tags: ["Admin Quotes"],
      summary: "List all quotes",
      description: `
Returns all quote requests for the admin dashboard. Supports filtering by status and type (custom/standard).

**Key behaviors:**
- **Includes**: \`customization\` array, \`attachmentUrl\`, \`attachmentPublicId\`, \`isCustom\`
- **Filtering**: Query params \`status\` (new/reviewed/quoted/closed), \`typeFilter\` (all/custom/standard)
- **Sorting**: Newest first (\`createdAt\` desc)
- **Response shape**: \`id\` = Mongo \`_id\`, includes \`createdAt\`, \`updatedAt\`
      `,
      operationId: "adminGetQuotes",
      security: [{ bearerAuth: [] }],
      parameters: [
        { $ref: "#/components/parameters/Page" },
        { $ref: "#/components/parameters/Limit" },
        { name: "status", in: "query", schema: { type: "string", enum: ["new", "reviewed", "quoted", "closed"] }, description: "Filter by status" },
        { name: "typeFilter", in: "query", schema: { type: "string", enum: ["all", "custom", "standard"] }, description: "Filter by quote type" },
      ],
      responses: {
        "200": { $ref: "#/components/responses/SuccessArray", parameters: { schemaRef: "#/components/schemas/AdminQuote" } },
        "401": { $ref: "#/components/responses/Unauthorized" },
        "500": { $ref: "#/components/responses/InternalError" },
      },
    },
  },
  {
    path: "/admin/quotes/{id}",
    get: {
      tags: ["Admin Quotes"],
      summary: "Get a single quote by ID",
      description: "Returns the full quote document including customization answers, artwork URLs, and timestamps.",
      operationId: "adminGetQuote",
      security: [{ bearerAuth: [] }],
      parameters: [{ $ref: "#/components/parameters/QuoteId" }],
      responses: {
        "200": { $ref: "#/components/responses/SuccessObject", parameters: { schemaRef: "#/components/schemas/AdminQuote" } },
        "401": { $ref: "#/components/responses/Unauthorized" },
        "404": { $ref: "#/components/responses/NotFound" },
        "500": { $ref: "#/components/responses/InternalError" },
      },
    },
  },
  {
    path: "/admin/quotes/{id}",
    put: {
      tags: ["Admin Quotes"],
      summary: "Update quote status (partial, triggers email on change)",
      description: `
Update quote status. **Only sends notification email when status actually changes.**

**Key behaviors:**
- **Partial update**: Sends only \`{ status }\` — other fields preserved
- **Email trigger**: \`notifyCustomerOfStatus\` called only if \`before.status !== after.status\`
- **Status enum**: \`new\` | \`reviewed\` | \`quoted\` | \`closed\`
- **Duplicate suppression**: Re-selecting same status does NOT send email
- **Response**: Returns updated quote
      `,
      operationId: "adminUpdateQuoteStatus",
      security: [{ bearerAuth: [] }],
      parameters: [{ $ref: "#/components/parameters/QuoteId" }],
      requestBody: { $ref: "#/components/requestBodies/AdminQuoteStatusUpdate" },
      responses: {
        "200": { $ref: "#/components/responses/SuccessObject", parameters: { schemaRef: "#/components/schemas/AdminQuote" } },
        "400": { $ref: "#/components/responses/BadRequest" },
        "401": { $ref: "#/components/responses/Unauthorized" },
        "404": { $ref: "#/components/responses/NotFound" },
        "500": { $ref: "#/components/responses/InternalError" },
      },
    },
  },
  {
    path: "/admin/quotes/{id}",
    delete: {
      tags: ["Admin Quotes"],
      summary: "Delete a quote (destroys Cloudinary artwork)",
      description: `
Deletes the quote and its associated Cloudinary artwork asset.

**Key behaviors:**
- **Artwork cleanup**: \`withImages: true\`, \`imageField: "attachmentPublicId"\` destroys Cloudinary asset
- **No cascade**: Only the quote is deleted
- **Response**: \`{ status: true, message: "Quote deleted" }\` (no \`data\` key)
      `,
      operationId: "adminDeleteQuote",
      security: [{ bearerAuth: [] }],
      parameters: [{ $ref: "#/components/parameters/QuoteId" }],
      responses: {
        "200": { $ref: "#/components/responses/Deleted" },
        "401": { $ref: "#/components/responses/Unauthorized" },
        "404": { $ref: "#/components/responses/NotFound" },
        "500": { $ref: "#/components/responses/InternalError" },
      },
    },
  },
];