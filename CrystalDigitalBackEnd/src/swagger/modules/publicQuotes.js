/**
 * Public Quotes API - POST /api/quotes
 * Quote/contact form submissions with optional artwork upload
 */

export default [
  {
    path: "/api/quotes",
    post: {
      tags: ["Public Quotes"],
      summary: "Submit a quote/contact request",
      description: `
Submit a quote or contact form. The request is multipart/form-data to support optional artwork upload.

**Key behaviors:**
- **Rate limited**: 10 requests per IP per hour (sliding window)
- **Honeypot**: Include \`website\` field (hidden) — if non-empty, returns 201 without storing
- **Artwork**: Optional file upload via \`artwork\` field. Only stored if product has \`allowImageUpload: true\` or it's a general enquiry (no productSlug). Max 5MB, images only.
- **Validation**: Name and email required. Email format validated.
- **Customization**: \`customization\` field accepts JSON string of answers matching product's \`customizationFields\`
- **Custom requests**: Set \`isCustom: true\` to bypass product's size/customization validation
- **Response**: Returns only \`{ id, createdAt }\` — never echoes customer data

**Artwork handling:**
- File is uploaded to Cloudinary with random UUID public_id
- Original filename stored in \`attachment\`
- Cloudinary URL in \`attachmentUrl\`, public_id in \`attachmentPublicId\`
- Products without \`allowImageUpload\` drop the file (quote still saves)
- General enquiries (no productSlug) always allow artwork

**Required fields by context:**
| Context | Required |
|---------|----------|
| Contact form (general) | name, email |
| Product quote (standard) | name, email, size (if product has sizes), required customization fields |
| Product quote (custom) | name, email, message (description) |
      `,
      operationId: "createPublicQuote",
      requestBody: { $ref: "#/components/requestBodies/QuoteSubmission" },
      responses: {
        "201": { $ref: "#/components/responses/QuoteSubmitted" },
        "400": { $ref: "#/components/responses/BadRequest" },
        "429": { $ref: "#/components/responses/TooManyRequests" },
        "500": { $ref: "#/components/responses/InternalError" },
      },
    },
  },
];