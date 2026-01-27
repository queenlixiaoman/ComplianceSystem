import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';

@Injectable()
export class TemplateService {
  constructor(private prisma: PrismaService) {}

  async findAll(companyId: number, query: any) {
    const { type, industryId } = query;

    const where: any = {
      OR: [
        { companyId: null, type: 'system' }, // 系统模板
        { companyId }, // 企业自定义模板
      ],
    };

    if (type) where.type = type;
    if (industryId) where.industryId = Number(industryId);

    const list = await this.prisma.template.findMany({
      where,
      orderBy: [{ type: 'asc' }, { createdAt: 'desc' }],
      include: {
        industry: { select: { name: true } },
        categories: {
          include: {
            items: { select: { id: true } },
          },
        },
        _count: { select: { stores: true } },
      },
    });

    return {
      list: list.map((t) => ({
        id: t.id,
        name: t.name,
        description: t.description,
        industryId: t.industryId,
        industryName: t.industry?.name,
        type: t.type,
        itemCount: t.categories.reduce((sum, c) => sum + c.items.length, 0),
        usedCount: t._count.stores,
        createdAt: t.createdAt,
      })),
    };
  }

  async findOne(id: number) {
    const template = await this.prisma.template.findUnique({
      where: { id },
      include: {
        categories: {
          orderBy: { sort: 'asc' },
          include: {
            items: { orderBy: { sort: 'asc' } },
          },
        },
      },
    });

    if (!template) {
      throw new NotFoundException('模板不存在');
    }

    return template;
  }

  async create(companyId: number, data: any) {
    return this.prisma.template.create({
      data: {
        companyId,
        industryId: data.industryId,
        name: data.name,
        description: data.description,
        type: 'custom',
        categories: {
          create: data.categories?.map((cat: any, catIndex: number) => ({
            name: cat.name,
            icon: cat.icon,
            sort: catIndex,
            items: {
              create: cat.items?.map((item: any, itemIndex: number) => ({
                name: item.name,
                requirePhoto: item.requirePhoto || false,
                required: item.required !== false,
                sort: itemIndex,
              })),
            },
          })),
        },
      },
      include: {
        categories: { include: { items: true } },
      },
    });
  }

  async update(id: number, companyId: number, data: any) {
    const template = await this.prisma.template.findFirst({
      where: { id, companyId },
    });

    if (!template) {
      throw new NotFoundException('模板不存在或无权限修改');
    }

    // 删除旧分类和检查项
    await this.prisma.templateCategory.deleteMany({
      where: { templateId: id },
    });

    // 更新模板并重新创建分类和检查项
    return this.prisma.template.update({
      where: { id },
      data: {
        name: data.name,
        description: data.description,
        categories: {
          create: data.categories?.map((cat: any, catIndex: number) => ({
            name: cat.name,
            icon: cat.icon,
            sort: catIndex,
            items: {
              create: cat.items?.map((item: any, itemIndex: number) => ({
                name: item.name,
                requirePhoto: item.requirePhoto || false,
                required: item.required !== false,
                sort: itemIndex,
              })),
            },
          })),
        },
      },
    });
  }

  async delete(id: number, companyId: number) {
    const template = await this.prisma.template.findFirst({
      where: { id, companyId, type: 'custom' },
    });

    if (!template) {
      throw new NotFoundException('模板不存在或无权限删除');
    }

    return this.prisma.template.delete({ where: { id } });
  }

  async copy(id: number, companyId: number) {
    const source = await this.findOne(id);

    return this.create(companyId, {
      name: `${source.name} - 副本`,
      description: source.description,
      categories: source.categories.map((cat) => ({
        name: cat.name,
        icon: cat.icon,
        items: cat.items.map((item) => ({
          name: item.name,
          requirePhoto: item.requirePhoto,
          required: item.required,
        })),
      })),
    });
  }
}
