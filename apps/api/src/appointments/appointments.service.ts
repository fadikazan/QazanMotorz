import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { getTenantId, paginate, paginatedMeta } from '../common/helpers';
import { publicShowroomService } from '../cars/showroom-service';
import { CreateAppointmentDto, UpdateAppointmentStatusDto } from './dto/appointment.dto';

@Injectable()
export class AppointmentsService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateAppointmentDto) {
    const tenantId = await getTenantId(this.prisma);
    const car = await this.prisma.car.findFirst({
      where: { id: dto.carId, deletedAt: null },
      include: { branch: true },
    });
    if (!car) throw new NotFoundException('Car not found');
    if (publicShowroomService(car.showroomService, car.branch) === 'free') {
      throw new BadRequestException('معاينة هذه السيارة تُنسّق مع المعرض مباشرة');
    }
    const appointment = await this.prisma.appointment.create({
      data: {
        tenantId,
        branchId: dto.branchId ?? car.branchId,
        carId: dto.carId,
        customerId: dto.customerId,
        scheduledAt: new Date(dto.scheduledAt),
        notes: dto.notes,
        status: 'requested',
      },
      include: { car: { include: { make: true, model: true } }, customer: true, branch: true },
    });

    await this.linkProspectLead(tenantId, appointment);

    return appointment;
  }

  /** كل حجز معاينة يصبح زبوناً محتملاً في شاشة المتابعة */
  private async linkProspectLead(
    tenantId: string,
    appointment: { id: string; carId: string; customerId: string; scheduledAt: Date },
  ) {
    const note = `حجز معاينة — ${appointment.scheduledAt.toISOString()}`;
    const existing = await this.prisma.lead.findFirst({
      where: {
        tenantId,
        customerId: appointment.customerId,
        deletedAt: null,
        stage: { notIn: ['won', 'lost'] as never[] },
      },
      orderBy: { updatedAt: 'desc' },
    });

    if (existing) {
      await this.prisma.lead.update({
        where: { id: existing.id },
        data: {
          carId: appointment.carId,
          interestLevel: 'hot',
          interestNote: note,
          nextFollowupAt: appointment.scheduledAt,
        },
      });
      return;
    }

    await this.prisma.lead.create({
      data: {
        tenantId,
        customerId: appointment.customerId,
        carId: appointment.carId,
        source: 'website',
        stage: 'new',
        interestLevel: 'hot',
        interestNote: note,
        nextFollowupAt: appointment.scheduledAt,
      },
    });
  }

  async list(page = 1, limit = 20, status?: string) {
    const tenantId = await getTenantId(this.prisma);
    const { skip, take, page: p, limit: l } = paginate(page, limit);
    const where = { tenantId, ...(status && { status: status as never }) };
    const [data, total, pendingCount] = await Promise.all([
      this.prisma.appointment.findMany({
        where,
        skip,
        take,
        // الأحدث حجزاً أولاً حتى لا تُخفي المواعيد القديمة الطلبات الجديدة
        orderBy: [{ createdAt: 'desc' }, { scheduledAt: 'asc' }],
        include: { car: { include: { make: true, model: true } }, customer: true, branch: true },
      }),
      this.prisma.appointment.count({ where }),
      this.prisma.appointment.count({ where: { tenantId, status: 'requested' as never } }),
    ]);
    return { data, meta: { ...paginatedMeta(total, p, l), pendingCount } };
  }

  async updateStatus(id: string, dto: UpdateAppointmentStatusDto) {
    const appt = await this.prisma.appointment.findUnique({ where: { id } });
    if (!appt) throw new NotFoundException('Appointment not found');
    return this.prisma.appointment.update({
      where: { id },
      data: { status: dto.status as never },
    });
  }
}
