import { Worker, Queue } from 'bullmq';
import { PrismaClient } from '@prisma/client';

const redisUrl = process.env.REDIS_URL ?? 'redis://localhost:6379';
const parsed = new URL(redisUrl);
const connection = { host: parsed.hostname, port: Number(parsed.port || 6379) };

const prisma = new PrismaClient();
const notificationQueue = new Queue('notifications', { connection });

async function markOverdueInstallments() {
  const now = new Date();
  const result = await prisma.installment.updateMany({
    where: { status: 'pending', dueDate: { lt: now } },
    data: { status: 'overdue' },
  });
  if (result.count > 0) console.log(`[worker] Marked ${result.count} installments overdue`);
}

async function sendDueReminders() {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const start = new Date(tomorrow.setHours(0, 0, 0, 0));
  const end = new Date(tomorrow.setHours(23, 59, 59, 999));

  const dueSoon = await prisma.installment.findMany({
    where: { status: 'pending', dueDate: { gte: start, lte: end } },
    include: { plan: { include: { contract: { include: { customer: true } } } } },
  });

  for (const inst of dueSoon) {
    const customer = inst.plan.contract.customer;
    if (!customer) continue;
    await notificationQueue.add('installment-due', {
      type: 'installment_due',
      customerId: customer.id,
      installmentId: inst.id,
      amount: Number(inst.amount),
    });
    await prisma.notification.create({
      data: {
        tenantId: inst.plan.tenantId,
        customerId: customer.id,
        channel: 'inapp',
        templateKey: 'installment_due',
        eventType: 'installment_due',
        payload: { amount: Number(inst.amount), dueDate: inst.dueDate },
        status: 'queued',
      },
    });
  }
  if (dueSoon.length) console.log(`[worker] Queued ${dueSoon.length} due reminders`);
}

async function processNotifications() {
  const pending = await prisma.notification.findMany({
    where: { status: 'queued' },
    take: 20,
    orderBy: { createdAt: 'asc' },
  });
  for (const n of pending) {
    console.log(`[worker] Sending ${n.channel} ${n.eventType} to customer=${n.customerId}`);
    await prisma.notification.update({
      where: { id: n.id },
      data: { status: 'sent', sentAt: new Date() },
    });
  }
}

const worker = new Worker(
  'notifications',
  async (job) => {
    console.log(`[worker] Job ${job.id}:`, job.name, job.data);
    await processNotifications();
    return { ok: true };
  },
  { connection },
);

async function runDailyTasks() {
  await markOverdueInstallments();
  await sendDueReminders();
  await processNotifications();
}

runDailyTasks().catch(console.error);
setInterval(runDailyTasks, 60 * 60 * 1000);

console.log('🔄 Qazan Motors Worker started');

process.on('SIGTERM', async () => {
  await worker.close();
  await notificationQueue.close();
  await prisma.$disconnect();
  process.exit(0);
});
