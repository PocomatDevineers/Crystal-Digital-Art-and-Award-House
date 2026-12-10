/**
 * Swagger/OpenAPI 3.0 Configuration
 * Main entry point that composes all modular components
 */

import swaggerJSDoc from "swagger-jsdoc";
import { components } from "./components/index.js";
import { tags } from "./tags.js";
import { security } from "./security.js";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Dynamically load all module files and compose their paths
 * This replaces swagger-jsdoc's apis glob which doesn't work with ES module exports
 */
async function loadModulePaths() {
  const modulesDir = path.join(__dirname, "modules");
  const files = await import("fs").then(fs => fs.promises.readdir(modulesDir));
  const jsFiles = files.filter(f => f.endsWith(".js"));

  const allPaths = {};

  for (const file of jsFiles) {
    const modulePath = path.join(modulesDir, file);
    const mod = await import("file:///" + modulePath.replace(/\\/g, "/"));
    const routes = mod.default;

    for (const route of routes) {
      const { path: routePath, ...methods } = route;
      if (!allPaths[routePath]) allPaths[routePath] = {};
      Object.assign(allPaths[routePath], methods);
    }
  }

  return allPaths;
}

// Load paths synchronously for swagger-jsdoc (it expects a plain object)
// We'll use a getter that loads on first access
let cachedPaths = null;
const paths = {
  get paths() {
    if (!cachedPaths) {
      // This is a workaround - swagger-jsdoc evaluates definition at creation time
      // We need to load paths before creating the spec
      throw new Error("Paths must be loaded before creating swaggerSpec");
    }
    return cachedPaths;
  }
};

// Actually load paths now
const modulePaths = await loadModulePaths();

const definition = {
  openapi: "3.0.3",
  info: {
    title: "Crystal Digital Art & Award House API",
    version: "1.0.0",
    description: `
**Crystal Digital** — REST API for the Crystal Digital Art & Award House website.

A crystal awards, trophies, plaques, medals, engraving & gifts business API.

---

### Architecture
- **Public API** (\`/api\`) — Unauthenticated reads + public writes (quotes, newsletter)
- **Admin API** (\`/admin\`) — JWT-protected CRUD for all content

### Authentication
- **Admin JWT** — Bearer token from \`POST /admin/admin-login\`
- **Admin Registration** — Secret-gated (\`ADMIN_REGISTER_SECRET\`) via \`POST /admin/register\`
- **Password Reset** — Stateless tokens via \`POST /admin/forgot-password\` + \`POST /admin/reset-password\`

### Rate Limits
| Endpoint | Limit | Scope |
|----------|-------|-------|
| POST /api/quotes | 10/hour | Per IP |
| POST /api/subscribers | 5/hour | Per IP |
| POST /admin/forgot-password | 5/hour | Per IP |
| Artwork uploads | 25/day | Site-wide (global) |

### Response Envelope
All responses follow a uniform envelope:
\`\`\`json
{
  "status": boolean,
  "message": "string (optional)",
  "data": "object|array (optional)",
  "errors": "object (optional, field→message map)"
}
\`\`\`

- \`status: true\` → success (2xx)
- \`status: false\` → failure (4xx/5xx), check \`message\` and \`errors\`

### Key Design Decisions
- **Slugs are server-owned** — derived from name on create, frozen on update
- **Price is free-text** — stored as string (e.g. "Rs. 2,500", "Starting from Rs. 1,200")
- **Categories store name, not ObjectId** — rename = single \`updateMany\`, delete clears references
- **Customization fields** — per-product structured fields with \`required\` and \`maxLength\`
- **Artwork uploads** — opt-in per product, multipart on quote submit, Cloudinary-backed
- **Newsletter** — Double opt-in with stateless JWT tokens (confirm/unsubscribe)
    `,
    contact: {
      name: "Crystal Digital",
      url: "https://crystaldigital.com.np",
      email: "info@crystaldigital.com.np",
    },
    license: {
      name: "Proprietary",
    },
  },
  servers: [
    {
      url: "http://localhost:3000",
      description: "Development server",
    },
    {
      url: "https://api.crystaldigital.com.np",
      description: "Production server",
    },
  ],
  components: {
    securitySchemes: security,
    schemas: components.schemas,
    responses: components.responses,
    parameters: components.parameters,
    requestBodies: components.requestBodies,
  },
  tags,
  paths: modulePaths,
};

const options = {
  definition,
  apis: [], // Empty - we manually compose paths
};

export const swaggerSpec = swaggerJSDoc(options);