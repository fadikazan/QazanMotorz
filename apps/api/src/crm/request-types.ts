import type { PrismaService } from '../prisma/prisma.service';

/** أنواع طلبات الموقع — مفتاح ثابت + اسم عربي للإشعار ولوحة الإدارة */
export const LEAD_REQUEST_TYPES = {
  booking: 'حجز معاينة',
  purchase: 'طلب شراء',
  whatsapp: 'واتساب',
  sell: 'اعرض سيارتك',
  find_car: 'ندوّر لك',
  valuation: 'تقييم واستبدال',
  financing: 'طلب تمويل',
  contact: 'اتصل بنا',
  price_alert: 'تنبيه سعر',
} as const;

export type LeadRequestType = keyof typeof LEAD_REQUEST_TYPES;

export const LEAD_STATUS_STAGES = {
  new: ['new'],
  active: ['contacted', 'qualified', 'offer', 'negotiation'],
  closed: ['won', 'lost'],
} as const;

/** إشعار داخلي لكل الموظفين (userId فارغ) — يظهر في الإشعارات وعدّاد الطلبات */
export function notifyNewLead(
  prisma: PrismaService,
  lead: { id: string; tenantId: string; customerId: string; requestType?: string | null },
  parts: Array<string | null | undefined>,
) {
  const label = lead.requestType ? LEAD_REQUEST_TYPES[lead.requestType as LeadRequestType] : null;
  return prisma.notification
    .create({
      data: {
        tenantId: lead.tenantId,
        channel: 'inapp',
        templateKey: 'new_lead',
        eventType: 'new_lead',
        status: 'sent',
        sentAt: new Date(),
        customerId: lead.customerId,
        payload: {
          leadId: lead.id,
          requestType: lead.requestType ?? null,
          message: [label, ...parts].filter(Boolean).join(' — '),
        },
      },
    })
    .catch(() => undefined);
}
