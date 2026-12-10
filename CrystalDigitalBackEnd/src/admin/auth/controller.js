import crypto from "crypto";
import jwt from "jsonwebtoken";
import { AdminModel } from "./model.js";
import {
  verifyResetToken,
  passwordFingerprint,
} from "../../utils/resetTokens.js";
import { notifyAdminPasswordReset } from "../../utils/notifications.js";
import {
  setAuthCookies,
  clearAuthCookies,
  getRefreshToken,
} from "../../utils/cookies.js";

// Whitelist, not a spread of the Mongoose document: the response must never
// carry the password hash (or anything else the schema happens to hold).
const safeUser = (admin) => ({
  id: admin._id,
  name: admin.name,
  email: admin.email,
  role: admin.role,
});

// POST /admin/register — the only way to mint the first admin on a fresh
// database. The `secret` body field must match ADMIN_REGISTER_SECRET, compared
// with crypto.timingSafeEqual (length-checked first); with no secret configured
// the route answers 503 and refuses rather than opening registration up.
export const adminRegister = async (req, res) => {
  try {
    const { name, email, password, secret } = req.body;

    const registerSecret = process.env.ADMIN_REGISTER_SECRET;
    console.log(registerSecret);

    if (!registerSecret) {
      console.error("ADMIN_REGISTER_SECRET is not set. Registration is disabled.");
      return res.status(503).json({
        status: false,
        message: "Registration is disabled on this server",
      });
    }

    const provided = Buffer.from(String(secret || ""));
    const expected = Buffer.from(registerSecret);

    const secretOk =
      provided.length === expected.length &&
      crypto.timingSafeEqual(provided, expected);

    if (!secretOk) {
      return res.status(401).json({
        status: false,
        message: "registration secret is required",
      });
    }

    if (!name || !email || !password) {
      return res.status(400).json({
        status: false,
        message: "Name, email and password are required",
      });
    }

    const isEmail = await AdminModel.findOne({
      email: email.toLowerCase(),
    });

    if (isEmail) {
      return res.status(409).json({
        status: false,
        message: "Email already exists",
      });
    }

    const newUser = await AdminModel.create({
      name,
      email,
      password,
    });

    return res.status(201).json({
      status: true,
      message: "Admin registered successfully",
      data: safeUser(newUser),
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      const errors = {};

      Object.keys(error.errors).forEach((field) => {
        errors[field] = error.errors[field].message;
      });

      return res.status(400).json({
        status: false,
        message: "Validation failed",
        errors,
      });
    }

    if (error.code === 11000) {
      return res.status(409).json({
        status: false,
        message: "Email already exists",
      });
    }

    console.error("Admin registration error:", error);

    return res.status(500).json({
      status: false,
      message: "Internal server error",
    });
  }
};





// POST /admin/admin-login — the tokens are written as httpOnly cookies and are
// NEVER placed in the JSON body, so JavaScript cannot read them. The hash is
// opted back in with .select("+password") because the schema keeps it out of
// normal queries; the catch must answer 500, never hang.
export const adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        status: false,
        message: "Email and password are required",
      });
    }

    const isUser = await AdminModel.findOne({ email }).select("+password");

    if (!isUser) {
      return res.status(400).json({
        status: false,
        message: "Invalid credentials",
      });
    }

    const isPasswordMatched = await isUser.comparePassword(password);

    if (!isPasswordMatched) {
      return res.status(400).json({
        status: false,
        message: "Invalid credentials",
      });
    }

    setAuthCookies(
      res,
      isUser.generateAccessToken(),
      isUser.generateRefreshToken()
    );

    return res.status(200).json({
      status: true,
      message: "Login successful",
      user: safeUser(isUser),
    });
  } catch (error) {
    console.error("Admin login error:", error);

    return res.status(500).json({
      status: false,
      message: "Internal server error",
    });
  }
};

// POST /admin/refresh — trades the refresh cookie for a fresh access + refresh
// pair (rotation). The token version has to match, so a password reset revokes
// it. Both cookies are re-set; the body only carries the user, never a token.
export const adminRefresh = async (req, res) => {
  const token = getRefreshToken(req);

  if (!token) {
    return res
      .status(401)
      .json({ status: false, message: "No refresh token" });
  }

  try {
    const decoded = jwt.verify(token, process.env.REFRESH_TOKEN_SECRET);
    const admin = await AdminModel.findById(decoded.id);

    if (!admin || (admin.tokenVersion ?? 0) !== (decoded.tv ?? 0)) {
      clearAuthCookies(res);
      return res
        .status(401)
        .json({ status: false, message: "Invalid refresh token" });
    }

    setAuthCookies(
      res,
      admin.generateAccessToken(),
      admin.generateRefreshToken()
    );

    return res.status(200).json({ status: true, user: safeUser(admin) });
  } catch {
    // Expired/tampered/rotated-away: clear the stale cookies and answer 401.
    clearAuthCookies(res);
    return res
      .status(401)
      .json({ status: false, message: "Invalid or expired refresh token" });
  }
};

// POST /admin/logout — clears both cookies. Public on purpose so a session can
// always be ended even when its access token has already expired.
export const adminLogout = (_req, res) => {
  clearAuthCookies(res);
  return res.status(200).json({ status: true, message: "Logged out" });
};

// GET /admin/me — req.admin was set by authMiddleware, so this just proves the
// token is alive and returns who it belongs to.
export const getMe = (req, res) => {
  res.status(200).json({ status: true, data: req.admin });
};

// POST /admin/forgot-password — starts a reset. The answer is identical whether or
// not the address belongs to an account, so the endpoint cannot be used to
// enumerate admins. Rate-limited at the route because every hit sends an email.
export const adminForgotPassword = async (req, res) => {
  const email = String(req.body?.email ?? "").trim().toLowerCase();

  // One reply for a malformed address, an unknown one and a real one — the whole
  // point is that the caller learns nothing.
  const generic = {
    status: true,
    message: "If that email belongs to an account, we have sent a reset link.",
  };

  try {
    // +password because the reset token is fingerprinted against the current hash.
    const admin = email
      ? await AdminModel.findOne({ email }).select("+password")
      : null;

    if (admin) {
      // Fire-and-forget, exactly like the public notifications: a mail outage
      // must not change the response, and the answer is generic either way.
      notifyAdminPasswordReset(admin).catch(() => {});
    }
  } catch (error) {
    // Still generic: a database hiccup must not reveal that the address exists.
    console.error("Admin forgot-password error:", error);
  }

  return res.status(200).json(generic);
};

// POST /admin/reset-password — finishes a reset with the token from the email.
// The token is single-use: it carries a digest of the password hash it was issued
// against, so it verifies only until the password actually changes. Saving through
// the model runs the bcrypt pre-save hook and the 8-72 policy, so no hashing or
// password rules live here.
export const adminResetPassword = async (req, res) => {
  const token = String(req.body?.token ?? "");
  const password = String(req.body?.password ?? "");

  const badToken = () =>
    res.status(400).json({
      status: false,
      message:
        "This reset link is invalid or has expired. Please request a new one.",
    });

  const claims = verifyResetToken(token);

  if (!claims) {
    return badToken();
  }

  if (password.length < 8 || password.length > 72) {
    return res.status(400).json({
      status: false,
      message: "Password must be between 8 and 72 characters.",
      errors: { password: "Password must be between 8 and 72 characters." },
    });
  }

  try {
    const admin = await AdminModel.findById(claims.id).select("+password");

    if (!admin) {
      return badToken();
    }

    // Timing-safe compare of the two hex digests. A mismatch means the password
    // changed after this link was issued — almost always because the link was
    // already used once.
    const expected = Buffer.from(passwordFingerprint(admin.password), "hex");
    const provided = Buffer.from(claims.ph, "hex");

    const fresh =
      provided.length === expected.length &&
      crypto.timingSafeEqual(provided, expected);

    if (!fresh) {
      return badToken();
    }

    // Setting and saving runs the schema's pre-save hash hook. The controller
    // deliberately does not build a hash itself. Bumping tokenVersion revokes
    // every access/refresh token issued before this reset.
    admin.password = password;
    admin.tokenVersion = (admin.tokenVersion ?? 0) + 1;
    await admin.save();

    return res.status(200).json({
      status: true,
      message: "Your password has been updated. You can now sign in.",
    });
  } catch (error) {
    // A crafted id that is not a valid ObjectId is just another bad token.
    if (error.name === "CastError") {
      return badToken();
    }

    if (error.name === "ValidationError") {
      const errors = {};

      Object.keys(error.errors).forEach((field) => {
        errors[field] = error.errors[field].message;
      });

      return res.status(400).json({
        status: false,
        message: "Password does not meet the requirements.",
        errors,
      });
    }

    console.error("Admin reset-password error:", error);

    return res.status(500).json({
      status: false,
      message: "Internal server error",
    });
  }
};
