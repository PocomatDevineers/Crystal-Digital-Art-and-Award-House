/**
 * Public Testimonials API - GET /api/testimonials
 * Customer testimonials displayed on the website
 */

export default [
  {
    path: "/api/testimonials",
    get: {
      tags: ["Public Testimonials"],
      summary: "List all testimonials",
      description: "Returns all customer testimonials for display on the public website.",
      operationId: "getPublicTestimonials",
      responses: {
        "200": {
          $ref: "#/components/responses/SuccessArray",
          parameters: { schemaRef: "#/components/schemas/PublicTestimonial" },
        },
        "500": { $ref: "#/components/responses/InternalError" },
      },
    },
  },
];