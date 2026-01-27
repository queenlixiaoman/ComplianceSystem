import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';

@Injectable()
export class WarningService {
  constructor(private prisma: PrismaService) {}

  async findAll(companyId: number, storeId: number | null, query: any) {
    const { status, level, type, page = 1, pageSize = 20 } = query;

    const where: any = { companyId };
    if (storeId) where.storeId = Number(storeId);
    if (status) where.status = status;
    if (level) where.level = level;
    if (type) where.type = type;

    const [list, total] = await Promise.all([
      this.prisma.warning.findMany({
        where,
        skip: (Number(page) - 1) * Number(pageSize),
        take: Number(pageSize),
        orderBy: [{ status: 'asc' }, { createdAt: 'desc' }],
        include: {
          store: { select: { id: true, name: true } },
          handler: { select: { id: true, name: true } },
        },
      }),
      this.prisma.warning.count({ where }),
    ]);

    const typeNames: Record<string, string> = {
      task_overdue: '任务逾期',
      inspection_failed: '检查异常',
      license_expiring: '证照到期',
    };

    const levelNames: Record<string, string> = {
      high: '高',
      medium: '中',
      low: '低',
    };

    return {
      list: list.map((w) => ({
        ...w,
        typeName: typeNames[w.type] || w.type,
        levelName: levelNames[w.level] || w.level,
        storeName: w.store?.name,
      })),
      total,
      page: Number(page),
      pageSize: Number(pageSize),
    };
  }

  async findOne(id: number) {
    const warning = await this.prisma.warning.findUnique({
      where: { id },
      include: {
        store: true,
        handler: { select: { id: true, name: true } },
        inspection: { include: { items: true } },
      },
    });

    if (!warning) throw new NotFoundException('预警不存在');
    return warning;
  }

  async handle(id: number, userId: number, data: any) {
    await this.findOne(id);

    return this.prisma.warning.update({
      where: { id },
      data: {
        status: 'handled',
        handlerId: userId,
        handleResult: data.handleResult,
        handlePhotos: data.photos,
        handledAt: new Date(),
      },
    });
  }

  async getStats(companyId: number, storeId: number | null) {
    const where: any = { companyId };
    if (storeId) where.storeId = Number(storeId);

    const [pending, handled, byLevel] = await Promise.all([
      this.prisma.warning.count({ where: { ...where, status: 'pending' } }),
      this.prisma.warning.count({ where: { ...where, status: 'handled' } }),
      this.prisma.warning.groupBy({
        by: ['level'],
        where: { ...where, status: 'pending' },
        _count: true,
      }),
    ]);

    return {
      pending,
      handled,
      byLevel: {
        high: byLevel.find((b) => b.level === 'high')?._count || 0,
        medium: byLevel.find((b) => b.level === 'medium')?._count || 0,
        low: byLevel.find((b) => b.level === 'low')?._count || 0,
      },
    };
  }
}
