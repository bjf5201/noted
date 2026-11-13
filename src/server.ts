/**
 * Runs server as standalone executable
 * */

import Fastify from 'fastify';
import fp from 'fastify-plugin';
import closeWithGrace from 'close-with-grace';
import { options, webApp } from 'noted/app.js';

const app = Fastify(options);

async function init() {
  app.register(fp(webApp));

  closeWithGrace(
    { delay: Number(process.env.FASTIFY_CLOSE_GRACE_DELAY ?? 500) },
    async ({ err }) => {
      if (err != null) {
        app.log.error(err);
      }

      await app.close();
    }
  );

  await app.ready();

  try {
    await app.listen({ host: '0.0.0.0', port: 3000 });
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
}

init();
