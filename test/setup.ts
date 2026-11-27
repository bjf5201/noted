import type { TestContext } from 'node:test';
import Fastify, { FastifyInstance } from 'fastify';
import { sql } from 'drizzle-orm';
import fp from 'fastify-plugin';
import { options as appOptions, webApp } from 'noted/app.js';

export function config() {
  return {
    ...appOptions,
    skipOverride: true // Register our application with fastify-plugin
  };
}

// Each test file runs in its own process: the users table is emptied the first
// time buildTest() is called in that process, so every file starts from a clean
// database and the suite is idempotent across runs
// (requires --test-concurrency=1, which is set in the `test` script, so files
//  never share the databse concurrently).
let isDataBaseCleaned = false;

async function cleanDatabaseOnce(app: FastifyInstance) {
  if (isDataBaseCleaned) return;
  await app.db.execute(sql`
    TRUNCATE TABLE notes, users, users_roles
    RESTART IDENTITY CASCADE`);
  isDataBaseCleaned = true;
}

export async function buildTest(
  t?: TestContext,
  extend?: (app: FastifyInstance) => void
) {
  const app = Fastify();

  if (t) t.after(() => app.close());

  try {
    app.register(fp(webApp), config());
    if (extend) extend(app);

    await app.ready();
    await cleanDatabaseOnce(app);

    return app;
  } catch (error) {
    if (!t) await app.close();
    throw error;
  }
}
