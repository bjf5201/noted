import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { Client, Pool } from 'pg';
import path from 'node:path';
import { drizzleSchema } from 'noted/database/schema.js';
import { fakePassword, fakeUsers } from '../../scripts/seed-data.js';
import { scryptHash } from 'noted/plugins/password.plugin.js';
import { roles, users, usersRoles } from 'noted/database/entities.js';

async function main() {
  const config = getDatabaseConfig();

  await recreateTestDatabase(config);
  await migrateAndSeed(config);
}

function getDatabaseConfig() {
  if (process.env.NODE_ENV !== 'test') {
    throw new Error(
      'Test database setup requires the environment variable `NODE_ENV=test`.'
    );
  }

  if (process.env.CAN_RESET_TEST_DATABASE !== '1') {
    throw new Error(
      'Set `CAN_RESET_TEST_DATABASE=1` to allow resetting the test database.'
    );
  }

  const host = requiredEnv('POSTGRES_HOST');
  const port = Number(requiredEnv('POSTGRES_PORT'));
  const user = requiredEnv('POSTGRES_USER');
  const password = requiredEnv('POSTGRES_PASSWORD');
  const database = requiredEnv('POSTGRES_DATABASE');
  const adminUser = requiredEnv('POSTGRES_ADMIN_USER');
  const adminPassword = requiredEnv('POSTGRES_ADMIN_PASSWORD');

  if (!Number.isInteger(port) || port <= 0) {
    throw new Error('POSTGRES_PORT environment variable must be an integer.');
  }

  if (!/^noted_test$/i.test(database) || user !== database) {
    throw new Error(
      'The test database and role must have the same name and that name must have a name of "noted_test".'
    );
  }

  if (user === adminUser) {
    throw new Error('Use a separate, non-admin role for test connections.');
  }

  return {
    host,
    port,
    user,
    password,
    database,
    adminUser,
    adminPassword
  };
}

function requiredEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing required environment variable: ${name}`);
  return value;
}

async function recreateTestDatabase(
  config: ReturnType<typeof getDatabaseConfig>
) {
  const admin = new Client({
    host: config.host,
    port: config.port,
    user: config.adminUser,
    password: config.adminPassword,
    database: 'postgres'
  });

  await admin.connect();

  try {
    const roleResult = await admin.query(
      'SELECT 1 FROM pg_roles WHERE rolname = $1',
      [config.user]
    );

    const roleDdl = roleResult.rowCount
      ? 'ALTER ROLE %I WITH LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS PASSWORD %L'
      : 'CREATE ROLE %I WITH LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS PASSWORD %L';

    const roleStatement = await admin.query<{ ddl: string }>(
      'SELECT format($1, $2, $3) AS ddl',
      [roleDdl, config.user, config.password]
    );

    await admin.query(roleStatement.rows[0].ddl);

    const dropStatement = await admin.query<{ ddl: string }>(
      'SELECT format($1, $2) AS ddl',
      ['DROP DATABASE IF EXISTS %I WITH (FORCE)', config.database]
    );

    await admin.query(dropStatement.rows[0].ddl);

    const createStatement = await admin.query<{ ddl: string }>(
      'SELECT format($1, $2, $3) AS ddl',
      ['CREATE DATABASE %I OWNER %I', config.database, config.user]
    );

    await admin.query(createStatement.rows[0].ddl);
  } catch (error) {
    if (error instanceof Error) {
      console.error(error.message);
    }

    console.error(
      `An unexpected error occurred while trying to recreate database "${config.database}": ${error}`
    );
  } finally {
    await admin.end();
  }
}

async function migrateAndSeed(config: ReturnType<typeof getDatabaseConfig>) {
  const client = new Pool({
    host: config.host,
    port: config.port,
    user: config.user,
    password: config.password,
    database: config.database
  });

  try {
    const db = drizzle({ client, schema: drizzleSchema });
    const migrationsFolder = path.join(
      import.meta.dirname,
      '../../src/database/migrations'
    );

    await migrate(db, { migrationsFolder });
    console.log(`Migrations applied to "${config.database}".`);

    const passwordHash = await scryptHash(fakePassword);

    await db.transaction(async (tx) => {
      const roleIds: number[] = [];

      for (const fakeUser of Object.values(fakeUsers)) {
        const [createdUser] = await tx
          .insert(users)
          .values({
            username: fakeUser.username,
            email: fakeUser.email,
            passwordHash
          })
          .returning({ id: users.id });

        const [createdRole] = await tx
          .insert(roles)
          .values({ name: fakeUser.username })
          .returning({ id: roles.id });

        roleIds.push(createdRole.id);

        for (const roleId of roleIds) {
          await tx.insert(usersRoles).values({
            userId: createdUser.id,
            roleId
          });
        }
      }
    });

    console.log(`Seeded "${config.database}".`);
  } finally {
    await client.end();
  }
}

main().catch((error: unknown) => {
  if (error instanceof Error) {
    console.error(error.message);
  }
  console.error('Failed to prepare test database:', error);
  process.exitCode = 1;
});
