import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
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
      status: { not: 'deleted' },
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
        taskConfigs: {
          where: { status: 'active' },
          select: { storeIds: true }
        }
      },
    });

    return {
      list: list.map((t) => {
        // 计算唯一门店数
        const storeIdSet = new Set<number>();
        t.taskConfigs.forEach(config => {
          const ids = (config.storeIds as number[]) || [];
          ids.forEach(id => storeIdSet.add(id));
        });

        return {
          id: t.id,
          name: t.name,
          description: t.description,
          industryId: t.industryId,
          industryName: t.industry?.name,
          type: t.type,
          itemCount: t.categories.reduce((sum, c) => sum + c.items.length, 0),
          usedCount: storeIdSet.size,
          createdAt: t.createdAt,
        };
      }),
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
    // 1. 检查自定义模板数量限制 (最多5个)
    const count = await this.prisma.template.count({
      where: { companyId, type: 'custom' },
    });
    if (count >= 5) {
      throw new BadRequestException('自定义模板数量已达上限（最多5个）');
    }

    // 2. 检查名称是否重复
    const existing = await this.prisma.template.findFirst({
      where: {
        companyId,
        name: data.name,
        status: { not: 'deleted' },
      },
    });
    if (existing) {
      throw new BadRequestException('模板名称已存在');
    }

    return this.prisma.template.create({
      data: {
        companyId,
        industryId: data.industryId ? Number(data.industryId) : null,
        name: data.name,
        description: data.description,
        type: 'custom',
        categories: {
          create: data.categories?.map((cat: any, catIndex: number) => ({
            name: cat.name,
            icon: cat.icon || '📋',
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
      throw new NotFoundException('模板不存在或无权限修改（系统模板不可编辑）');
    }

    // 检查名称是否与其他模板重复
    const existing = await this.prisma.template.findFirst({
      where: {
        companyId,
        name: data.name,
        id: { not: id },
        status: { not: 'deleted' },
      },
    });
    if (existing) {
      throw new BadRequestException('模板名称已存在');
    }

    // 删除旧分类和检查项
    console.log(`Updating template ${id}, deleting old categories...`);
    await this.prisma.templateCategory.deleteMany({
      where: { templateId: id },
    });

    console.log(`Creating new categories/items:`, JSON.stringify(data.categories));
    // 更新模板并重新创建分类和检查项
    return this.prisma.template.update({
      where: { id },
      data: {
        name: data.name,
        description: data.description,
        categories: {
          create: data.categories?.map((cat: any, catIndex: number) => ({
            name: cat.name,
            icon: cat.icon || '📋',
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
      throw new NotFoundException('模板不存在或无权限删除（系统模板不可删除）');
    }

    return this.prisma.template.delete({ where: { id } });
  }


  async copy(id: number, companyId: number) {
    const source = await this.findOne(id);
    let newName = `${source.name} - 副本`;
    
    // 检查名称是否重复，如果重复则加时间戳或后缀
    const existing = await this.prisma.template.findFirst({
      where: { companyId, name: newName, status: { not: 'deleted' } }
    });
    
    if (existing) {
      newName = `${source.name} - 副本(${new Date().getTime().toString().slice(-4)})`;
    }

    return this.create(companyId, {
      name: newName,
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
