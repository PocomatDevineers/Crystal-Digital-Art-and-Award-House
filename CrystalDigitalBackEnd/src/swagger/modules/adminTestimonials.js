/**
 * Admin Testimonials API
 * Plain CRUD for customer testimonials (no image upload, no Cloudinary cleanup)
 */

export default [
  {
    path: "/admin/testimonials",
    get: {
      tags: ["Admin Testimonials"],
      summary: "List all testimonials",
      description: "Returns all testimonials for the admin dashboard. Ordered by creation date (newest first).",
      operationId: "adminGetTestimonials",
      security: [{ bearerAuth: [] }],
      parameters: [
        { $ref: "#/components/parameters/Page" },
        { $ref: "#/components/parameters/Limit" },
      ],
      responses: {
        "200": { $ref: "#/components/responses/SuccessArray", parameters: { schemaRef: "#/components/schemas/AdminTestimonial" } },
        "401": { $ref: "#/components/responses/Unauthorized" },
        "500": { $ref: "#/components/responses/InternalError" },
      },
    },
  },
  {
    path: "/admin/testimonials",
    post: {
      tags: ["Admin Testimonials"],
      summary: "Create a testimonial",
      description: `
Create a customer testimonial.

**Key behaviors:**
- **Fields**: \`name\`, \`role\`, \`message\`, \`rating\` (1-5)
- **No image**: Testimonials have no image field
- **Response**: Returns created testimonial.
      `,
      operationId: "adminCreateTestimonial",
      security: [{ bearerAuth: [] }],
      requestBody: { $ref: "#/components/requestBodies/AdminTestimonialInput" },
      responses: {
        "201": { $ref: "#/components/responses/Created", parameters: { schemaRef: "#/components/schemas/AdminTestimonial" } },
        "400": { $ref: "#/components/responses/BadRequest" },
        "401": { $ref: "#/components/responses/Unauthorized" },
        "500": { $ref: "#/components/responses/InternalError" },
      },
    },
  },
  {
    path: "/admin/testimonials/{id}",
    get: {
      tags: ["Admin Testimonials"],
      summary: "Get a single testimonial by ID",
      description: "Returns the full testimonial document.",
      operationId: "adminGetTestimonial",
      security: [{ bearerAuth: [] }],
      parameters: [{ $ref: "#/components/parameters/TestimonialId" }],
      responses: {
        "200": { $ref: "#/components/responses/SuccessObject", parameters: { schemaRef: "#/components/schemas/AdminTestimonial" } },
        "401": { $ref: "#/components/responses/Unauthorized" },
        "404": { $ref: "#/components/responses/NotFound" },
        "500": { $ref: "#/components/responses/InternalError" },
      },
    },
  },
  {
    path: "/admin/testimonials/{id}",
    put: {
      tags: ["Admin Testimonials"],
      summary: "Update a testimonial (partial)",
      description: `
Partial update — only provided fields are changed. \`findByIdAndUpdate\` with \`runValidators\`.

**Key behaviors:**
- **Fields**: \`name\`, \`role\`, \`message\`, \`rating\` all optional on update
- **No image cleanup**: Testimonials have no Cloudinary assets
- **Response**: Returns updated testimonial.
      `,
      operationId: "adminUpdateTestimonial",
      security: [{ bearerAuth: [] }],
      parameters: [{ $ref: "#/components/parameters/TestimonialId" }],
      requestBody: { $ref: "#/components/requestBodies/AdminTestimonialInput" },
      responses: {
        "200": { $ref: "#/components/responses/SuccessObject", parameters: { schemaRef: "#/components/schemas/AdminTestimonial" } },
        "400": { $ref: "#/components/responses/BadRequest" },
        "401": { $ref: "#/components/responses/Unauthorized" },
        "404": { $ref: "#/components/responses/NotFound" },
        "500": { $ref: "#/components/responses/InternalError" },
      },
    },
  },
  {
    path: "/admin/testimonials/{id}",
    delete: {
      tags: ["Admin Testimonials"],
      summary: "Delete a testimonial",
      description: "Deletes the testimonial. No image cleanup needed.",
      operationId: "adminDeleteTestimonial",
      security: [{ bearerAuth: [] }],
      parameters: [{ $ref: "#/components/parameters/TestimonialId" }],
      responses: {
        "200": { $ref: "#/components/responses/Deleted" },
        "401": { $ref: "#/components/responses/Unauthorized" },
        "404": { $ref: "#/components/responses/NotFound" },
        "500": { $ref: "#/components/responses/InternalError" },
      },
    },
  },
];