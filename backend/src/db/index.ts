import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema.js';

const connectionString = process.env.DATABASE_URL?.trim();

export const sqlClient = connectionString
  ? postgres(connectionString, {
      prepare: false, // Compatible con Supabase Supavisor Transaction Pooler (6543)
      max: 5,
      idle_timeout: 20,
      connect_timeout: 15,
    })
  : null;

export const db = sqlClient ? drizzle(sqlClient, { schema }) : null;

export async function pingDatabase(): Promise<{ ok: boolean; latencyMs: number; mode: string }> {
  if (!sqlClient) {
    return { ok: true, latencyMs: 0, mode: 'memory-seed' };
  }
  const start = Date.now();
  try {
    await sqlClient`SELECT 1`;
  } catch {
    // Reintento único breve ante reconexión fría de Supavisor
    await new Promise((resolve) => setTimeout(resolve, 600));
    await sqlClient`SELECT 1`;
  }
  return { ok: true, latencyMs: Date.now() - start, mode: 'postgres' };
}
