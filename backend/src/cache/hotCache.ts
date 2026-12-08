import crypto from 'node:crypto';
import { asc, eq } from 'drizzle-orm';
import { db } from '../db/index.js';
import { projects, projectCaseDetails } from '../db/schema.js';
import {
  DEFAULT_PROJECTS,
  DEFAULT_PROJECT_DETAILS,
  type ProjectSummaryDTO,
  type ProjectDetailDTO,
} from '../data/defaultPortfolio.js';

interface CacheEntry {
  projects: ProjectSummaryDTO[];
  etag: string;
  hydratedAt: string;
  source: 'postgres' | 'memory-seed';
}

let hotCache: CacheEntry | null = null;
let refreshingPromise: Promise<CacheEntry> | null = null;

export function buildEtag(prefix: string, payload: unknown): string {
  const hash = crypto
    .createHash('sha1')
    .update(JSON.stringify(payload))
    .digest('hex')
    .slice(0, 16);
  return `"${prefix}-${hash}"`;
}

/**
 * Capa C1 (Hot RAM Backend) con Single-Flight Lock y Column Pruning:
 * Hidrata SOLO el catálogo liviano (`projects`, < 3 KB Gzip) sin cargar fixtures pesados ni tablas frías.
 */
export async function hydratePortfolioCache(): Promise<CacheEntry> {
  if (refreshingPromise) return refreshingPromise;

  refreshingPromise = (async () => {
    try {
      if (db) {
        try {
          const rows = await db
            .select({
              slug: projects.slug,
              kicker: projects.kicker,
              title: projects.title,
              subtitle: projects.subtitle,
              tier: projects.tier,
              summary: projects.summary,
              miniFlow: projects.miniFlow,
              stackTags: projects.stackTags,
              lensTags: projects.lensTags,
              sortOrder: projects.sortOrder,
            })
            .from(projects)
            .where(eq(projects.published, true))
            .orderBy(asc(projects.sortOrder));

          if (rows.length > 0) {
            const mapped: ProjectSummaryDTO[] = rows.map((row) => ({
              slug: row.slug,
              kicker: row.kicker,
              title: row.title,
              subtitle: row.subtitle,
              tier: row.tier === 'complementary' ? 'complementary' : 'core',
              summary: row.summary,
              miniFlow: row.miniFlow,
              stackTags: row.stackTags,
              lensTags: row.lensTags,
              sortOrder: row.sortOrder,
            }));

            hotCache = {
              projects: mapped,
              etag: buildEtag('pf', mapped),
              hydratedAt: new Date().toISOString(),
              source: 'postgres',
            };
            return hotCache;
          }
        } catch (error) {
          console.warn('[HotCache] DB fallback to seed data:', (error as Error).message);
        }
      }

      hotCache = {
        projects: DEFAULT_PROJECTS,
        etag: buildEtag('pf', DEFAULT_PROJECTS),
        hydratedAt: new Date().toISOString(),
        source: 'memory-seed',
      };
      return hotCache;
    } finally {
      refreshingPromise = null;
    }
  })();

  return refreshingPromise;
}

export async function getPortfolioCache(): Promise<CacheEntry> {
  if (!hotCache) {
    return hydratePortfolioCache();
  }
  return hotCache;
}

/**
 * Capa C2 (Consulta On-Demand por índice UNIQUE en `project_slug` con Column Pruning):
 * Evita hinchar el bundle estático y la RAM C1; se consulta solo al abrir un caso.
 */
export async function getProjectDetailOnDemand(
  slug: string
): Promise<{ detail: ProjectDetailDTO; source: 'postgres' | 'memory-seed' } | null> {
  const normalized = slug.trim().toLowerCase();

  if (db) {
    try {
      const rows = await db
        .select({
          projectSlug: projectCaseDetails.projectSlug,
          userContext: projectCaseDetails.userContext,
          designDecisions: projectCaseDetails.designDecisions,
          evolutionNotes: projectCaseDetails.evolutionNotes,
          uiHighlights: projectCaseDetails.uiHighlights,
          mockupFixture: projectCaseDetails.mockupFixture,
        })
        .from(projectCaseDetails)
        .where(eq(projectCaseDetails.projectSlug, normalized))
        .limit(1);

      if (rows.length > 0) {
        const row = rows[0];
        return {
          source: 'postgres',
          detail: {
            slug: row.projectSlug,
            userContext: row.userContext,
            designDecisions: row.designDecisions,
            evolutionNotes: row.evolutionNotes,
            uiHighlights: row.uiHighlights,
            mockupFixture: row.mockupFixture,
          },
        };
      }
    } catch (error) {
      console.warn('[OnDemand C2] DB fallback:', (error as Error).message);
    }
  }

  const fallback = DEFAULT_PROJECT_DETAILS[normalized];
  if (!fallback) return null;
  return { detail: fallback, source: 'memory-seed' };
}
