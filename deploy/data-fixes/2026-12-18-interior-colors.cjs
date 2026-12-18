// Idempotent: corrects interior colors that contradicted the interior photos.
const { PrismaClient } = require(require.resolve('@prisma/client', { paths: [process.cwd()] }));

const FIXES = [
  { id: '20d5aa11-04d8-4e3d-9efe-3bc79b1d7cb2', interior: 'بني' }, // BYD Leopard 8
  { id: 'd9716132-840f-4183-af5e-6bab6b1b9e19', interior: 'أحمر وأسود' }, // Mercedes C200 2022
];

async function main() {
  const prisma = new PrismaClient();
  try {
    for (const { id, interior } of FIXES) {
      const car = await prisma.car.findUnique({
        where: { id },
        select: { title: true, colorExterior: true, interiorByExterior: true },
      });
      if (!car) {
        console.log(`ok missing ${id}`);
        continue;
      }
      const map = { ...(car.interiorByExterior ?? {}) };
      for (const key of Object.keys(map)) map[key] = interior;
      if (car.colorExterior) map[car.colorExterior] = interior;
      await prisma.car.update({
        where: { id },
        data: { colorInterior: interior, interiorByExterior: map },
      });
      console.log(`ok ${car.title}: ${JSON.stringify(map)}`);
    }
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
