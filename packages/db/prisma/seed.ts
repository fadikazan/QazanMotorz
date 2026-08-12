import { PrismaClient } from '@prisma/client';
import * as argon2 from 'argon2';
import { CAR_CATALOG } from './car-catalog';

const prisma = new PrismaClient();

const PERMISSIONS = [
  'tenants:manage',
  'users:manage',
  'cars:create',
  'cars:read',
  'cars:update',
  'cars:delete',
  'cars:approve',
  'customers:read',
  'customers:create',
  'customers:update',
  'leads:read',
  'leads:create',
  'leads:update',
  'leads:assign',
  'financing:read',
  'financing:create',
  'financing:approve',
  'contracts:read',
  'contracts:create',
  'contracts:sign',
  'contracts:approve',
  'payments:read',
  'payments:create',
  'wholesale:read',
  'wholesale:create',
  'reports:read',
  'settings:manage',
  'audit:read',
  'notifications:send',
] as const;

const ROLE_PERMISSIONS: Record<string, string[]> = {
  super_admin: [...PERMISSIONS],
  admin: PERMISSIONS.filter((p) => p !== 'tenants:manage'),
  sales: [
    'cars:read',
    'customers:read',
    'customers:create',
    'customers:update',
    'leads:read',
    'leads:create',
    'leads:update',
    'financing:read',
    'financing:create',
    'contracts:read',
    'contracts:create',
    'notifications:send',
  ],
  collections: [
    'cars:read',
    'customers:read',
    'payments:read',
    'payments:create',
    'contracts:read',
    'notifications:send',
  ],
  data_entry: ['cars:create', 'cars:read', 'cars:update', 'customers:read', 'customers:create'],
  customer: ['cars:read', 'financing:create', 'contracts:read', 'contracts:sign'],
  owner: ['cars:read', 'contracts:read', 'contracts:sign'],
  wholesale: ['cars:read', 'wholesale:read', 'wholesale:create', 'contracts:read', 'contracts:sign'],
};

async function main() {
  console.log('🌱 Seeding Qazan Motors database...');

  for (const key of PERMISSIONS) {
    await prisma.permission.upsert({
      where: { key },
      update: {},
      create: { key, description: key },
    });
  }

  const tenant = await prisma.tenant.upsert({
    where: { slug: 'qazan-amman' },
    update: {},
    create: {
      name: 'Qazan Motors — عمّان',
      slug: 'qazan-amman',
      country: 'JO',
      currency: 'JOD',
      localeDefault: 'ar',
      timezone: 'Asia/Amman',
    },
  });

  const branch = await prisma.branch.upsert({
    where: { id: '00000000-0000-4000-8000-000000000001' },
    update: {
      name: 'الفرع الرئيسي — عمّان',
      address: 'شارع المدينة المنورة، عمّان',
      city: 'عمّان',
      locationLabel: 'عبدون / عمّان',
      phone: '+962790000000',
      workingHours: 'السبت–الخميس 10:00–20:00',
      description: 'المعرض الرئيسي لقازان موتورز — سيارات جديدة ومستعملة وكهربائية.',
      lat: 31.9539,
      lng: 35.9106,
      mapUrl: 'https://www.google.com/maps?q=31.9539,35.9106',
      isActive: true,
    },
    create: {
      id: '00000000-0000-4000-8000-000000000001',
      tenantId: tenant.id,
      name: 'الفرع الرئيسي — عمّان',
      address: 'شارع المدينة المنورة، عمّان',
      city: 'عمّان',
      locationLabel: 'عبدون / عمّان',
      phone: '+962790000000',
      workingHours: 'السبت–الخميس 10:00–20:00',
      description: 'المعرض الرئيسي لقازان موتورز — سيارات جديدة ومستعملة وكهربائية.',
      lat: 31.9539,
      lng: 35.9106,
      mapUrl: 'https://www.google.com/maps?q=31.9539,35.9106',
    },
  });

  const permissions = await prisma.permission.findMany();
  const permMap = Object.fromEntries(permissions.map((p) => [p.key, p.id]));

  for (const [roleName, perms] of Object.entries(ROLE_PERMISSIONS)) {
    const role = await prisma.role.upsert({
      where: { tenantId_name: { tenantId: roleName === 'super_admin' ? tenant.id : tenant.id, name: roleName } },
      update: {},
      create: {
        tenantId: roleName === 'super_admin' ? null : tenant.id,
        name: roleName,
        scope: roleName === 'super_admin' ? 'global' : roleName === 'customer' || roleName === 'owner' || roleName === 'wholesale' ? 'self' : 'tenant',
        isSystem: true,
      },
    });

    for (const permKey of perms) {
      const permissionId = permMap[permKey];
      if (!permissionId) continue;
      await prisma.rolePermission.upsert({
        where: { roleId_permissionId: { roleId: role.id, permissionId } },
        update: {},
        create: { roleId: role.id, permissionId },
      });
    }
  }

  const adminPassword = await argon2.hash('Admin@123456');
  const adminUser = await prisma.user.upsert({
    where: { tenantId_email: { tenantId: tenant.id, email: 'admin@qazanmotors.com' } },
    update: {},
    create: {
      tenantId: tenant.id,
      email: 'admin@qazanmotors.com',
      phone: '+962790000001',
      passwordHash: adminPassword,
      fullName: 'مدير المعرض',
      status: 'active',
    },
  });

  const adminRole = await prisma.role.findFirst({ where: { name: 'admin', tenantId: tenant.id } });
  if (adminRole) {
    await prisma.userRole.upsert({
      where: { userId_roleId: { userId: adminUser.id, roleId: adminRole.id } },
      update: {},
      create: { userId: adminUser.id, roleId: adminRole.id, branchId: branch.id },
    });
  }

  await prisma.employee.upsert({
    where: { userId: adminUser.id },
    update: {},
    create: {
      tenantId: tenant.id,
      userId: adminUser.id,
      branchId: branch.id,
      jobTitle: 'مدير المعرض',
      hireDate: new Date('2024-01-01'),
    },
  });

  for (const makeData of CAR_CATALOG) {
    const make = await prisma.make.upsert({
      where: { name: makeData.name },
      update: {},
      create: { name: makeData.name },
    });

    for (const modelName of makeData.models) {
      await prisma.model.upsert({
        where: { makeId_name: { makeId: make.id, name: modelName } },
        update: {},
        create: { makeId: make.id, name: modelName },
      });
    }
  }

  const toyota = await prisma.make.findUnique({ where: { name: 'Toyota' } });
  const corolla = toyota
    ? await prisma.model.findFirst({ where: { makeId: toyota.id, name: 'Corolla' } })
    : null;

  if (toyota && corolla) {
    const sampleCars = [
      { year: 2022, mileage: 45000, cashPrice: 12500, color: 'أبيض', fuel: 'petrol' as const, transmission: 'auto' as const },
      { year: 2021, mileage: 62000, cashPrice: 11800, color: 'فضي', fuel: 'petrol' as const, transmission: 'auto' as const },
      { year: 2023, mileage: 18000, cashPrice: 15200, color: 'أسود', fuel: 'hybrid' as const, transmission: 'auto' as const },
    ];

    for (let i = 0; i < sampleCars.length; i++) {
      const car = sampleCars[i]!;
      const code = `JO-AMM-${String(i + 1).padStart(6, '0')}`;
      const existing = await prisma.car.findFirst({ where: { tenantId: tenant.id, internalCode: code } });
      if (existing) continue;

      await prisma.car.create({
        data: {
          tenantId: tenant.id,
          branchId: branch.id,
          internalCode: code,
          vin: `JTDBR32E${String(10000000 + i).slice(0, 8)}`,
          makeId: toyota.id,
          modelId: corolla.id,
          year: car.year,
          colorExterior: car.color,
          fuelType: car.fuel,
          transmission: car.transmission,
          engine: '1.8L',
          mileage: car.mileage,
          bodyType: 'sedan',
          status: 'available',
          cashPrice: car.cashPrice,
          installmentPrice: car.cashPrice * 1.15,
          downPayment: car.cashPrice * 0.2,
          monthlyInstallment: Math.round((car.cashPrice * 0.8) / 48),
          financingMonths: 48,
          currency: 'JOD',
          publishedAt: new Date(),
          images: {
            create: [
              {
                url: `https://picsum.photos/seed/qazan-${i}/800/600`,
                sortOrder: 0,
                isCover: true,
              },
            ],
          },
        },
      });
    }
  }

  await prisma.financingPartner.upsert({
    where: { id: '00000000-0000-4000-8000-000000000010' },
    update: {},
    create: {
      id: '00000000-0000-4000-8000-000000000010',
      tenantId: tenant.id,
      name: 'البنك العربي',
      type: 'bank',
      minDownPaymentPct: 20,
      availableTerms: [12, 24, 36, 48, 60],
      profitRate: 0.09,
      adminFee: 150,
      isActive: true,
    },
  });

  const contractTypes = ['sale', 'installment', 'brokerage', 'listing', 'reservation'] as const;
  for (const type of contractTypes) {
    await prisma.contractTemplate.upsert({
      where: { id: `00000000-0000-4000-8000-0000000000${contractTypes.indexOf(type) + 20}` },
      update: {},
      create: {
        id: `00000000-0000-4000-8000-0000000000${contractTypes.indexOf(type) + 20}`,
        tenantId: tenant.id,
        type,
        locale: 'ar',
        name: `قالب عقد ${type}`,
        body: `<html dir="rtl"><body><h1>عقد ${type}</h1><p>رقم العقد: {{contractNumber}}</p><p>العميل: {{customerName}}</p></body></html>`,
        isActive: true,
      },
    });
  }

  await prisma.notificationTemplate.upsert({
    where: { tenantId_eventType_channel_locale: { tenantId: tenant.id, eventType: 'installment_due', channel: 'inapp', locale: 'ar' } },
    update: {},
    create: {
      tenantId: tenant.id,
      eventType: 'installment_due',
      channel: 'inapp',
      locale: 'ar',
      subject: 'قسط مستحق',
      body: 'لديك قسط مستحق بقيمة {{amount}}',
      isActive: true,
    },
  });

  const sampleCustomer = await prisma.customer.upsert({
    where: { id: '00000000-0000-4000-8000-000000000030' },
    update: {},
    create: {
      id: '00000000-0000-4000-8000-000000000030',
      tenantId: tenant.id,
      fullName: 'أحمد محمد',
      phone: '+962791234567',
      email: 'ahmad@example.com',
      source: 'website',
      status: 'lead',
    },
  });

  await prisma.lead.upsert({
    where: { id: '00000000-0000-4000-8000-000000000031' },
    update: {},
    create: {
      id: '00000000-0000-4000-8000-000000000031',
      tenantId: tenant.id,
      customerId: sampleCustomer.id,
      stage: 'qualified',
      source: 'website',
      expectedValue: 12500,
    },
  });

  await prisma.car.updateMany({
    where: { tenantId: tenant.id, internalCode: 'JO-AMM-000001' },
    data: { isWholesale: true },
  });

  const priceList = await prisma.priceList.upsert({
    where: { id: '00000000-0000-4000-8000-000000000040' },
    update: {},
    create: {
      id: '00000000-0000-4000-8000-000000000040',
      tenantId: tenant.id,
      name: 'قائمة أسعار الجملة — Standard',
      tier: 'standard',
      validFrom: new Date('2025-01-01'),
      isActive: true,
    },
  });

  await prisma.priceListItem.upsert({
    where: { id: '00000000-0000-4000-8000-000000000041' },
    update: {},
    create: {
      id: '00000000-0000-4000-8000-000000000041',
      priceListId: priceList.id,
      discountPct: 8,
      minQty: 1,
      unitPrice: 0,
    },
  });

  await prisma.lateFeePolicy.upsert({
    where: { id: '00000000-0000-4000-8000-000000000042' },
    update: {},
    create: {
      id: '00000000-0000-4000-8000-000000000042',
      tenantId: tenant.id,
      type: 'percent',
      value: 2,
      graceDays: 3,
    },
  });

  const dealerUser = await prisma.user.upsert({
    where: { tenantId_email: { tenantId: tenant.id, email: 'dealer@qazanmotors.com' } },
    update: {},
    create: {
      tenantId: tenant.id,
      email: 'dealer@qazanmotors.com',
      passwordHash: await argon2.hash('Dealer@123456'),
      fullName: 'تاجر الجملة',
      status: 'active',
    },
  });

  await prisma.wholesaleDealer.upsert({
    where: { userId: dealerUser.id },
    update: { status: 'approved' },
    create: {
      tenantId: tenant.id,
      userId: dealerUser.id,
      companyName: 'معرض الشام للسيارات',
      tier: 'standard',
      status: 'approved',
      creditLimit: 100000,
    },
  });

  console.log('✅ Seed completed');
  console.log('   Admin: admin@qazanmotors.com / Admin@123456');
  console.log('   Dealer: dealer@qazanmotors.com / Dealer@123456');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
