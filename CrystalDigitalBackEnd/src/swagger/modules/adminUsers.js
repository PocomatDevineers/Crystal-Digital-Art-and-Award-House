/**
 * Admin Users API
 * Admin & staff accounts. RequireAdmin gate. Self-delete prevented.
 */

export default [
  {
    path: "/admin/users",
    get: {
      tags: ["Admin Users"],
      summary: "List all admin/staff accounts",
      description: `
Returns all admin and staff users. **Requires admin role** (\`requireAdmin\` middleware).

**Key behaviors:**
- **Roles**: \`admin\` | \`staff\`
- **Staff limitation**: Staff users cannot access this endpoint (403)
- **Self-gating**: AdminManagement page also checks \`isAdminUser\` client-side
- **Response**: Array of \`{ id, name, email, role }\` — no password hashes
      `,
      operationId: "adminGetUsers",
      security: [{ bearerAuth: [] }],
      responses: {
        "200": { $ref: "#/components/responses/SuccessArray", parameters: { schemaRef: "#/components/schemas/AdminUser" } },
        "401": { $ref: "#/components/responses/Unauthorized" },
        "403": { $ref: "#/components/responses/Forbidden" },
        "500": { $ref: "#/components/responses/InternalError" },
      },
    },
  },
  {
    path: "/admin/users",
    post: {
      tags: ["Admin Users"],
      summary: "Create a new admin or staff account",
      description: `
Create a new admin or staff user. **Requires admin role**.

**Key behaviors:**
- **Role**: \`admin\` or \`staff\` (default: \`staff\`)
- **Password**: 8-72 characters (bcrypt limit, enforced by schema)
- **Email uniqueness**: Enforced by unique index
- **First admin**: Created via \`POST /admin/register\` (secret-gated), not this endpoint
- **Response**: Returns created user (no password hash)
      `,
      operationId: "adminCreateUser",
      security: [{ bearerAuth: [] }],
      requestBody: { $ref: "#/components/requestBodies/AdminUserCreate" },
      responses: {
        "201": { $ref: "#/components/responses/Created", parameters: { schemaRef: "#/components/schemas/AdminUser" } },
        "400": { $ref: "#/components/responses/BadRequest" },
        "401": { $ref: "#/components/responses/Unauthorized" },
        "403": { $ref: "#/components/responses/Forbidden" },
        "500": { $ref: "#/components/responses/InternalError" },
      },
    },
  },
  {
    path: "/admin/users/{id}",
    delete: {
      tags: ["Admin Users"],
      summary: "Delete an admin/staff account",
      description: `
Delete a user account. **Requires admin role**. **Self-delete prevented**.

**Key behaviors:**
- **Self-delete blocked**: Returns 400 if trying to delete own account
- **Last admin protection**: Not explicitly blocked, but deleting last admin would lock out dashboard
- **Staff can be deleted by admins**
- **Response**: \`{ status: true, message: "User deleted" }\` (no \`data\` key)
      `,
      operationId: "adminDeleteUser",
      security: [{ bearerAuth: [] }],
      parameters: [{ $ref: "#/components/parameters/UserId" }],
      responses: {
        "200": { $ref: "#/components/responses/Deleted" },
        "400": {
          description: "Cannot delete own account",
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/Error400" },
              example: { status: false, message: "Cannot delete your own account", errors: {} },
            },
          },
        },
        "401": { $ref: "#/components/responses/Unauthorized" },
        "403": { $ref: "#/components/responses/Forbidden" },
        "404": { $ref: "#/components/responses/NotFound" },
        "500": { $ref: "#/components/responses/InternalError" },
      },
    },
  },
];