# Priyadarshan — Portfolio

Modern, GSAP-animated developer portfolio with an interactive 3D "Projects Universe".

**Stack:** React 19 · Vite 8 · Tailwind CSS 4 · GSAP (ScrollTrigger, SplitText, Flip) · Lenis · three.js / React Three Fiber · Howler

## Scripts
```bash
npm install
npm run dev       # local dev server
npm run build     # production build in dist/
npm run preview   # serve the production build
npm run lint
```

## Structure
- `src/sections` — Hero, About, Skills, Projects, Contact
- `src/components` — layout (navbar, cursor, preloader…), UI primitives, project modal
- `src/universe` — 3D scene (procedural planets, core, asteroid belt, meteors, camera rig). Lazy-loaded on `/universe`.
- `src/data` — profile + projects (single source of truth)
- `src/lib` — GSAP setup, smooth scroll, asset URLs

## Config
Copy `.env.example` to `.env` and set `VITE_SUPABASE_URL` (public storage bucket holding project screenshots and profile photo).
The site is an SPA: host with a rewrite to `index.html` (`vercel.json` / `nginx.conf` included).
