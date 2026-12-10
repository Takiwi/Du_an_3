import { randomUUID } from 'node:crypto';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client';

const categoryTitles = [
  'Romance',
  'Action',
  'Comedy',
  'Fantasy',
  'Shounen',
  'Slice of Life',
  'Supernatural',
  'Sci-Fi',
  'Adventure',
  'Drama',
  'Mystery',
  'Isekai',
  'Cosplay',
  'Magic',
  'Historical',
  'Psychological',
];

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error('Missing required environment variable: DATABASE_URL');
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: databaseUrl }),
});

async function main() {
  for (const title of categoryTitles) {
    await prisma.category.upsert({
      where: { title },
      update: {},
      create: {
        id: randomUUID(),
        title,
      },
    });
  }

  console.log(`Seeded ${categoryTitles.length} anime categories.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => await prisma.$disconnect());
