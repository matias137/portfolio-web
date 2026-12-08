# Portfolio — Matías Rodríguez

Monorepo listo para GitHub + Render (`Static Site` + `Web Service`), PostgreSQL en Supabase con **Drizzle ORM** (0 vistas SQL, caché Hot RAM C1 con `ETag`/`304`), monitoreo **UptimeRobot** (`/health` y `/health/db`) y módulo **Rust** para afinidad de perfiles y puestos frontera.

## Estructura

- `frontend/` — React + Vite + TypeScript + Design System WCAG 2.2 (`#121212` · Blanco Perla `#F2EFE9` · Burdeos/Carmín · `Schibsted Grotesk` + `IBM Plex Sans` + `IBM Plex Mono`).
- `backend/` — Node.js + Express + TypeScript + **Drizzle ORM** + Hot RAM C1 + `/health` y `/health/db`.
- `rust-engine/` — Crate Rust (`cargo test` nativo y preparado para WebAssembly / `wasm-pack`) para ordenamiento y scoring de proyectos por lente de perfil / puestos frontera.

## Desarrollo local

```powershell
# Frontend
cd frontend
npm install
npm run dev

# Backend (en otra terminal)
cd backend
npm install
npm run dev

# Módulo Rust
cd rust-engine
cargo test
```

## Keep-Alive UptimeRobot (Plan Free)

- **Monitor 1 (cada 5 min):** `GET https://<tu-api>.onrender.com/health` *(responde desde RAM, sin tocar DB)*.
- **Monitor 2 (cada 24 h):** `GET https://<tu-api>.onrender.com/health/db` *(ejecuta `SELECT 1` liviano para evitar la pausa de 7 días en Supabase Free)*.
