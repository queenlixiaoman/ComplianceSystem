import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';

@Injectable()
export class InspectionService {
  constructor(private prisma: PrismaService) {}

  // 获取任务列表
  async getTasks(companyId: number, user: any, query: any) {
    const { status, date, page = 1, pageSize = 20 } = query;

    const where: any = {
      store: {
        companyId: companyId
      }
    };

    // 角色权限隔离
    if (user.role === 'store_manager') {
      where.storeId = user.storeId;
    } else if (user.role === 'inspector') {
      where.storeId = user.storeId;
      where.assigneeId = user.id; // 巡检员只能看自己的
    } else if (query.storeId) {
      where.storeId = Number(query.storeId);
    }

    if (status) where.status = status;
    if (date) {
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);
      where.deadline = { gte: startOfDay, lte: endOfDay };
    }

    const [list, total] = await Promise.all([
      (this.prisma.inspectionTask as any).findMany({
        where,
        skip: (Number(page) - 1) * Number(pageSize),
        take: Number(pageSize),
        orderBy: { deadline: 'asc' },
        include: { store: { select: { name: true } } }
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
  async getRecords(companyId: number, user: any, query: any) {
    const { userId, startDate, endDate, page = 1, pageSize = 20 } = query;

    const where: any = {
      store: {
        companyId: companyId
      }
    };

    // 角色权限隔离
    if (user.role === 'store_manager' || user.role === 'inspector') {
      where.storeId = user.storeId;
    } else if (query.storeId) {
      where.storeId = Number(query.storeId);
    }

    if (userId) where.userId = Number(userId);
    if (user.role === 'inspector') where.userId = user.id; // 巡检员只能看自己的记录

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

  // ============ 任务配置 (TaskConfig) ============

  async getConfigList(companyId: number, user: any, query: any) {
    const where: any = { companyId };
    
    // 角色权限隔离：店长只能看其门店相关的配置
    if (user.role === 'store_manager') {
      where.storeIds = {
        path: '$',
        array_contains: user.storeId
      };
    } else if (query.storeId) {
      where.storeIds = {
        path: '$',
        array_contains: Number(query.storeId)
      };
    }

    const list = await this.prisma.taskConfig.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        template: { select: { id: true, name: true } },
      },
    });

    return list.map(c => ({
      ...c,
      templateName: c.template?.name
    }));
  }

  async createConfig(companyId: number, data: any) {
    const config = await this.prisma.taskConfig.create({
      data: {
        companyId,
        templateId: Number(data.templateId),
        name: data.name,
        cycle: data.cycle,
        time: data.time || '09:00',
        storeIds: data.storeIds || [],
        assignType: data.assignType || 'all_staff',
        assigneeIds: data.assigneeIds || [],
        status: data.status || 'active',
      }
    });

    // 创建配置后立即尝试为今天生成任务
    await this.generateDailyTasks(companyId);

    return config;
  }

  // 核心逻辑：基于配置生成具体的执行任务
  async generateDailyTasks(companyId: number) {
    const configs = await this.prisma.taskConfig.findMany({
      where: { companyId, status: 'active' },
    });

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const createdTasks = [];

    for (const config of configs) {
      const storeIds = (config.storeIds as number[]) || [];
      if (storeIds.length === 0) continue;

      // 目前仅实现每日（daily）逻辑，其他周期可后续扩展
      if (config.cycle !== 'daily') continue;

      for (const storeId of storeIds) {
        // 检查今天是否已经生成过该任务
        const existing = await this.prisma.inspectionTask.findFirst({
          where: {
            taskConfigId: config.id,
            storeId: storeId,
            createdAt: { gte: today, lt: tomorrow }
          }
        });

        if (!existing) {
          // 决定执行人
          let assigneeId: number | null = null;
          if (config.assignType === 'store_manager') {
            const store = await this.prisma.store.findUnique({ where: { id: storeId } });
            assigneeId = store?.managerId || null;
          } else if (config.assignType === 'specific') {
            const ids = (config.assigneeIds as number[]) || [];
            assigneeId = ids[0] || null; // 简单取第一个，或后续支持更复杂的并行分配
          }

          const deadline = new Date(today);
          const [hours, minutes] = config.time.split(':').map(Number);
          deadline.setHours(hours || 23, minutes || 59, 59, 999);

          const task = await this.prisma.inspectionTask.create({
            data: {
              taskConfigId: config.id,
              storeId: storeId,
              assigneeId: assigneeId,
              title: config.name,
              templateId: config.templateId,
              status: 'pending',
              deadline: deadline,
            }
          });
          createdTasks.push(task);
        }
      }
    }

    return createdTasks;
  }

  async updateConfig(id: number, companyId: number, data: any) {
    return this.prisma.taskConfig.update({
      where: { id, companyId },
      data: {
        name: data.name,
        templateId: data.templateId ? Number(data.templateId) : undefined,
        cycle: data.cycle,
        time: data.time,
        storeIds: data.storeIds,
        status: data.status,
      }
    });
  }

  async deleteConfig(id: number, companyId: number) {
    return this.prisma.taskConfig.delete({
      where: { id, companyId }
    });
  }
}

