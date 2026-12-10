# previewsfile.md — Crystal Digital handoff

Purpose: give a fresh session the conventions used in this project so the next project follows the same pattern. Read this first, then verify against source.

> **Status — just implemented, NOT yet tested.** The last change added a manual **Resend Broadcast newsletter** with a queue collection (see §8). It passes `node --check`, backend imports resolve, and `npx tsc --noEmit` is clean, but it has not been exercised end-to-end. **Testing is the next section of work** — start there before building anything else.

## 1. Structure and file separation

Two independent apps, each with its own `package.json` and lockfile, deployed separately:

- `Crystal Digital FrontEnd/` — Vite + React 18 + TypeScript SPA.
- `Crystal Digital BackEnd/` — Node ESM + Express 5 + Mongoose 9 API.

Frontend (`FrontEnd/src/`):

- `main.tsx` mounts the router; `app/App.tsx` owns routes.
- `app/client/` and `app/admin/` each own `pages/`, `components/{layout,pages,ui}/`, `types/`, `utils/`, `data/` (plus `hooks/`, `constants/` in admin).
- Only genuinely shared UI lives in `app/components/` (`figma/ImageWithFallback.tsx`).
- `styles/` holds `index.css` → `tailwind.css` + `theme.css`; `imports/` holds static WebP images; `public/` holds icons, `robots.txt`, `sitemap.xml`, `llms.txt`.

Backend (`BackEnd/`):

- `index.js` — entry: `dotenv.config()`, `cors()`, `express.json()`, mounts `/api` and `/admin`, awaits DB before listening on `PORT || 3000`.
- `src/public/{route,controller}.js` — unauthenticated `/api` endpoints.
- `src/admin/<feature>/{model,controller,route}.js` — one folder per feature (products, categories, gallery, quotes, testimonials, settings, subscribers, newsletter); `auth/`, `users/`, `upload/` are controller/route only where no model is needed. `newsletter/` also has `queue.js` (enqueue snapshots from product/gallery creates, fire-and-forget) alongside `model.js` (`NewsletterQueueModel`), `controller.js` and `route.js`.
- `src/middleware/{authMiddleware,requireAdmin,rateLimit,imageUpload}.js`; `src/utils/{crud,db,mailer,notifications,subscribeTokens,resetTokens,siteUrl}.js`.
- `src/claudinery/claudineryService.js` — Cloudinary wrapper (folder name typo is intentional; keep imports consistent).

Rules to repeat: one feature per folder, one concern per file, no giant monolithic page/component, `camelCase` filenames, relative imports, short comments that explain WHY (not WHAT), API/Mongo as source of truth (no hardcoded category arrays; `SITE_DEFAULTS`/`SEED_SETTINGS` are fallbacks only).

## 2. Routing (react-router-dom v7)

- `BrowserRouter` in `main.tsx`; all routes in `App.tsx` inside one `Suspense` with `RouteFallback` spinner.
- `lazyPage(name, loader)` wraps `React.lazy`; each page must use a **named export** matching the string (e.g. `HomePage`, `AdminProducts`).
- Public (under `SiteDataProvider` + `Layout`): `/`, `/about`, `/gallery`, `/contact`, `/products`, `/products/:productId`, `/subscribe/confirm`, `/unsubscribe`.
- `/admin/reset-password` is declared outside `AdminProvider`/`AdminApp` so the login gate cannot swallow it.
- Admin (under `AdminProvider` + `AdminApp` + `AdminLayout`): `/admin`, `/admin/products`, `/admin/gallery`, `/admin/testimonials`, `/admin/quotes`, `/admin/subscribers`, `/admin/users`, `/admin/settings`.
- Guard: `AdminApp.tsx` reads `useAdmin()`; shows `AdminLogin` when not authed, spinner while loading, otherwise `<Outlet />`. No separate `ProtectedRoute`. Adding an admin route also requires a `NAV_ITEMS` entry in `app/admin/constants/admin.tsx`.
- Navigation uses `Link`, `useNavigate`, `useLocation`, `useParams`, `useSearchParams` (no `NavLink`).
- Data flow: `SiteDataProvider/useSiteData` for public content, `AdminProvider/useAdmin` for admin state; no prop drilling. All HTTP goes through `client/utils/api.ts` (`publicApi`) or `admin/utils/api.ts` (`api`, `usersApi`); direct `fetch` only for login/forgot/reset, `/admin/me`, `/admin/upload`. 401 calls `setUnauthorizedHandler()` → logout.

## 3. Confirmations

- Shared `admin/components/ui/confirmModal.tsx` (`ConfirmModal({message,onConfirm,onCancel})`) for deletes in products, gallery, testimonials, quotes, subscribers and admin users. Pages hold a `deleting` state; Cancel clears it.
- Deliberate inline exceptions: `categorySelect.tsx` (inside another modal, shows affected product/gallery counts) and `adminLayout.tsx` (Sign Out overlay). Busy buttons are disabled while requests run.

## 4. Authentication, authorization and restricted actions

- Passwords: `bcryptjs` hash in a pre-save hook, `select: false`; responses use a `safeUser` whitelist — never send the hash.
- Login `POST /admin/admin-login` is public; it sets two **httpOnly cookies** (never tokens in the body or `localStorage`/`sessionStorage`): `cd_access` (JWT signed with `ACCESS_TOKEN_SECRET`/`ACCESS_TOKEN_EXPIRE`, payload `{id,email,role,tv}`, path `/`) and `cd_refresh` (JWT signed with `REFRESH_TOKEN_SECRET`/`REFRESH_TOKEN_EXPIRE`, payload `{id,tv}`, path `/admin/refresh`). Frontend requests use `credentials: "include"`; JS cannot read either cookie.
- `POST /admin/refresh` is public and rotates `cd_refresh` into a new access+refresh pair (401 clears both). `POST /admin/logout` clears both cookies. `tv` is `tokenVersion`; a password reset bumps it, revoking every outstanding token.
- `authMiddleware` reads the access cookie (Bearer still accepted for tooling), verifies it, checks `tokenVersion`, and loads the admin (`req.admin`); `requireAdmin` (403) is mounted only on `/admin/users`. Other `/admin/*` CRUD is available to `admin` and `staff`; the frontend additionally gates user management behind `isAdminUser`.
- Self-delete is blocked (`Cannot delete your own account`). There is **no** last-admin guard — add one if the next project needs it.
- First admin: `POST /admin/register` requires `ADMIN_REGISTER_SECRET` compared with `timingSafeEqual`; role comes from the schema default, never the body. Later accounts via `POST /admin/users`.
- Reset links use single-use JWTs bound to a password fingerprint; subscriber confirm/unsubscribe tokens are purpose-bound JWTs; all email-link actions are `POST` (GET links get auto-followed by scanners).
- Rate limits (in-memory sliding window, `X-Forwarded-For` first): quotes 10/IP/hour, subscribe 5/IP/hour, forgot-password 5/IP/hour, artwork 25/day global budget that degrades instead of 429; 429 includes `Retry-After`.

## 5. Secrets and environment configuration

- All sensitive values live in `BackEnd/.env` only; it is gitignored, never committed, and never in source. Frontend never receives secrets.
- Backend variable **names** (supply on the host): `PORT`, `MONGO_DB_URI`, `ACCESS_TOKEN_SECRET`, `ACCESS_TOKEN_EXPIRE`, `RESET_TOKEN_SECRET`, `SUBSCRIBER_TOKEN_SECRET`, `ADMIN_REGISTER_SECRET`, `REFRESH_TOKEN_SECRET`, `REFRESH_TOKEN_EXPIRE`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `RESEND_API_KEY`, `RESEND_FROM`, `RESEND_SEGMENT_ID` (Resend Broadcast segment of active subscribers), `MAIL_FROM` (fallback), `OWNER_EMAIL`, `SITE_URL`. Cookie auth also reads optional `CLIENT_ORIGIN` (CORS allow-list, comma-separated), `COOKIE_SAMESITE` (default `lax`; use `none` for cross-domain prod), `COOKIE_SECURE` (default: on when `NODE_ENV=production`), `COOKIE_DOMAIN`.
- Frontend build-time variable: `VITE_API_BASE` (defaults to empty = same origin, served by the Vite dev proxy; set it only when the API is on a different origin); both API wrappers call `${VITE_API_BASE}/api/*` and `/admin/*`.
- `dotenv.config()` in `index.js` and `db.js`; `MONGO_DB_URI` has no fallback and throws if missing; DB connection is awaited before `listen`. `SITE_URL` defaults to `http://localhost:5173` for email links. Email is optional (`isMailConfigured()` checks `RESEND_API_KEY`), mail failures are logged, not surfaced.
- Ignore files: root `.gitignore` (`.DS_Store`, `node_modules`, `.env`, `.env.*`, `dist/`), frontend `.gitignore`, backend `.gitIgnore` (capital I — rename to `.gitignore` for case-sensitive hosts).

## 6. Images and storage management

- Static site images: WebP in `src/imports/` (hashed/optimized by Vite into `dist/assets`); PNG icons in `public/`. Dynamic content images are URLs in MongoDB.
- Uploads: `multer.memoryStorage()`, max 5 MB, one file; allowed `image/jpeg|png|webp|avif|gif` (SVG excluded). Admin field `image` (type-filtered), quote artwork field `artwork` (unfiltered so a PDF enquiry is kept).
- Cloudinary folders: `crystal-digital/{products,gallery,testimonials,quote-artwork,misc}`; upload via base64 data URI with `secure_url`, sanitized `public_id`, retries on transient failures; DB stores `imgUrl`/`imgPublicId` (quotes: `attachmentUrl`/`attachmentPublicId`); `utils/crud.js` destroys old assets on update/delete.
- Frontend `cdn(url, width?)` injects `f_auto,q_auto[,w_N,c_limit]` into the Cloudinary `/upload/` path (idempotent, non-Cloudinary URLs untouched). Cards use 800px, detail 1000px, gallery grid 600px/lightbox 1200px; `loading="lazy"`, `decoding="async"`, hero uses `fetchPriority="high"`. `ImageWithFallback` shows a gray placeholder on error. Quote artwork keeps original resolution.

## 7. Packages (what each is for)

- Frontend dependencies: `react`, `react-dom` (UI), `react-router-dom` (routing), `lucide-react` (icons).
- Frontend dev: `vite` + `@vitejs/plugin-react` (dev/build), `typescript`, `tailwindcss` + `@tailwindcss/vite` (Tailwind v4 via plugin), `@types/react-dom`. No `tsc` script — run `npx tsc --noEmit` manually. `postcss.config.mjs` is an empty placeholder; `pnpm-workspace.yaml` is stale (npm is used).
- Backend dependencies: `express` (server/routes), `mongoose` (MongoDB), `dotenv` (env), `cors` (currently wide open), `jsonwebtoken` (JWT), `bcryptjs` (password hashing), `multer` (multipart uploads), `cloudinary` (image storage), `resend` (transactional email over HTTPS; Render blocks SMTP). The manual newsletter goes out via Resend Broadcasts (`broadcasts.create`, `RESEND_SEGMENT_ID`).
- Backend dev: `nodemon`. Scripts: frontend `dev`/`build`, backend `dev`/`start`. `AGENTS.md`, `e2e.mjs` and `state.mjs` were removed before deploy.

## 8. Website standards

- SEO: static tags in `index.html`; `applyPageMeta()` in `client/utils/seo.ts` sets title, description, robots, canonical, OG and Twitter tags per route; `noindex` on admin, reset and email-action pages. `robots.txt` blocks `/admin` and confirmation routes; `sitemap.xml` and `llms.txt` are served from `public/`.
- `index.html` has CSP, viewport, canonical, theme color, fonts. **Before deploy, update CSP `connect-src` to the real API origin** (it currently includes localhost).
- Tailwind v4 tokens in `styles/theme.css`; responsive breakpoints (`sm`, `lg`, `xl`), mobile navbar menu, off-canvas admin sidebar, card layouts for tables.
- Accessibility/UX: `aria-label` on icon buttons, `aria-pressed`, `aria-live` for newsletter result, honeypot fields, double-submit guards, field-level errors, loading/empty/error states, disable-while-busy buttons.
- Email (Resend, HTTPS): only three transactional messages are sent in-app — admin **password reset**, a **confirmation receipt** to whoever submits a quote/contact form (no owner copy), and the newsletter **double opt-in confirmation**. Owner alerts, per-quote status emails, and the per-product blast were removed to fit the free tier (100/day). HTML escaped, settings-driven footer, test addresses suppressed.
- Newsletter (manual, Resend Broadcasts — **just added, untested**): creating a product (`admin/products/controller.js`) or a gallery piece (`admin/gallery/controller.js`) snapshots it into the `NewsletterQueueModel` collection via `src/admin/newsletter/queue.js` (fire-and-forget; a queue failure never fails the save). The admin Subscribers page has a **Send Newsletter** button (disabled with no active subscribers) → confirm modal → `POST /admin/newsletter/send` (`requireAdmin`). The handler loads the queue oldest-first, returns `{sent:false,reason:"empty"}` when nothing is queued, otherwise calls `notifySubscribersOfNewsletter(items)` → `sendBroadcast()` in `mailer.js` (`resend.broadcasts.create({segmentId, from, subject, html, previewText, send:true})`), and only on success deletes the rows it just sent (rows created mid-send survive). Uses `RESEND_SEGMENT_ID`; Resend owns the audience and unsubscribe link, so no per-recipient loop. Broadcasts need a verified sending domain — `onboarding@resend.dev` is test-only.

## 9. Deployment checklist

- Frontend: set `VITE_API_BASE`, run `npm run build`, serve `dist/` with SPA fallback to `index.html`.
- Backend: `npm start`, supply env names from §5, MongoDB reachable, real `SITE_URL` for links. Newsletter additionally needs `RESEND_SEGMENT_ID` and a **verified Resend domain** (broadcasts will fail on the `onboarding@resend.dev` test sender).
- Known gaps to consider improving in the next project: CORS is unrestricted, no security headers, rate limits are single-process only, backend `.gitIgnore` casing, no last-admin guard, no README (this file is the handoff).

## Response envelope (API contract)

Success `{status:true,data:...}`; delete `{status:true,message:"Deleted"}` (no `data`); validation `{status:false,message:"Please fix the highlighted fields.",errors:{field:message}}`; failure `{status:false,message:...}`. Login is the exception: `{status,message,token,user}`. Both frontend wrappers check `payload.status` and return `payload.data`.
