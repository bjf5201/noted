import fp from 'fastify-plugin';
import { FastifyInstance, FastifyPluginAsync } from 'fastify';
import { drizzle } from 'drizzle-orm/node-postgres';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import { type DrizzleSchema, drizzleSchema } from 'noted/database/schema.js';

declare module 'fastify' {
  export interface FastifyInstance {
    db: NodePgDatabase<DrizzleSchema>;
  }
}

function validateDatabaseEnv(fastify: FastifyInstance, env: string) {
  if (fastify.config.NODE_ENV === env) {
    if (env === 'test') {
      if (fastify.config.POSTGRES_DATABASE !== 'noted_test') {
        throw new Error('Tests must use the noted_test database.');
      }

      if (fastify.config.POSTGRES_USER !== 'noted_test') {
        throw new Error('Tests must use the dedicated test database user.');
      }
    }
    if (fastify.config.POSTGRES_DATABASE !== `noted-${env}`) {
      throw new Error(
        `Ensure the database uses the appropriate database name of noted_${env}`
      );
    }
  }
}

const drizzlePlugin: FastifyPluginAsync = async (fastify) => {
  const client = new Pool({
    host: fastify.config.POSTGRES_HOST,
    port: Number(fastify.config.POSTGRES_PORT),
    user: fastify.config.POSTGRES_USER,
    password: fastify.config.POSTGRES_PASSWORD,
    database: fastify.config.POSTGRES_DATABASE
  });

  validateDatabaseEnv(fastify, fastify.config.NODE_ENV);

  const db = drizzle({ client, schema: drizzleSchema });
  fastify.decorate('db', db);

  fastify.addHook('onClose', async () => {
    await client.end();
  });
};

export default fp(drizzlePlugin, {
  name: 'drizzle',
  dependencies: ['env']
});
