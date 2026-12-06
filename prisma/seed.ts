import { PrismaClient } from '@prisma/client';
import {
  DEFAULT_DEMO_ITEMS_SEED,
  DEFAULT_PACKAGES_SEED,
  DEFAULT_PORTFOLIO_SEED,
  DEFAULT_SERVICES_SEED,
  DEFAULT_SETTINGS_SEED,
} from '../lib/seed-defaults';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding Infinity Studio MongoDB database...');

  // 1. Upsert singleton SiteSettings
  await prisma.siteSettings.upsert({
    where: { key: 'singleton' },
    update: {
      ...DEFAULT_SETTINGS_SEED,
    },
    create: {
      key: 'singleton',
      ...DEFAULT_SETTINGS_SEED,
    },
  });
  console.log('✓ SiteSettings upserted');

  // 2. Seed Services if empty (or refresh clean seed)
  const existingServices = await prisma.serviceItem.count();
  if (existingServices === 0) {
    await prisma.serviceItem.createMany({
      data: DEFAULT_SERVICES_SEED,
    });
    console.log(`✓ Inserted ${DEFAULT_SERVICES_SEED.length} ServiceItems`);
  } else {
    console.log(`• ServiceItems already seeded (${existingServices} items)`);
  }

  // 3. Seed DemoItems if empty
  const existingDemo = await prisma.demoItem.count();
  if (existingDemo === 0) {
    for (const item of DEFAULT_DEMO_ITEMS_SEED) {
      await prisma.demoItem.create({
        data: item,
      });
    }
    console.log(`✓ Inserted ${DEFAULT_DEMO_ITEMS_SEED.length} DemoItems`);
  } else {
    console.log(`• DemoItems already seeded (${existingDemo} items)`);
  }

  // 4. Seed PortfolioItems if empty
  const existingPortfolio = await prisma.portfolioItem.count();
  if (existingPortfolio === 0) {
    await prisma.portfolioItem.createMany({
      data: DEFAULT_PORTFOLIO_SEED,
    });
    console.log(`✓ Inserted ${DEFAULT_PORTFOLIO_SEED.length} PortfolioItems`);
  } else {
    console.log(`• PortfolioItems already seeded (${existingPortfolio} items)`);
  }

  // 5. Seed PackageItems if empty
  const existingPackages = await prisma.packageItem.count();
  if (existingPackages === 0) {
    await prisma.packageItem.createMany({
      data: DEFAULT_PACKAGES_SEED,
    });
    console.log(`✓ Inserted ${DEFAULT_PACKAGES_SEED.length} PackageItems`);
  } else {
    console.log(`• PackageItems already seeded (${existingPackages} items)`);
  }

  console.log('✅ Infinity Studio seed complete!');
}

main()
  .catch((error) => {
    console.error('❌ Seed failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
