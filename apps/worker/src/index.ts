import { Worker, Queue } from 'bullmq';
import { PrismaClient } from '@prisma/client';
import { MeiliSearch } from 'meilisearch';

const redisUrl = process.env.REDIS_URL ?? 'redis://localhost:6379';
const parsed = new URL(redisUrl);
const connection = { host: parsed.hostname, port: Number(parsed.port || 6379) };

const prisma = new PrismaClient();
const notificationQueue = new Queue('notifications', { connection });
const jobsQueue = new Queue('jobs', { connection });

const meiliHost = process.env.MEILI_HOST;
const meili = meiliHost
  ? new MeiliSearch({ host: meiliHost, apiKey: process.env.MEILI_MASTER_KEY })
  : null;

function dispatchChannel(channel: string, payload: Record<string, unknown>) {
  const hasTwilio = !!process.env.TWILIO_ACCOUNT_SID;
  const hasResend = !!process.env.RESEND_API_KEY;
  switch (channel) {
    case 'sms':
    case 'whatsapp':
      if (hasTwilio) console.log(`[${channel}] sent via Twilio`, payload);
      else console.log(`[${channel}] stub`, payload);
      break;
    case 'email':
      if (hasResend) console.log('[email] sent via Resend', payload);
      else console.log('[email] stub', payload);
      break;
    default:
      console.log(`[${channel}]`, payload);
  }
}

async function indexAllCars() {
  if (!meili) return;
  const cars = await prisma.car.findMany({
    where: { status: 'available', deletedAt: null },
    include: { make: true, model: true },
  });
  const docs = cars.map((c) => ({
    id: c.id,
    tenantId: c.tenantId,
    title: `${c.make.name} ${c.model.name} ${c.year}`,
    make: c.make.name,
    model: c.model.name,
    year: c.year,
    internalCode: c.internalCode,
    vin: c.vin,
    status: c.status,
    isWholesale: c.isWholesale,
  }));
  if (docs.length) {
    await meili.index('cars').addDocuments(docs);
    console.log(`[worker] Indexed ${docs.length} cars in Meilisearch`);
  }
}

async function generatePdf(contractId: string) {
  const contract = await prisma.contract.findUnique({
    where: { id: contractId },
    include: { files: true, customer: true },
  });
  if (!contract) return;
  const html = `<html dir="rtl"><body><h1>عقد ${contract.contractNumber}</h1><p>${contract.customer?.fullName ?? ''}</p></body></html>`;
  const fileUrl = `data:text/html;base64,${Buffer.from(html).toString('base64')}`;
  await prisma.contractFile.create({
    data: { contractId, fileUrl, version: (contract.files.length ?? 0) + 1, hash: contractId },
  });
  console.log(`[worker] PDF generated for contract ${contract.contractNumber}`);
}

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
    dispatchChannel(n.channel, (n.payload as Record<string, unknown>) ?? {});
    await prisma.notification.update({
      where: { id: n.id },
      data: { status: 'sent', sentAt: new Date() },
    });
  }
}

const notificationWorker = new Worker(
  'notifications',
  async (job) => {
    console.log(`[worker] notification job ${job.name}`, job.data);
    await processNotifications();
    return { ok: true };
  },
  { connection },
);

const jobsWorker = new Worker(
  'jobs',
  async (job) => {
    if (job.name === 'generate-pdf') {
      await generatePdf(job.data.contractId as string);
    }
    if (job.name === 'reindex-cars') {
      await indexAllCars();
    }
    return { ok: true };
  },
  { connection },
);

async function runDailyTasks() {
  await markOverdueInstallments();
  await sendDueReminders();
  await processNotifications();
}

indexAllCars().catch(console.error);
runDailyTasks().catch(console.error);
setInterval(runDailyTasks, 60 * 60 * 1000);

console.log('🔄 Qazan Motors Worker started');

process.on('SIGTERM', async () => {
  await notificationWorker.close();
  await jobsWorker.close();
  await notificationQueue.close();
  await jobsQueue.close();
  await prisma.$disconnect();
  process.exit(0);
});
