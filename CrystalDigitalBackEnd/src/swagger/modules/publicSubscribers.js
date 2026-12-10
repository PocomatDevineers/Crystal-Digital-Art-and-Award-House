/**
 * Public Subscribers API
 * Newsletter double opt-in: subscribe → email confirm → active
 */

export default [
  {
    path: "/api/subscribers",
    post: {
      tags: ["Public Subscribers"],
      summary: "Subscribe to newsletter",
      description: `
Subscribe an email to the newsletter. Implements double opt-in.

**Key behaviors:**
- **Rate limited**: 5 requests per IP per hour (sliding window)
- **Honeypot**: Include \`website\` field (hidden) — if non-empty, returns 201 without storing
- **Status flow**: \`pending\` → (email confirm) → \`active\` → (unsubscribe) → \`unsubscribed\`
- **Re-subscribe**: Existing email reuses same row, resets to \`pending\`
- **Confirmation email**: Sent with JWT token (24h expiry, purpose-scoped)
- **Response**: Does not return the subscriber document
      `,
      operationId: "createPublicSubscriber",
      requestBody: { $ref: "#/components/requestBodies/SubscriberSubmission" },
      responses: {
        "201": {
          $ref: "#/components/responses/SubscriberAction",
          description: "Subscription request accepted (check email to confirm)",
        },
        "400": { $ref: "#/components/responses/BadRequest" },
        "429": { $ref: "#/components/responses/TooManyRequests" },
        "500": { $ref: "#/components/responses/InternalError" },
      },
    },
  },
  {
    path: "/api/subscribers/confirm",
    post: {
      tags: ["Public Subscribers"],
      summary: "Confirm subscription via email token",
      description: `
Confirm a subscription using the token from the confirmation email link.

**Key behaviors:**
- **POST only** — email links point to frontend page which POSTs the token
- **Token**: JWT with \`purpose: "confirm"\`, 24h TTL
- **Already active**: Returns success (idempotent)
- **Already unsubscribed**: Returns 409 (cannot re-activate opted-out address)
- **Invalid/expired token**: Returns 400
      `,
      operationId: "confirmPublicSubscriber",
      requestBody: { $ref: "#/components/requestBodies/TokenSubmission" },
      responses: {
        "200": { $ref: "#/components/responses/SubscriberAction" },
        "400": { $ref: "#/components/responses/BadRequest" },
        "409": {
          description: "Already unsubscribed — link no longer valid",
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/Error400" },
              example: { status: false, message: "This link is no longer valid", errors: {} },
            },
          },
        },
        "500": { $ref: "#/components/responses/InternalError" },
      },
    },
  },
  {
    path: "/api/subscribers/unsubscribe",
    post: {
      tags: ["Public Subscribers"],
      summary: "Unsubscribe via email token",
      description: `
Unsubscribe using the token from the unsubscribe email link.

**Key behaviors:**
- **POST only** — email links point to frontend page which POSTs the token
- **Token**: JWT with \`purpose: "unsubscribe"\`, 365d TTL
- **Idempotent**: Returns 200 even if already unsubscribed or token invalid
- **Never fails visibly** — user's desired outcome reached either way
      `,
      operationId: "unsubscribePublicSubscriber",
      requestBody: { $ref: "#/components/requestBodies/TokenSubmission" },
      responses: {
        "200": { $ref: "#/components/responses/SubscriberAction" },
        "500": { $ref: "#/components/responses/InternalError" },
      },
    },
  },
];