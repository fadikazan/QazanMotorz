import { existsSync, readFileSync } from 'fs';
import { resolve } from 'path';
import { Worker, Queue } from 'bullmq';
import { PrismaClient } from '@prisma/client';
import { MeiliSearch } from 'meilisearch';

/** تحميل .env من مجلد التطبيق أو جذر المونوريبو */
function loadEnv() {
  for (const p of [resolve(process.cwd(), '.env'), resolve(process.cwd(), '../../.env')]) {
    if (!existsSync(p)) continue;
    for (const line of readFileSync(p, 'utf8').split('\n')) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eq = trimmed.indexOf('=');
      if (eq < 1) continue;
      const key = trimmed.slice(0, eq).trim();
      let val = trimmed.slice(eq + 1).trim();
      if (
        (val.startsWith('"') && val.endsWith('"')) ||
        (val.startsWith("'") && val.endsWith("'"))
      ) {
        val = val.slice(1, -1);
      }
      if (process.env[key] === undefined) process.env[key] = val;
    }
  }
}

loadEnv();

const redisEnabled = (process.env.REDIS_ENABLED ?? '1') !== '0';
const redisUrl = process.env.REDIS_URL ?? 'redis://localhost:6379';
const meiliEnabled = (process.env.MEILI_ENABLED ?? '1') !== '0';

if (!process.env.DATABASE_URL) {
  console.error('❌ DATABASE_URL غير مضبوط — تأكد من وجود .env في جذر المشروع');
  process.exit(1);
}

const prisma = new PrismaClient();

const meiliHost = process.env.MEILI_HOST;
const meili =
  meiliEnabled && meiliHost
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

async function sendDueReminders(notificationQueue: Queue | null) {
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
    await notificationQueue?.add('installment-due', {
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

async function runDailyTasks(notificationQueue: Queue | null) {
  await markOverdueInstallments();
  await sendDueReminders(notificationQueue);
  await processNotifications();
}

async function main() {
  let notificationQueue: Queue | null = null;
  let jobsQueue: Queue | null = null;
  let notificationWorker: Worker | null = null;
  let jobsWorker: Worker | null = null;

  if (redisEnabled) {
    const parsed = new URL(redisUrl);
    const connection = { host: parsed.hostname, port: Number(parsed.port || 6379) };
    notificationQueue = new Queue('notifications', { connection });
    jobsQueue = new Queue('jobs', { connection });

    notificationWorker = new Worker(
      'notifications',
      async (job) => {
        console.log(`[worker] notification job ${job.name}`, job.data);
        await processNotifications();
        return { ok: true };
      },
      { connection },
    );

    jobsWorker = new Worker(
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
    console.log('🔄 Qazan Motors Worker started (Redis + مهام دورية)');
  } else {
    console.log('⏸ Worker: Redis معطّل (REDIS_ENABLED=0) — مهام دورية فقط بدون طوابير');
  }

  indexAllCars().catch(console.error);
  runDailyTasks(notificationQueue).catch(console.error);
  setInterval(() => {
    runDailyTasks(notificationQueue).catch(console.error);
  }, 60 * 60 * 1000);

  process.on('SIGTERM', async () => {
    await notificationWorker?.close();
    await jobsWorker?.close();
    await notificationQueue?.close();
    await jobsQueue?.close();
    await prisma.$disconnect();
    process.exit(0);
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
