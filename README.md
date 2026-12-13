# Al Aziz Technologies — PERN enterprise website (Netlify + Neon)

React 18 + Vite (pre-rendered to static HTML) · Express as a Netlify Function · PostgreSQL (Neon) · Cloudinary · TipTap admin.

## Structure
```
shared/content.js          services (6 categories / 20 services), case studies, FAQ, site data
db/schema.sql, db/seed.js  tables + admin/case-study/category seed
netlify/functions/api.mjs  Express API (contact, auth, posts, case studies, Cloudinary signing)
netlify/functions/scheduled-publish.mjs   every 15 min: publishes due posts + triggers build
scripts/prerender.mjs      fetches posts/case studies from Postgres, renders every page to HTML,
                           writes sitemap.xml (with images), robots.txt, rss.xml
src/                       public site (App, pages, seo, ui) · src/admin/Admin.jsx (/admin)
public/_headers, netlify.toml   CSP/HSTS/X-Frame-Options, caching, www→non-www, redirects
docs/KEYWORDS.md           keyword suggestions per service
```
Without `DATABASE_URL` the build still works using bundled content (useful for a first deploy).

## Deployment (all free tier)
1. **Neon** – neon.tech → create project → copy the pooled connection string → `DATABASE_URL`.
2. **Cloudinary** – cloudinary.com → free account → Dashboard: copy Cloud name, API key, API secret.
3. **GitHub** – unzip, `git init && git add . && git commit -m init`, create an empty repo, push.
4. **Netlify** – Add new site → Import from GitHub. Build settings are read from `netlify.toml`.
   Site settings → Environment variables: add everything in `.env.example` (generate `JWT_SECRET` with `openssl rand -hex 32`).
   Build hook: Site settings → Build & deploy → Build hooks → create → set `NETLIFY_BUILD_HOOK`.
5. **Seed the database** (once, locally): copy `.env.example` to `.env`, fill in, then `npm install && npm run seed`.
   This creates tables, your admin account (ADMIN_EMAIL / ADMIN_PASSWORD), categories, the 4 representative case studies and one starter post. Then trigger a Netlify deploy.
6. **Domain** – Domain management → Add `alaziz.co.uk` → set DNS at your registrar as Netlify instructs (ALIAS/A record for apex, CNAME `www`). Enable HTTPS (Let's Encrypt). Set `SITE_URL=https://alaziz.co.uk`.
7. Log in at `https://alaziz.co.uk/admin`.

Local dev: `npm install`, then `npx netlify dev` (runs Vite + functions at :8888).

## Testing checklist
- [ ] `npm run build` succeeds; view-source on /, /services/custom-software-development and a blog post shows full content, one `<h1>`, canonical, OG tags, JSON-LD
- [ ] Contact form: row appears in Google Sheet; honeypot field filled → nothing stored; 6th submission within an hour is rejected
- [ ] Admin login works; 9th wrong password in 15 min is blocked; cookie is HttpOnly + Secure
- [ ] Create draft → publish → Netlify build starts → post live, appears in sitemap.xml and rss.xml
- [ ] Schedule a post 20 minutes ahead → published automatically after the scheduled function runs
- [ ] Image upload → Cloudinary → cover renders as WebP/auto
- [ ] Cookie banner: no analytics request before "Accept"; reject keeps it off
- [ ] Keyboard-only navigation, skip link, reduced-motion setting honoured
- [ ] Lighthouse (mobile) ≥ 95 on Home, a service page, a blog post
- [ ] securityheaders.com grade A; www.alaziz.co.uk redirects to alaziz.co.uk
- [ ] 404 page shows for unknown URLs

## Search Console & Bing checklist
Google: search.google.com/search-console → add Domain property → verify via DNS TXT → submit `https://alaziz.co.uk/sitemap.xml` → URL Inspection on `/` → request indexing → monitor Core Web Vitals and Pages reports.
Bing: bing.com/webmasters → import from Search Console → submit sitemap → enable IndexNow (optional).
Also: Google Business Profile for each office; LinkedIn company page linked from the site.

## Notes & known limits
- Rate limits use in-memory counters per function instance (best effort on serverless). For strict limits add a Postgres/Upstash counter.
- Replace placeholder text: testimonials (marked), legal pages (have them reviewed), stats on the home page (adjust to your real numbers).
- Add a street address for Washington D.C., Kuala Lumpur and Singapore in `shared/content.js` for stronger LocalBusiness data.
