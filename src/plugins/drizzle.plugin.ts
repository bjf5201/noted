import fp from 'fastify-plugin';
import { FastifyInstance, FastifyPluginAsync } from 'fastify';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import { relations } from 'noted/database/relations.js';

declare module 'fastify' {
  export interface FastifyInstance {
    db: ReturnType<typeof drizzle>;
  }
}

function validateDatabaseEnv(fastify: FastifyInstance, env: string) {
  if (fastify.config.NODE_ENV === env) {
    if (fastify.config.POSTGRES_DATABASE !== `noted_${env}`) {
      throw new Error('Tests must use the noted_test database.');
    }

    if (fastify.config.POSTGRES_USER !== `noted_${env}`) {
      throw new Error('Tests must use the dedicated test database user.');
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

  const db = drizzle({
    client,
    relations
  });
  fastify.decorate('db', db);

  fastify.addHook('onClose', async () => {
    await client.end();
  });
};

export default fp(drizzlePlugin, {
  name: 'drizzle',
  dependencies: ['env']
});
