import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Client, Pool } from 'pg';
import path from 'node:path';
import { relations } from 'noted/database/relations.js';

async function main() {
  const config = getDatbaseConfig();

  await ensureDatabaseExists(config);
  await runMigrations(config);
}

main().catch((error: unknown) => {
  console.error('Failed to prepare test database:', error);
  process.exitCode = 1;
});

function getDatbaseConfig() {
  const { POSTGRES_HOST, POSTGRES_PORT, POSTGRES_USER, POSTGRES_PASSWORD } =
    process.env;
  const database = process.env.POSTGRES_DATABASE;

  if (!POSTGRES_HOST || !POSTGRES_USER || !POSTGRES_PASSWORD || !database) {
    throw new Error(
      'Missing required PostgreSQL environment variables for configuration.'
    );
  }

  if (!/_test$/i.test(database)) {
    throw new Error(
      `Refusing to prepare database "${database}": its name must end in "_test".`
    );
  }

  const port = Number(POSTGRES_PORT);

  if (!Number.isInteger(port) || port <= 0) {
    throw new Error('POSTGRES_PORT must be a positive integer.');
  }

  return {
    host: POSTGRES_HOST,
    port,
    user: POSTGRES_USER,
    password: POSTGRES_PASSWORD,
    database
  };
}

async function ensureDatabaseExists(
  config: ReturnType<typeof getDatbaseConfig>
) {
  const client = new Client({
    ...config,
    database: 'postgres'
  });

  try {
    await client.connect();

    const result = await client.query(
      'SELECT 1 FROM pg_database WHERE datname = $1',
      [config.database]
    );

    if (result.rowCount === 0) {
      await createDatabase(client, config.database);
    } else {
      console.log(`Test database "${config.database}" already exists.`);
    }
  } catch (error) {
    if (error instanceof Error) {
      console.error(error.message);
    } else {
      console.error(
        `An unexpected error occurred during the creation of the "${config.database}" database: ${error}`
      );
    }
    process.exitCode = 1;
  } finally {
    await client.end();
  }
}

async function runMigrations(config: ReturnType<typeof getDatbaseConfig>) {
  const client = new Pool(config);

  try {
    const db = drizzle({ client, relations });
    const migrationsFolder = path.join(
      import.meta.dirname,
      '../../src/database/migrations'
    );

    await migrate(db, { migrationsFolder });
    console.log(`Migrations are up to date for "${config.database}".`);
  } catch (error) {
    if (error instanceof Error) {
      console.error(error.message);
    } else {
      console.error(
        `An unexpected error occurred during migrations for the "${config.database}" database: ${error}`
      );
    }
  } finally {
    await client.end();
  }
}

async function createDatabase(client: Client, database: string): Promise<void> {
  if (Number(process.env.CAN_CREATE_DATABASE) !== 1) {
    throw new Error(
      "You can't create this database. Set `CAN_CREATE_DATABASE=1` environment variable to allow this operation."
    );
  }
  const escabedDatabaseName = database.replaceAll('"', '""');
  await client.query(`CREATE DATABASE "${escabedDatabaseName}"`);
  console.log(`Created test database "${database}".`);
}
