import 'dotenv/config';
import { randomUUID } from 'node:crypto';
import { PrismaPg } from '@prisma/adapter-pg';
import {
  PrismaClient,
  Action,
  AuthStatus,
  Resource,
} from '@generated/prisma/client';
import * as bcrypt from 'bcrypt';
import { isEmail } from 'class-validator';
import {
  AUTH_SERVICE_EVENT,
  AUTH_SERVICE_EVENT_VERSION,
  createdAccountEvent,
} from '@packages/messaging';
import { Password } from '../src/domain/value-objects/password.vo';
import { Username } from '../src/domain/value-objects/username.vo';

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
});
const prisma = new PrismaClient({ adapter });

function getRequiredEnv(name: string): string {
  const value = process.env[name]?.trim();

  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
}

async function main() {
  const adminEmail = getRequiredEnv('ADMIN_EMAIL');
  const adminUsername = Username.create(getRequiredEnv('ADMIN_USERNAME'));
  const adminPassword = Password.create(getRequiredEnv('ADMIN_PASSWORD'));

  if (!isEmail(adminEmail)) {
    throw new Error('ADMIN_EMAIL must be a valid email address');
  }

  if (adminUsername.isErr()) {
    throw new Error(`Invalid ADMIN_USERNAME: ${adminUsername.error.message}`);
  }

  if (adminPassword.isErr()) {
    throw new Error(`Invalid ADMIN_PASSWORD: ${adminPassword.error.message}`);
  }

  // Tạo permissions theo cách idempotent.
  const permissions = await Promise.all(
    [
      { action: Action.READ, resource: Resource.USER_DATA },
      { action: Action.WRITE, resource: Resource.USER_DATA },
      { action: Action.READ, resource: Resource.ANIME_DATA },
      { action: Action.WRITE, resource: Resource.ANIME_DATA },
      { action: Action.APPROVE, resource: Resource.ANIME_DATA },
      { action: Action.READ, resource: Resource.STREAM_DATA },
    ].map((p) =>
      prisma.permission.upsert({
        where: { action_resource: { action: p.action, resource: p.resource } },
        update: {},
        create: { id: randomUUID(), ...p },
      }),
    ),
  );

  // Tạo role
  const adminRole = await prisma.role.upsert({
    where: { name: 'ADMIN' },
    update: {},
    create: { id: randomUUID(), name: 'ADMIN' },
  });

  const userRole = await prisma.role.upsert({
    where: { name: 'USER' },
    update: {},
    create: { id: randomUUID(), name: 'USER' },
  });

  await Promise.all(
    permissions.map((perm) => {
      if (perm.action === 'READ' && perm.resource !== 'STREAM_DATA') {
        return prisma.rolePermission.upsert({
          where: {
            permissionId_roleId: {
              permissionId: perm.id,
              roleId: userRole.id,
            },
          },
          update: {},
          create: { roleId: userRole.id, permissionId: perm.id },
        });
      }
    }),
  );

  // Gắn tất cả permission vào role admin
  await Promise.all(
    permissions.map((perm) =>
      prisma.rolePermission.upsert({
        where: {
          permissionId_roleId: { permissionId: perm.id, roleId: adminRole.id },
        },
        update: {},
        create: { roleId: adminRole.id, permissionId: perm.id },
      }),
    ),
  );

  const hashedAdminPassword = await bcrypt.hash(
    adminPassword.value.toString(),
    10,
  );
  const adminAccount = await prisma.$transaction(async (transaction) => {
    let account = await transaction.account.findUnique({
      where: { email: adminEmail },
      select: { id: true, email: true, username: true },
    });

    if (account) {
      await transaction.accountRole.upsert({
        where: {
          accountId_roleId: {
            accountId: account.id,
            roleId: adminRole.id,
          },
        },
        update: {},
        create: {
          accountId: account.id,
          roleId: adminRole.id,
        },
      });
    } else {
      account = await transaction.account.create({
        data: {
          id: randomUUID(),
          email: adminEmail,
          username: adminUsername.value.toString(),
          password: hashedAdminPassword,
          status: AuthStatus.VERIFIED,
          account_role: {
            create: { roleId: adminRole.id },
          },
        },
        select: { id: true, email: true, username: true },
      });
    }

    const eventPayload = createdAccountEvent.parse({
      eventId: randomUUID(),
      version: AUTH_SERVICE_EVENT_VERSION,
      event: AUTH_SERVICE_EVENT.ACCOUNT_CREATED,
      source: 'Auth-service',
      occurredAt: new Date().toISOString(),
      data: {
        id: account.id,
        email: account.email,
        username: account.username,
      },
    });

    await transaction.outboxEvent.create({
      data: {
        aggregateId: account.id,
        aggregateType: 'AUTH',
        eventType: AUTH_SERVICE_EVENT.ACCOUNT_CREATED,
        payload: eventPayload,
      },
    });

    return account;
  });

  console.log(
    'Seed done:',
    permissions.length,
    'permissions, role ADMIN, admin account, and queued account.created event',
    adminAccount.id,
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => await prisma.$disconnect());
