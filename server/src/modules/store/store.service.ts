import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';

@Injectable()
export class StoreService {
  constructor(private prisma: PrismaService) {}

  async findAll(companyId: number, query: any) {
    const { page = 1, pageSize = 20, keyword, status } = query;

    const where: any = { companyId };
    if (status) where.status = status;
    if (keyword) {
      where.OR = [
        { name: { contains: keyword } },
        { address: { contains: keyword } },
      ];
    }

    const [list, total] = await Promise.all([
      this.prisma.store.findMany({
        where,
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
        include: {
          manager: { select: { id: true, name: true } },
          template: { select: { id: true, name: true } },
        },
      }),
      this.prisma.store.count({ where }),
    ]);

    return {
      list: list.map((s) => ({
        id: s.id,
        name: s.name,
        address: s.address,
        managerId: s.managerId,
        managerName: s.manager?.name,
        templateId: s.templateId,
        templateName: s.template?.name,
        status: s.status,
        createdAt: s.createdAt,
      })),
      total,
      page: Number(page),
      pageSize: Number(pageSize),
    };
  }

  async findOne(id: number, companyId: number) {
    const store = await this.prisma.store.findFirst({
      where: { id, companyId },
      include: {
        manager: true,
        template: true,
      },
    });

    if (!store) {
      throw new NotFoundException('门店不存在');
    }

    return store;
  }

  async create(companyId: number, data: any) {
    return this.prisma.store.create({
      data: {
        companyId,
        name: data.name,
        address: data.address,
        managerId: data.managerId,
        templateId: data.templateId,
      },
    });
  }

  async update(id: number, companyId: number, data: any) {
    await this.findOne(id, companyId);
    return this.prisma.store.update({
      where: { id },
      data: {
        name: data.name,
        address: data.address,
        managerId: data.managerId,
        templateId: data.templateId,
      },
    });
  }

  async delete(id: number, companyId: number) {
    await this.findOne(id, companyId);
    return this.prisma.store.update({
      where: { id },
      data: { status: 'deleted' },
    });
  }
}
