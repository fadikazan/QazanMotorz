// Idempotent: renames a car's exterior color everywhere it is referenced (car row + exterior/interior image tags).
const { PrismaClient } = require(require.resolve('@prisma/client', { paths: [process.cwd()] }));

const FIXES = [
  { id: 'ee77d858-e163-4c71-8da1-6bcddba6d688', from: 'أبيض', to: 'أسود' },
  { id: '1be35f38-76ea-41e4-874c-35fc83fc8845', from: 'أبيض', to: 'رمادي' },
  { id: '1fad87ba-3280-4ef0-b4d3-355fef6e8e85', from: 'رمادي', to: 'أسود' },
  { id: '21203cab-24ba-4aca-be3f-aed9cac4855a', from: 'رمادي', to: 'أبيض' },
  { id: 'd9716132-840f-4183-af5e-6bab6b1b9e19', from: 'أبيض', to: 'رمادي معدني' },
  { id: '4543ee5c-a28c-4031-9f69-09ea59d01fbb', from: 'أبيض', to: 'أزرق فاتح' },
];

async function main() {
  const prisma = new PrismaClient();
  try {
    for (const { id, from, to } of FIXES) {
      const car = await prisma.car.findUnique({
        where: { id },
        select: { colorExterior: true, availableColors: true, interiorByExterior: true },
      });
      if (!car) {
        console.log(`skip ${id}: not found`);
        continue;
      }
      const interior =
        car.interiorByExterior && typeof car.interiorByExterior === 'object' && !Array.isArray(car.interiorByExterior)
          ? { ...car.interiorByExterior }
          : {};
      if (from in interior && !(to in interior)) {
        interior[to] = interior[from];
        delete interior[from];
      }
      const colors = car.availableColors.map((c) => (c === from ? to : c));
      await prisma.$transaction([
        prisma.car.update({
          where: { id },
          data: {
            colorExterior: car.colorExterior === from ? to : car.colorExterior,
            availableColors: [...new Set(colors)],
            interiorByExterior: interior,
          },
        }),
        prisma.carImage.updateMany({ where: { carId: id, colorName: from }, data: { colorName: to } }),
        prisma.carImage.updateMany({
          where: { carId: id, colorName: `__interior__:${from}` },
          data: { colorName: `__interior__:${to}` },
        }),
      ]);
      console.log(`ok ${id}: ${car.colorExterior} -> ${car.colorExterior === from ? to : car.colorExterior}`);
    }
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
