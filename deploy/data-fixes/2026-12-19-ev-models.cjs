// Idempotent: adds the Changan E-Star and VW e-Bora / e-Lavida models, then moves the cars
// imported from Facebook (parked under Alsvin / Jetta) onto their real models.
const { PrismaClient } = require(require.resolve('@prisma/client', { paths: [process.cwd()] }));

const MODELS = [
  { make: 'Changan', model: 'E-Star' },
  { make: 'Volkswagen', model: 'e-Bora' },
  { make: 'Volkswagen', model: 'e-Lavida' },
];

const CARS = [
  { code: 'JO-AMM-000066', make: 'Changan', model: 'E-Star', trim: 'Full' },
  { code: 'JO-AMM-000067', make: 'Changan', model: 'E-Star', trim: null },
  { code: 'JO-AMM-000068', make: 'Changan', model: 'E-Star', trim: null },
  { code: 'JO-AMM-000069', make: 'Volkswagen', model: 'e-Bora', trim: null },
  { code: 'JO-AMM-000070', make: 'Volkswagen', model: 'e-Lavida', trim: null },
];

const PARKED_NOTE = / — الموديل الحقيقي .*? غير موجود في قائمة الموديلات فوُضعت مؤقتاً تحت موديل آخر؛ غيّر الموديل بعد إضافته/;

async function main() {
  const prisma = new PrismaClient();
  try {
    const modelIds = {};
    for (const { make, model } of MODELS) {
      const m = await prisma.make.findUnique({ where: { name: make } });
      if (!m) throw new Error(`make not found: ${make}`);
      const row = await prisma.model.upsert({
        where: { makeId_name: { makeId: m.id, name: model } },
        create: { makeId: m.id, name: model },
        update: {},
      });
      modelIds[`${make}/${model}`] = row.id;
    }
    console.log(`ok models: ${Object.keys(modelIds).join(', ')}`);

    let moved = 0;
    for (const c of CARS) {
      const modelId = modelIds[`${c.make}/${c.model}`];
      const cars = await prisma.car.findMany({
        where: { internalCode: c.code, deletedAt: null, make: { name: c.make } },
        select: { id: true, internalNotes: true },
      });
      let trimId = null;
      if (c.trim) {
        const trim = await prisma.trim.upsert({
          where: { modelId_name: { modelId, name: c.trim } },
          create: { modelId, name: c.trim },
          update: {},
        });
        trimId = trim.id;
      }
      for (const car of cars) {
        await prisma.car.update({
          where: { id: car.id },
          data: { modelId, trimId, internalNotes: car.internalNotes?.replace(PARKED_NOTE, '') ?? null },
        });
        moved += 1;
      }
    }
    console.log(`ok ${moved} of ${CARS.length} car(s) moved to their real model`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
