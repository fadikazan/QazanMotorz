const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();
const makeName = process.argv[2];
const modelName = process.argv[3];

async function main() {
  if (!makeName || !modelName) {
    throw new Error('usage: node _ensure-model.cjs <make> <model>');
  }

  let make = await prisma.make.findFirst({
    where: { name: { equals: makeName, mode: 'insensitive' } },
  });
  if (!make) {
    make = await prisma.make.create({ data: { name: makeName } });
    console.error('created make', make.name);
  }

  let model = await prisma.model.findFirst({
    where: {
      makeId: make.id,
      name: { equals: modelName, mode: 'insensitive' },
    },
  });
  if (!model) {
    model = await prisma.model.create({
      data: { makeId: make.id, name: modelName },
    });
    console.error('created model', model.name);
  }

  console.log(
    JSON.stringify({
      makeId: make.id,
      modelId: model.id,
      make: make.name,
      model: model.name,
    }),
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
