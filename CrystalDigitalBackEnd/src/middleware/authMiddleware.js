import jwt from "jsonwebtoken";
import { AdminModel } from "../admin/auth/model.js";
import { getAccessToken } from "../utils/cookies.js";

// Verifies the access token from the httpOnly `cd_access` cookie (a Bearer
// header is still accepted for non-browser tooling), loads the admin it was
// issued to and puts a plain object on req.admin. Every failure answers 401 —
// an expired or tampered token is indistinguishable from no token, and a
// subscriber link token fails here too because its payload carries no `id`.
export const authMiddleware = async (req, res, next) => {
  try {
    const token = getAccessToken(req);
    if (!token) {
      return res
        .status(401)
        .json({ status: false, message: "No token provided" });
    }

    const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);

    const admin = await AdminModel.findById(decoded.id);
    if (!admin) {
      return res
        .status(401)
        .json({ status: false, message: "Admin not found" });
    }

    // A password reset bumps tokenVersion, which invalidates older access
    // tokens before they would otherwise expire.
    if ((admin.tokenVersion ?? 0) !== (decoded.tv ?? 0)) {
      return res
        .status(401)
        .json({ status: false, message: "Invalid or expired token" });
    }

    req.admin = {
      id: admin._id,
      name: admin.name,
      email: admin.email,
      role: admin.role,
    };
    next();
  } catch (error) {
    return res
      .status(401)
      .json({ status: false, message: "Invalid or expired token" });
  }
};
