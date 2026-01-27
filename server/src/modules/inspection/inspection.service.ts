import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';

@Injectable()
export class InspectionService {
  constructor(private prisma: PrismaService) {}

  // 获取任务列表
  async getTasks(companyId: number, storeId: number | null, query: any) {
    const { status, date, page = 1, pageSize = 20 } = query;

    const where: any = {
      store: {
        companyId: companyId
      }
    };
    if (storeId) where.storeId = storeId;
    if (status) where.status = status;
    if (date) {
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);
      where.deadline = { gte: startOfDay, lte: endOfDay };
    }

    const [list, total] = await Promise.all([
      this.prisma.inspectionTask.findMany({
        where,
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: { deadline: 'asc' },
      }),
      this.prisma.inspectionTask.count({ where }),
    ]);

    return { list, total, page: Number(page), pageSize: Number(pageSize) };
  }

  // 获取任务详情（含检查项）
  async getTaskDetail(taskId: number) {
    const task = await this.prisma.inspectionTask.findUnique({
      where: { id: taskId },
    });

    if (!task) throw new NotFoundException('任务不存在');

    // 获取模板检查项
    const template = await this.prisma.template.findUnique({
      where: { id: task.templateId },
      include: {
        categories: {
          orderBy: { sort: 'asc' },
          include: {
            items: { orderBy: { sort: 'asc' } },
          },
        },
      },
    });

    return { ...task, categories: template?.categories || [] };
  }

  // 提交巡检记录
  async submitInspection(userId: number, data: any) {
    const { taskId, storeId, items, signature, location } = data;

    // 统计合格/不合格
    const passedItems = items.filter((i: any) => i.passed).length;
    const failedItems = items.filter((i: any) => !i.passed).length;

    // 创建巡检记录
    const inspection = await this.prisma.inspection.create({
      data: {
        taskConfigId: data.taskConfigId,
        storeId,
        userId,
        templateId: data.templateId,
        totalItems: items.length,
        passedItems,
        failedItems,
        signature,
        latitude: location?.latitude,
        longitude: location?.longitude,
        address: location?.address,
        items: {
          create: items.map((item: any) => ({
            templateItemId: item.itemId,
            categoryName: item.categoryName || '',
            itemName: item.itemName || '',
            passed: item.passed,
            photo: item.photo,
            remark: item.remark,
          })),
        },
      },
    });

    // 更新任务状态
    if (taskId) {
      await this.prisma.inspectionTask.update({
        where: { id: taskId },
        data: { status: 'completed' },
      });
    }

    // 为不合格项创建预警
    let warningsCreated = 0;
    const failedItemsList = items.filter((i: any) => !i.passed);
    for (const failedItem of failedItemsList) {
      await this.prisma.warning.create({
        data: {
          companyId: data.companyId,
          storeId,
          type: 'inspection_failed',
          level: 'medium',
          title: `检查异常: ${failedItem.itemName}`,
          content: failedItem.remark || `检查项"${failedItem.itemName}"不合格`,
          relatedType: 'inspection',
          relatedId: inspection.id,
        },
      });
      warningsCreated++;
    }

    return { recordId: inspection.id, warningsCreated };
  }

  // 获取巡检历史
  async getRecords(companyId: number, storeId: number | null, query: any) {
    const { userId, startDate, endDate, page = 1, pageSize = 20 } = query;

    const where: any = {
      store: {
        companyId: companyId
      }
    };
    if (storeId) where.storeId = storeId;
    if (userId) where.userId = Number(userId);
    if (startDate && endDate) {
      where.submittedAt = {
        gte: new Date(startDate),
        lte: new Date(endDate),
      };
    }

    const [list, total] = await Promise.all([
      this.prisma.inspection.findMany({
        where,
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: { submittedAt: 'desc' },
        include: {
          user: { select: { id: true, name: true } },
          store: { select: { id: true, name: true } },
        },
      }),
      this.prisma.inspection.count({ where }),
    ]);

    return { list, total, page: Number(page), pageSize: Number(pageSize) };
  }

  // 获取巡检记录详情
  async getRecordDetail(id: number) {
    const record = await this.prisma.inspection.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, name: true } },
        store: { select: { id: true, name: true } },
        items: true,
      },
    });

    if (!record) throw new NotFoundException('记录不存在');
    return record;
  }
}
