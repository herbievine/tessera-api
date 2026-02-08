// schema/auth.ts
import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';
import { Database } from 'bun:sqlite';
import { drizzle } from 'drizzle-orm/bun-sqlite';

export const apiKeys = sqliteTable('api_keys', {
  keyHash: text('key_hash').primaryKey(), // bcrypt hash of 'tessera_sk_xxx'
  userId: text('user_id').notNull().unique(),
  dbPath: text('db_path').notNull(), // '/data/users/alice/health.db'
  permissions: text('permissions', { mode: 'json' }).$type<string[]>(), // ['read', 'write', 'admin']
  createdAt: integer('created_at', { mode: 'timestamp' }).$defaultFn(() => new Date()),
  lastUsedAt: integer('last_used_at', { mode: 'timestamp' }),
});

export type ApiKey = typeof apiKeys.$inferSelect;

// Connection helper for auth
export function getAuthDb() {
  const client = new Database('/data/auth.db');
  return drizzle(client);
}
