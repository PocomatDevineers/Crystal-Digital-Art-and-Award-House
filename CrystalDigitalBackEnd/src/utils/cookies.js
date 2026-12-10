// Auth cookies. Both tokens live ONLY in httpOnly cookies — never in the
// response body, localStorage or sessionStorage — so page scripts (and any XSS)
// cannot read them. Attributes are env-tunable for the deploy topology:
//   - same-origin (default): SameSite=Lax, Secure only when NODE_ENV=production
//   - separate frontend/API domains: COOKIE_SAMESITE=none + COOKIE_SECURE=true
// Express ships res.cookie/res.clearCookie; only reading cookies needs help.

const isProd = process.env.NODE_ENV === "production";

const sameSite = process.env.COOKIE_SAMESITE || "lax";
const secure =
  process.env.COOKIE_SECURE != null
    ? process.env.COOKIE_SECURE === "true"
    : isProd;
const domain = process.env.COOKIE_DOMAIN || undefined;

export const ACCESS_COOKIE = "cd_access";
export const REFRESH_COOKIE = "cd_refresh";

const base = { httpOnly: true, secure, sameSite, domain };

export const accessCookieOptions = { ...base, path: "/" };

// The refresh cookie is only ever sent to /admin/refresh, so its exposure on
// every other request is eliminated.
export const refreshCookieOptions = { ...base, path: "/admin/refresh" };

export function parseCookies(req) {
  const header = req.headers?.cookie;
  if (!header) return {};

  return header.split(";").reduce((acc, part) => {
    const idx = part.indexOf("=");
    if (idx === -1) return acc;

    const key = part.slice(0, idx).trim();
    const value = part.slice(idx + 1).trim();
    if (!key) return acc;

    try {
      acc[key] = decodeURIComponent(value);
    } catch {
      acc[key] = value;
    }
    return acc;
  }, {});
}

export function setAuthCookies(res, accessToken, refreshToken) {
  res.cookie(ACCESS_COOKIE, accessToken, accessCookieOptions);
  res.cookie(REFRESH_COOKIE, refreshToken, refreshCookieOptions);
}

export function clearAuthCookies(res) {
  // Clearing has to repeat the same path/domain, otherwise the browser keeps
  // the original cookie.
  res.clearCookie(ACCESS_COOKIE, accessCookieOptions);
  res.clearCookie(REFRESH_COOKIE, refreshCookieOptions);
}

export function getAccessToken(req) {
  const cookies = parseCookies(req);
  if (cookies[ACCESS_COOKIE]) return cookies[ACCESS_COOKIE];

  // Bearer is kept for non-browser tooling only; the SPA never sends it.
  const header = req.headers?.authorization;
  if (header && header.startsWith("Bearer ")) return header.slice(7);

  return null;
}

export function getRefreshToken(req) {
  return parseCookies(req)[REFRESH_COOKIE] || null;
}
