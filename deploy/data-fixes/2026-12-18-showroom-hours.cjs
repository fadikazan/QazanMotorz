// Idempotent: aligns the main showroom hours with the viewing-booking hours (Sat–Thu 9 AM – 9 PM, Friday closed).
const { PrismaClient } = require(require.resolve('@prisma/client', { paths: [process.cwd()] }));

const MAIN_SHOWROOM_ID = '00000000-0000-4000-8000-000000000001';
const HOURS = 'السبت–الخميس: 09:00 صباحاً – 09:00 مساءً · الجمعة مغلق';

async function main() {
  const prisma = new PrismaClient();
  try {
    const res = await prisma.branch.updateMany({
      where: { id: MAIN_SHOWROOM_ID, NOT: { workingHours: HOURS } },
      data: { workingHours: HOURS },
    });
    console.log(`ok updated ${res.count} showroom(s)`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
