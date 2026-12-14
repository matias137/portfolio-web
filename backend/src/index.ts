import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { z } from 'zod';
import { db, pingDatabase } from './db/index.js';
import { contactMessages, portfolioEvents } from './db/schema.js';
import {
  buildEtag,
  getPortfolioCache,
  getProjectDetailOnDemand,
  hydratePortfolioCache,
} from './cache/hotCache.js';

const app = express();
const PORT = Number(process.env.PORT || 4000);
const CORS_ORIGIN = process.env.CORS_ORIGIN || '*';

app.use(
  cors({
    origin: CORS_ORIGIN === '*' ? true : CORS_ORIGIN.split(',').map((o) => o.trim()),
  })
);
app.use(express.json({ limit: '32kb' }));

/**
 * Monitor 1 de UptimeRobot (cada 5 min):
 * Responde directo desde RAM sin tocar PostgreSQL para mantener despierto Render Free.
 */
app.get('/health', (_req, res) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  res.status(200).json({
    status: 'ok',
    service: 'portfolio-api',
    timestamp: new Date().toISOString(),
    uptimeSec: Math.round(process.uptime()),
  });
});

/**
 * Monitor 2 de UptimeRobot (cada 24 h):
 * Ping liviano SELECT 1 para evitar pausa por inactividad en Supabase Free.
 */
app.get('/health/db', async (_req, res) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  try {
    const result = await pingDatabase();
    res.status(200).json({ status: 'ok', ...result });
  } catch (error) {
    res.status(503).json({
      status: 'error',
      message: (error as Error).message,
    });
  }
});

/**
 * Capa C1 (Hot RAM Backend) + ETag / 304 Not Modified:
 * Catálogo liviano (< 3 KB) de los proyectos para la portada.
 */
app.get('/api/portfolio', async (req, res) => {
  const cache = await getPortfolioCache();
  const lens = typeof req.query.perfil === 'string' ? req.query.perfil.trim().toLowerCase() : '';
  const etag = lens ? `${cache.etag.slice(0, -1)}-${lens}"` : cache.etag;

  if (req.headers['if-none-match'] === etag) {
    res.status(304).end();
    return;
  }

  let items = [...cache.projects];
  if (lens) {
    items.sort((a, b) => {
      const aMatch = a.lensTags.includes(lens) ? 1 : 0;
      const bMatch = b.lensTags.includes(lens) ? 1 : 0;
      return bMatch - aMatch || a.sortOrder - b.sortOrder;
    });
  }

  res.setHeader('ETag', etag);
  res.setHeader('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
  res.json({
    owner: 'Matías Rodríguez',
    email: 'matiasrzaa@gmail.com',
    lens: lens || null,
    source: cache.source,
    hydratedAt: cache.hydratedAt,
    projects: items,
  });
});

/**
 * Capa C2 (On-Demand DB por índice UNIQUE `project_slug`):
 * Carga fixtures mockup y decisiones profundas SOLO al abrir un caso.
 */
app.get('/api/projects/:slug/details', async (req, res) => {
  const result = await getProjectDetailOnDemand(req.params.slug);
  if (!result) {
    res.status(404).json({ error: 'Proyecto no encontrado' });
    return;
  }

  const etag = buildEtag(`case-${result.detail.slug}`, result.detail);
  if (req.headers['if-none-match'] === etag) {
    res.status(304).end();
    return;
  }

  res.setHeader('ETag', etag);
  res.setHeader('Cache-Control', 'public, max-age=300, stale-while-revalidate=600');
  res.json({
    source: result.source,
    ...result.detail,
  });
});

const contactSchema = z.object({
  senderName: z.string().trim().min(2).max(100),
  senderEmail: z.string().trim().email().max(150),
  roleContext: z.string().trim().max(120).optional(),
  message: z.string().trim().min(10).max(2000),
});

app.post('/api/contact', async (req, res) => {
  const parsed = contactSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Datos inválidos', details: parsed.error.flatten() });
    return;
  }

  if (db) {
    try {
      await db.insert(contactMessages).values(parsed.data);
      res.status(201).json({ ok: true, persisted: true });
      return;
    } catch (error) {
      res.status(500).json({ error: 'Error al guardar mensaje', details: (error as Error).message });
      return;
    }
  }

  res.status(202).json({ ok: true, persisted: false, note: 'Modo local sin DATABASE_URL' });
});

const eventSchema = z.object({
  eventType: z.enum(['lens_view', 'case_open']),
  targetSlug: z.string().trim().min(1).max(64),
  lens: z.string().trim().max(64).optional(),
});

app.post('/api/events', async (req, res) => {
  const parsed = eventSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Evento inválido' });
    return;
  }

  if (db) {
    try {
      await db.insert(portfolioEvents).values(parsed.data);
      res.status(201).json({ ok: true, persisted: true });
      return;
    } catch {
      res.status(202).json({ ok: true, persisted: false });
      return;
    }
  }

  res.status(202).json({ ok: true, persisted: false });
});

hydratePortfolioCache()
  .then((entry) => {
    app.listen(PORT, () => {
      console.log(
        `[portfolio-api] Ready on http://localhost:${PORT} (cache=${entry.source}, projects=${entry.projects.length})`
      );
    });
  })
  .catch((err) => {
    console.error('[portfolio-api] Failed to start:', err);
    process.exit(1);
  });
