/**
 * Admin Upload API
 * Image upload to Cloudinary (requires auth). Returns { url, publicId, width, height, bytes, format }
 */

export default [
  {
    path: "/admin/upload",
    post: {
      tags: ["Admin Upload"],
      summary: "Upload an image to Cloudinary",
      description: `
Upload an image file to Cloudinary. Requires authentication (mounted after authMiddleware).

**Key behaviors:**
- **Auth required**: Bearer token in Authorization header (401 without)
- **Field name**: \`image\` (multipart/form-data)
- **Optional folder**: \`folder\` form field — must be one of: \`products\`, \`gallery\`, \`testimonials\` (else \`misc\`)
- **Validation**: Max 5MB, allowed MIME types (no SVG)
- **Cloudinary**: Uploads to \`crystal-digital/<folder>\`, capped at 1600px wide (\`crop: "limit"\`)
- **Base64 data URI**: Required due to Cloudinary SDK limitation with Buffers
- **Retries**: 3 attempts with backoff for transient timeouts (499)
- **Response**: \`{ url, publicId, width, height, bytes, format }\`
- **503 if unconfigured**: Returns clear message if \`CLOUDINARY_*\` env vars missing
      `,
      operationId: "adminUploadImage",
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          "multipart/form-data": {
            schema: {
              type: "object",
              required: ["image"],
              properties: {
                image: { type: "string", format: "binary", description: "Image file (max 5MB, no SVG)" },
                folder: { type: "string", enum: ["products", "gallery", "testimonials", "misc"], description: "Cloudinary folder (optional, defaults based on context)" },
              },
            },
          },
        },
      },
      responses: {
        "200": { $ref: "#/components/responses/SuccessObject", parameters: { schemaRef: "#/components/schemas/UploadResponse" } },
        "400": { $ref: "#/components/responses/BadRequest" },
        "401": { $ref: "#/components/responses/Unauthorized" },
        "500": { $ref: "#/components/responses/InternalError" },
        "503": { $ref: "#/components/responses/ServiceUnavailable" },
      },
    },
  },
];