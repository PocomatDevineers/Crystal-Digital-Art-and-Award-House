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

app.use(cors());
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