/**
 * Admin Subscribers API
 * GET + DELETE only (no admin create/update — subscribers come from public double opt-in)
 */

export default [
  {
    path: "/admin/subscribers",
    get: {
      tags: ["Admin Subscribers"],
      summary: "List all subscribers",
      description: `
Returns all newsletter subscribers for the admin dashboard.

**Key behaviors:**
- **Status flow**: \`pending\` → \`active\` → \`unsubscribed\` (and \`unsubscribed\` → \`pending\` on re-subscribe)
- **Counts**: Response includes totals per status for filter badges
- **No admin create/update**: Subscribers only created via public \`POST /api/subscribers\`
- **Filtering**: Query param \`status\` (pending/active/unsubscribed)
      `,
      operationId: "adminGetSubscribers",
      security: [{ bearerAuth: [] }],
      parameters: [
        { $ref: "#/components/parameters/Page" },
        { $ref: "#/components/parameters/Limit" },
        { name: "status", in: "query", schema: { type: "string", enum: ["pending", "active", "unsubscribed"] }, description: "Filter by subscription status" },
      ],
      responses: {
        "200": { $ref: "#/components/responses/SuccessArray", parameters: { schemaRef: "#/components/schemas/AdminSubscriber" } },
        "401": { $ref: "#/components/responses/Unauthorized" },
        "500": { $ref: "#/components/responses/InternalError" },
      },
    },
  },
  {
    path: "/admin/subscribers/{id}",
    delete: {
      tags: ["Admin Subscribers"],
      summary: "Delete a subscriber",
      description: `
Permanently deletes a subscriber row.

**Key behaviors:**
- **No soft delete**: Row is removed from database
- **Admin only lever**: The admin's only action is delete (no status forcing)
- **Response**: \`{ status: true, message: "Subscriber deleted" }\` (no \`data\` key)
      `,
      operationId: "adminDeleteSubscriber",
      security: [{ bearerAuth: [] }],
      parameters: [{ $ref: "#/components/parameters/SubscriberId" }],
      responses: {
        "200": { $ref: "#/components/responses/Deleted" },
        "401": { $ref: "#/components/responses/Unauthorized" },
        "404": { $ref: "#/components/responses/NotFound" },
        "500": { $ref: "#/components/responses/InternalError" },
      },
    },
  },
];