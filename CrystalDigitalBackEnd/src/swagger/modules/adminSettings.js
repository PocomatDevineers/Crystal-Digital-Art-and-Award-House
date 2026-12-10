/**
 * Admin Settings API
 * Single-document settings (business details). GET + PUT (upsert), no :id
 */

export default [
  {
    path: "/admin/settings",
    get: {
      tags: ["Admin Settings"],
      summary: "Get site settings",
      description: `
Returns the single settings document with all business details.

**Key behaviors:**
- **Single doc**: No \`:id\` — uses \`findOne\`/\`findOneAndUpdate\` with \`upsert: true\`
- **Response shape**: Identical to public \`GET /api/settings\` (includes \`id\` via \`mapDoc\`)
- **Fields**: \`phone\`, \`address\`, \`email\`, \`hours\`, \`whatsapp\`, \`mapLink\`, \`businessName\`, \`social.facebook\`, \`social.instagram\`, \`social.twitter\`, \`social.youtube\`
- **WhatsApp**: Stored as bare digits, frontend builds \`wa.me\` link
      `,
      operationId: "adminGetSettings",
      security: [{ bearerAuth: [] }],
      responses: {
        "200": { $ref: "#/components/responses/SuccessObject", parameters: { schemaRef: "#/components/schemas/AdminSettings" } },
        "401": { $ref: "#/components/responses/Unauthorized" },
        "500": { $ref: "#/components/responses/InternalError" },
      },
    },
  },
  {
    path: "/admin/settings",
    put: {
      tags: ["Admin Settings"],
      summary: "Update site settings (partial upsert)",
      description: `
Update the settings document. Partial update — only provided fields are changed.

**Key behaviors:**
- **Upsert**: Creates document if none exists
- **Partial**: \`findOneAndUpdate\` with \`runValidators\` — sends only provided fields
- **No :id**: Single document, no ID in path or body
- **Whitespace**: Empty string = clear field (not \`undefined\` — JSON.stringify drops undefined)
- **Frontend fallback**: \`SITE_DEFAULTS\` used when admin leaves field blank
- **Response**: Returns updated settings document.
      `,
      operationId: "adminUpdateSettings",
      security: [{ bearerAuth: [] }],
      requestBody: { $ref: "#/components/requestBodies/AdminSettingsUpdate" },
      responses: {
        "200": { $ref: "#/components/responses/SuccessObject", parameters: { schemaRef: "#/components/schemas/AdminSettings" } },
        "400": { $ref: "#/components/responses/BadRequest" },
        "401": { $ref: "#/components/responses/Unauthorized" },
        "500": { $ref: "#/components/responses/InternalError" },
      },
    },
  },
];