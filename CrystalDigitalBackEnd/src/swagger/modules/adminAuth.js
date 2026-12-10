/**
 * Admin Auth API
 * Registration (secret-gated), login (JWT), me, password reset flow
 */

export default [
  {
    path: "/admin/register",
    post: {
      tags: ["Admin Auth"],
      summary: "Register first admin (secret-gated)",
      description: `
Create the first admin account. Requires the \`ADMIN_REGISTER_SECRET\` environment variable.

**Key behaviors:**
- **Secret required**: \`secret\` body field must match \`ADMIN_REGISTER_SECRET\` (timing-safe compare)
- **503 if unset**: If \`ADMIN_REGISTER_SECRET\` is not configured, returns 503
- **Role**: Always creates \`admin\` role (body \`role\` is ignored)
- **Password**: 8-72 characters (bcrypt limit)
- **Response**: Returns JWT + user object (no password hash)
      `,
      operationId: "adminRegister",
      requestBody: { $ref: "#/components/requestBodies/AdminRegister" },
      responses: {
        "201": { $ref: "#/components/responses/Created", parameters: { schemaRef: "#/components/schemas/AdminLoginResponse/properties/data" } },
        "400": { $ref: "#/components/responses/BadRequest" },
        "503": { $ref: "#/components/responses/ServiceUnavailable" },
        "500": { $ref: "#/components/responses/InternalError" },
      },
    },
  },
  {
    path: "/admin/admin-login",
    post: {
      tags: ["Admin Auth"],
      summary: "Admin login (returns JWT)",
      description: `
Authenticate admin/staff and receive a JWT access token.

**Key behaviors:**
- **Credentials**: Email + password
- **Token**: JWT signed with \`ACCESS_TOKEN_SECRET\`, payload \`{ id, email, role }\`, expiry \`ACCESS_TOKEN_EXPIRE\` (default 15m)
- **Response**: \`{ token, user: { id, name, email, role } }\`
- **Password hash never leaves server** — \`select: false\` on model, explicit whitelist in response
      `,
      operationId: "adminLogin",
      requestBody: { $ref: "#/components/requestBodies/AdminLogin" },
      responses: {
        "200": { $ref: "#/components/responses/SuccessObject", parameters: { schemaRef: "#/components/schemas/AdminLoginResponse/properties/data" } },
        "400": { $ref: "#/components/responses/BadRequest" },
        "401": { $ref: "#/components/responses/Unauthorized" },
        "500": { $ref: "#/components/responses/InternalError" },
      },
    },
  },
  {
    path: "/admin/me",
    get: {
      tags: ["Admin Auth"],
      summary: "Get current authenticated admin",
      description: "Returns the logged-in admin from the validated JWT. Health check for token validity.",
      operationId: "adminMe",
      security: [{ bearerAuth: [] }],
      responses: {
        "200": { $ref: "#/components/responses/SuccessObject", parameters: { schemaRef: "#/components/schemas/AdminMeResponse/properties/data" } },
        "401": { $ref: "#/components/responses/Unauthorized" },
        "500": { $ref: "#/components/responses/InternalError" },
      },
    },
  },
  {
    path: "/admin/forgot-password",
    post: {
      tags: ["Admin Auth"],
      summary: "Request password reset email",
      description: `
Request a password reset link. Always returns 200 (same response for unknown/known emails) to prevent enumeration.

**Key behaviors:**
- **Rate limited**: 5 requests per IP per hour
- **Same response**: "If that email belongs to an account, we have sent a reset link."
- **Token**: Stateless JWT (\`purpose: "reset"\`, 1h TTL, fingerprinted with current password hash)
- **Email**: Sent to admin's email with link to \`/admin/reset-password?token=...\`
- **Fire-and-forget**: Mail outage never changes the 200 response
      `,
      operationId: "adminForgotPassword",
      requestBody: { $ref: "#/components/requestBodies/AdminForgotPassword" },
      responses: {
        "200": {
          description: "Always 200 (prevents email enumeration)",
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/ApiResponse" },
              example: { status: true, message: "If that email belongs to an account, we have sent a reset link." },
            },
          },
        },
        "400": { $ref: "#/components/responses/BadRequest" },
        "429": { $ref: "#/components/responses/TooManyRequests" },
        "500": { $ref: "#/components/responses/InternalError" },
      },
    },
  },
  {
    path: "/admin/reset-password",
    post: {
      tags: ["Admin Auth"],
      summary: "Reset password with token",
      description: `
Reset password using the token from the reset email.

**Key behaviors:**
- **Token verified**: \`purpose: "reset"\`, fingerprint matches current password hash
- **Single-use**: Changing password invalidates all outstanding tokens
- **Password policy**: 8-72 characters (enforced by schema pre-save hook)
- **No auto-login**: Returns success, user must log in separately
- **All errors same**: 400 "invalid or has expired" for any token issue
      `,
      operationId: "adminResetPassword",
      requestBody: { $ref: "#/components/requestBodies/AdminResetPassword" },
      responses: {
        "200": {
          description: "Password reset successful",
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/ApiResponse" },
              example: { status: true, message: "Password has been reset. Please log in." },
            },
          },
        },
        "400": { $ref: "#/components/responses/BadRequest" },
        "500": { $ref: "#/components/responses/InternalError" },
      },
    },
  },
];