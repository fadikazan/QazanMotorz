// Idempotent: renames the main admin login to a username and sets a new password.
// The password comes from DATA_FIX_SECRET so it never lands in the repository.
const { PrismaClient } = require(require.resolve('@prisma/client', { paths: [process.cwd()] }));
const argon2 = require(require.resolve('argon2', { paths: [process.cwd()] }));

const OLD_LOGIN = 'admin@qazanmotors.com';
const NEW_LOGIN = 'الزعيم';

async function main() {
  const password = process.env.DATA_FIX_SECRET;
  if (!password || password.length < 8) throw new Error('DATA_FIX_SECRET is missing or too short');

  const prisma = new PrismaClient();
  try {
    const user = await prisma.user.findFirst({
      where: { email: { in: [OLD_LOGIN, NEW_LOGIN] }, deletedAt: null },
      orderBy: { createdAt: 'asc' },
    });
    if (!user) throw new Error('admin user not found');

    const clash = await prisma.user.findFirst({
      where: { tenantId: user.tenantId, email: NEW_LOGIN, id: { not: user.id } },
    });
    if (clash) throw new Error('another user already uses the new login');

    await prisma.user.update({
      where: { id: user.id },
      data: { email: NEW_LOGIN, passwordHash: await argon2.hash(password) },
    });
    const revoked = await prisma.refreshToken.deleteMany({ where: { userId: user.id } });
    console.log(`ok admin login updated, ${revoked.count} old session(s) revoked`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error(err.message ?? err);
  process.exit(1);
});
