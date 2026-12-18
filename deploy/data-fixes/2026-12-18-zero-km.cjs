// Idempotent: marks zero-mileage cars as confirmed zero only when their own listing says so
// (عداد زيرو / عداد صفر / جديد كلياً). Every other 0 km car shows «غير محدد».
const { PrismaClient } = require(require.resolve('@prisma/client', { paths: [process.cwd()] }));

const CLAIMS = ['عداد زيرو', 'عداد صفر', 'العداد صفر', 'جديد كلياً'];

async function main() {
  const prisma = new PrismaClient();
  try {
    const cars = await prisma.car.findMany({
      where: { mileage: 0, deletedAt: null },
      select: { id: true, summary: true, headline: true, highlights: true, zeroKm: true },
    });
    let marked = 0;
    for (const car of cars) {
      const text = [car.summary, car.headline, ...car.highlights].filter(Boolean).join(' ');
      const zeroKm = CLAIMS.some((c) => text.includes(c));
      if (zeroKm !== car.zeroKm) {
        await prisma.car.update({ where: { id: car.id }, data: { zeroKm } });
      }
      if (zeroKm) marked += 1;
    }
    console.log(`ok ${marked} of ${cars.length} zero-mileage car(s) confirmed as zero`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
