import 'dotenv/config';
import { db, sqlClient } from './index.js';
import { projects, projectCaseDetails } from './schema.js';
import { DEFAULT_PROJECTS, DEFAULT_PROJECT_DETAILS } from '../data/defaultPortfolio.js';

async function seed() {
  if (!db || !sqlClient) {
    throw new Error('DATABASE_URL no definida. Configurá backend/.env antes de ejecutar seed.');
  }

  console.log('[seed] Sincronizando catálogo C1 (projects)...');
  for (const item of DEFAULT_PROJECTS) {
    await db
      .insert(projects)
      .values({
        slug: item.slug,
        kicker: item.kicker,
        title: item.title,
        subtitle: item.subtitle,
        tier: item.tier,
        summary: item.summary,
        miniFlow: item.miniFlow,
        stackTags: item.stackTags,
        lensTags: item.lensTags,
        sortOrder: item.sortOrder,
        published: true,
      })
      .onConflictDoUpdate({
        target: projects.slug,
        set: {
          kicker: item.kicker,
          title: item.title,
          subtitle: item.subtitle,
          tier: item.tier,
          summary: item.summary,
          miniFlow: item.miniFlow,
          stackTags: item.stackTags,
          lensTags: item.lensTags,
          sortOrder: item.sortOrder,
          updatedAt: new Date(),
        },
      });
  }

  console.log('[seed] Sincronizando detalles On-Demand C2 (project_case_details)...');
  for (const detail of Object.values(DEFAULT_PROJECT_DETAILS)) {
    await db
      .insert(projectCaseDetails)
      .values({
        projectSlug: detail.slug,
        userContext: detail.userContext,
        designDecisions: detail.designDecisions,
        evolutionNotes: detail.evolutionNotes,
        uiHighlights: detail.uiHighlights,
        mockupFixture: detail.mockupFixture,
      })
      .onConflictDoUpdate({
        target: projectCaseDetails.projectSlug,
        set: {
          userContext: detail.userContext,
          designDecisions: detail.designDecisions,
          evolutionNotes: detail.evolutionNotes,
          uiHighlights: detail.uiHighlights,
          mockupFixture: detail.mockupFixture,
          updatedAt: new Date(),
        },
      });
  }

  console.log('[seed] Completado con éxito.');
  await sqlClient.end();
}

seed().catch(async (err) => {
  console.error('[seed] Error:', err);
  if (sqlClient) await sqlClient.end();
  process.exit(1);
});
