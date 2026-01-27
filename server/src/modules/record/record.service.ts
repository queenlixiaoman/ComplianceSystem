import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';

@Injectable()
export class RecordService {
  constructor(private prisma: PrismaService) {}

  async findAll(companyId: number, storeId: number | null, query: any) {
    const { startDate, endDate, type, page = 1, pageSize = 20 } = query;

    const where: any = {
      store: {
        companyId: companyId
      }
    };
    if (storeId) where.storeId = Number(storeId);
    if (startDate && endDate) {
      where.submittedAt = {
        gte: new Date(startDate),
        lte: new Date(endDate),
      };
    }

    const [list, total] = await Promise.all([
      this.prisma.inspection.findMany({
        where,
        skip: (Number(page) - 1) * Number(pageSize),
        take: Number(pageSize),
        orderBy: { submittedAt: 'desc' },
        include: {
          user: { select: { name: true } },
          store: { select: { name: true } },
        },
      }),
      this.prisma.inspection.count({ where }),
    ]);

    return { list, total, page: Number(page), pageSize: Number(pageSize) };
  }

  async findOne(id: number) {
    return this.prisma.inspection.findUnique({
      where: { id },
      include: {
        user: { select: { name: true } },
        store: { select: { name: true } },
        items: true,
      },
    });
  }

  async exportPdf(companyId: number, storeId: number | null, query: any) {
    // TODO: 实现PDF导出
    // 这里返回模拟的导出URL
    return { url: `https://oss.example.com/records/export_${Date.now()}.pdf` };
  }

  async exportExcel(companyId: number, storeId: number | null, query: any) {
    // TODO: 实现Excel导出
    return { url: `https://oss.example.com/records/export_${Date.now()}.xlsx` };
  }
}
