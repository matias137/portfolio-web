import {
  pgTable,
  serial,
  text,
  integer,
  boolean,
  timestamp,
  jsonb,
  index,
} from 'drizzle-orm/pg-core';

/**
 * Arquitectura /db-render-arch + /db-perf-review (0 vistas SQL):
 * - G1/G2 (Hot RAM C1): `projects` -> catálogo liviano (< 3 KB Gzip, ETag/304)
 * - G3 (On-Demand C2):  `project_case_details` -> drill-downs y fixtures mockup cargados solo al abrir un caso
 * - G4 (Cold Writes):   `contact_messages` y `portfolio_events` -> separadas para no inflar la caché C1
 */

export const projects = pgTable('projects', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  kicker: text('kicker').notNull(),
  title: text('title').notNull(),
  subtitle: text('subtitle').notNull(),
  tier: text('tier').notNull().default('core'), // 'core' | 'complementary'
  summary: text('summary').notNull(),
  miniFlow: jsonb('mini_flow').$type<string[]>().notNull(),
  stackTags: jsonb('stack_tags').$type<string[]>().notNull(),
  lensTags: jsonb('lens_tags').$type<string[]>().notNull(),
  sortOrder: integer('sort_order').notNull().default(0),
  published: boolean('published').notNull().default(true),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

export interface DesignHighlight {
  title: string;
  rationale: string;
  sourceNote: string;
}

export const projectCaseDetails = pgTable(
  'project_case_details',
  {
    id: serial('id').primaryKey(),
    projectSlug: text('project_slug')
      .notNull()
      .unique()
      .references(() => projects.slug, { onDelete: 'cascade' }),
    userContext: text('user_context').notNull(),
    designDecisions: jsonb('design_decisions').$type<string[]>().notNull(),
    evolutionNotes: text('evolution_notes').notNull(),
    uiHighlights: jsonb('ui_highlights').$type<DesignHighlight[]>().notNull(),
    mockupFixture: jsonb('mockup_fixture').$type<Record<string, unknown>>().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  }
);

export const contactMessages = pgTable('contact_messages', {
  id: serial('id').primaryKey(),
  senderName: text('sender_name').notNull(),
  senderEmail: text('sender_email').notNull(),
  roleContext: text('role_context'),
  message: text('message').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export const portfolioEvents = pgTable(
  'portfolio_events',
  {
    id: serial('id').primaryKey(),
    eventType: text('event_type').notNull(), // 'lens_view' | 'case_open'
    targetSlug: text('target_slug').notNull(),
    lens: text('lens'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index('idx_portfolio_events_created_at').on(table.createdAt)]
);

export type ProjectRow = typeof projects.$inferSelect;
export type ProjectCaseDetailRow = typeof projectCaseDetails.$inferSelect;
export type NewContactMessage = typeof contactMessages.$inferInsert;
