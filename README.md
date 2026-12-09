# NIVASA — Luxury 3D Interior Studio (demo)

A cinematic single-page site for **NIVASA**, a *fictional* Bengaluru interior-architecture studio. It has an interactive 3D villa, honest concept-study content, an enquiry form backed by MongoDB Atlas, and a protected admin dashboard.

> **Demonstration brand.** Projects are labelled concept studies. There are no testimonials, client logos, awards, counts or prices. Contact details in `src/data/site.ts` are placeholders. Replace them with verified information before any real use.

## Stack

| Area | Choice |
|---|---|
| Framework | Next.js 15 (App Router), React 19, TypeScript |
| Styling | Tailwind CSS 3, "Architectural Dusk" tokens (`tailwind.config.ts`, `globals.css`) |
| Motion | Framer Motion, plus CSS keyframes for the hero entrance (paints before hydration) |
| 3D | three.js, React Three Fiber 9, Drei 10, procedural textures (no model downloads) |
| Backend | Route Handlers, MongoDB Atlas, Mongoose 9, Zod 4, bcryptjs, jose (JWT) |

## Getting started

```bash
npm install
cp .env.example .env.local      # then fill it in locally; never commit it
npm run db:check                # verifies the Atlas connection (never prints secrets)
npm run admin:setup             # interactive: sets the admin email + bcrypt password hash
npm run dev                     # http://localhost:3000
```

Production: `npm run build && npm start`.

### Environment (`.env.local`, server-only)

| Variable | Purpose |
|---|---|
| `MONGODB_URI` | Atlas `mongodb+srv://` connection string |
| `MONGODB_DB_NAME` | Database name (default `nivasa_db`) |
| `MONGODB_DNS_SERVERS` | *Optional.* Only if you see `querySrv ECONNREFUSED`: DNS servers to use for the Atlas lookup |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD_HASH` / `SESSION_SECRET` | Set by `npm run admin:setup`. The hash is stored base64-encoded because a bcrypt `$` breaks `.env` expansion |
| `NEXT_PUBLIC_SITE_URL` | Public URL used for canonical, Open Graph, sitemap and robots. **Set this in production** |

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` / `build` / `start` | Next.js |
| `npm run lint` | ESLint (next/core-web-vitals) |
| `npm run db:check` | Pings Atlas using `.env.local`; output never contains credentials |
| `npm run admin:setup` | Hidden-input prompt that writes the admin email and bcrypt hash and generates `SESSION_SECRET` |

## Structure

```
src/app/                 page, layout, robots, sitemap, icon, OG images
src/app/api/leads        POST enquiry (validate → rate-limit → store)
src/app/api/health       GET liveness + DB ping
src/app/api/admin/*      login, logout, leads list, lead GET/PATCH
src/app/admin            /admin dashboard, /admin/login
src/middleware.ts        guards /admin/* and /api/admin/*
src/components/sections  Hero, Experience (3D), Features, Projects, About, Proof, Packages, FAQ, Contact
src/components/three     R3F scene: room, furniture, lighting, camera rig, hotspots
src/lib/validation       shared Zod lead schema (client + server)
src/lib/server           env, db, auth, session, rate-limit, request helpers, safe logging (server-only)
src/models/Lead.ts       Mongoose model
src/data/                all copy and content (edit here, not in components)
scripts/                 db:check, admin:setup
```

## API

| Method | Route | Auth | Notes |
|---|---|---|---|
| POST | `/api/leads` | public | JSON only, ≤10 KB, honeypot, Zod, 5/15 min per client + 60/h site-wide → 201 / 422 / 429 / 503 |
| GET | `/api/health` | public | `{ status, database }`; reveals no configuration |
| POST | `/api/admin/login` | public | Same-origin only, 5/15 min per client + 30/15 min site-wide, generic errors |
| POST | `/api/admin/logout` | session | Clears the cookie |
| GET | `/api/admin/leads?page&limit&q&status` | session | Paginated (≤50), regex-escaped search, status counts |
| GET / PATCH | `/api/admin/leads/[id]` | session | PATCH `{ status }` only (strict), same-origin |

Lead statuses: `New`, `Contacted`, `Converted`, `Closed`.

## Security notes

- Secrets are read only in `server-only` modules. A build-time scan found no secret or connection detail in any client file.
- The admin session is an HS256 JWT in an `httpOnly`, `SameSite=Strict` cookie (`Secure` in production) that lasts 8 h. It's verified in middleware **and** in every handler.
- State-changing admin requests require a same-origin `Origin` header.
- Passwords are bcrypt (cost 12) and compared in constant time for the email; login errors are generic.
- Rate limits live in MongoDB with a TTL, so they hold across instances. Client IPs are stored only as hashes.
- **Deployment:** per-client limits trust platform IP headers (`x-vercel-forwarded-for`, `cf-connecting-ip`, `x-real-ip`) and then `X-Forwarded-For`. Run behind a platform or proxy that sets them; the site-wide ceilings cap abuse either way. In Atlas → Network Access, allow your host's egress IPs rather than `0.0.0.0/0` where the platform allows it.
- Server logs never include request bodies, and error messages are scrubbed of connection strings.

## Performance (Lighthouse 12, production build, localhost)

| | Performance | Accessibility | Best Practices | SEO |
|---|---|---|---|---|
| Mobile (3 runs) | 90–91 | 100 | 100 | 100 |
| Desktop | 100 | 100 | 100 | 100 |

Measured while the live 3D hero waited for the first interaction; it now starts on page load, so these scores need re-measuring. On the same machine at the same time, the version before the 3D hero scored 90 on mobile, so the hero costs nothing measurable at load. Mobile scores depend on the machine's CPU: Lighthouse's simulated slow phone multiplies the host's speed.

Key choices:
- **Hero:** the poster render and CSS entrance paint first, so the LCP text shows before hydration. The live 3D scene starts by itself once the page has loaded (at the next idle moment). It renders without shadows, at capped resolution, with smaller textures and at 30 fps, and pauses off screen. Reduced-motion, Save-Data and low-memory visitors keep the still image.
- **3D section:** three.js loads only after the visitor engages and nears the section.
- **Contact form:** the form and Zod load as a separate chunk.
- **Fonts:** self-hosted through `next/font`.
