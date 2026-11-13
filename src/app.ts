import { join } from 'node:path';
import {
  FastifyInstance,
  FastifyPluginOptions,
  FastifyServerOptions
} from 'fastify';
import fastifyAutoload, { type AutoloadPluginOptions } from '@fastify/autoload';
import { errorHandler } from './shared/utils/error-handler.js';

export interface AppOptions
  extends FastifyServerOptions, Partial<AutoloadPluginOptions> {
  skipOverride: boolean;
  // Add custom options for app below here
}

function getLoggerOpts() {
  // Only if running in interactive terminal
  if (process.stdout.isTTY) {
    return {
      level: 'info',
      transport: {
        target: 'pino-pretty',
        options: {
          translateTime: 'HH:MM:ss Z',
          ignore: 'pid,hostname'
        }
      }
    };
  }

  return { level: process.env.LOG_LEVEL ?? 'silent' };
}

export const options: AppOptions = {
  skipOverride: true,
  logger: getLoggerOpts(),
  connectionTimeout: 120_000,
  requestTimeout: 60_000,
  keepAliveTimeout: 10_000,
  ajv: {
    customOptions: {
      coerceTypes: 'array' as const,
      removeAdditional: 'all' as const
    }
  }
};

export async function webApp(
  fastify: FastifyInstance,
  opts: FastifyPluginOptions
) {
  delete opts.skipOverride;
  // Register external plugins first, since they need to be available to application-specific plugins (modules)
  await fastify.register(fastifyAutoload, {
    dir: join(import.meta.dirname, 'plugins'),
    options: opts
  });

  // Loads routes (defined as plugins in respective 'modules')
  await fastify.register(fastifyAutoload, {
    dir: join(import.meta.dirname, 'modules'),
    options: {
      ...opts,
      prefix: '/api/v1'
    },
    autoHooks: true,
    cascadeHooks: true,
    encapsulate: true,
    maxDepth: 2,
    indexPattern: /.*plugin\.(ts|js)$/,
    ignorePattern: /.*\.(schema|schemas|service|routes|model)\.(ts|js)$/
  });

  fastify.setErrorHandler(errorHandler);
}
