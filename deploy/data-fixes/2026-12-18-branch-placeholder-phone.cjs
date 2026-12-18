// Idempotent: clears the placeholder branch phone so it is never shown to visitors.
const { PrismaClient } = require(require.resolve('@prisma/client', { paths: [process.cwd()] }));

async function main() {
  const prisma = new PrismaClient();
  try {
    const res = await prisma.branch.updateMany({
      where: { phone: { in: ['+962790000000', '0790000000', '962790000000'] } },
      data: { phone: null },
    });
    console.log(`ok cleared ${res.count} placeholder phone(s)`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
