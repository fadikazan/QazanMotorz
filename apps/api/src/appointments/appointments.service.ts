import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { getTenantId, paginate, paginatedMeta } from '../common/helpers';
import { CreateAppointmentDto, UpdateAppointmentStatusDto } from './dto/appointment.dto';

@Injectable()
export class AppointmentsService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateAppointmentDto) {
    const tenantId = await getTenantId(this.prisma);
    return this.prisma.appointment.create({
      data: {
        tenantId,
        branchId: dto.branchId,
        carId: dto.carId,
        customerId: dto.customerId,
        scheduledAt: new Date(dto.scheduledAt),
        notes: dto.notes,
        status: 'requested',
      },
      include: { car: { include: { make: true, model: true } }, customer: true, branch: true },
    });
  }

  async list(page = 1, limit = 20, status?: string) {
    const tenantId = await getTenantId(this.prisma);
    const { skip, take, page: p, limit: l } = paginate(page, limit);
    const where = { tenantId, ...(status && { status: status as never }) };
    const [data, total] = await Promise.all([
      this.prisma.appointment.findMany({
        where,
        skip,
        take,
        orderBy: { scheduledAt: 'asc' },
        include: { car: true, customer: true, branch: true },
      }),
      this.prisma.appointment.count({ where }),
    ]);
    return { data, meta: paginatedMeta(total, p, l) };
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
