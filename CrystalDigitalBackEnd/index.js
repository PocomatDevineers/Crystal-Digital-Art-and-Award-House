// Entry point: CORS + JSON body, then the two routers — /api (public, no auth)
// and /admin (login first, everything else behind authMiddleware). The DB
// connection is awaited before listening, so nothing serves against a dead DB.

import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import swaggerUi from "swagger-ui-express";
import { DB_CONNECT } from "./src/utils/db.js";
import { AdminRoute } from "./src/admin/route.js";
import { PublicRoute } from "./src/public/route.js";
import { swaggerSpec } from "./src/swagger/config.js";


const app = express();
dotenv.config();

// Credentials (httpOnly cookies) require an explicit origin — a wildcard "*"
// is rejected by browsers. Set CLIENT_ORIGIN (comma-separated) in production;
// when unset we reflect the request origin so local dev keeps working.
const allowedOrigins = (process.env.CLIENT_ORIGIN || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins.length ? allowedOrigins : true,
    credentials: true,
  })
);
app.use(express.json());

// Serve raw OpenAPI JSON spec at /api-docs/swagger.json
app.get("/api-docs/swagger.json", (req, res) => {
  res.setHeader("Content-Type", "application/json");
  res.json(swaggerSpec);
});

// Serve Swagger/OpenAPI documentation UI at /api-docs
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

const PORT = process.env.PORT || 3000;

app.use("/api", PublicRoute);
app.use("/admin",AdminRoute)

const StartServer=async()=>{
  await DB_CONNECT();
  app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
}


StartServer();