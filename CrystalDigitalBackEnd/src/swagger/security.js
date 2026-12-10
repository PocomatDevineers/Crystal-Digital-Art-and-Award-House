/**
 * Security Schemes for OpenAPI
 */

export const security = {
  bearerAuth: {
    type: "http",
    scheme: "bearer",
    bearerFormat: "JWT",
    description: "JWT token from `POST /admin/admin-login`. Include as `Authorization: Bearer <token>`.",
  },
  // Note: The admin login uses the same JWT but the register/forgot/reset endpoints are public
  // with their own rate limiting and secret gating
};