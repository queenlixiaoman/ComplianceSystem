import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';

@Injectable()
export class DashboardService {
  constructor(private prisma: PrismaService) {}

  async getOverview(companyId: number, storeId: number | null) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);

    const where: any = {};
    if (storeId) where.storeId = storeId;

    const [todayTasks, todayCompleted, pendingWarnings, monthlyInspections] = await Promise.all([
      this.prisma.inspectionTask.count({
        where: { ...where, deadline: { gte: today, lt: tomorrow } },
      }),
      this.prisma.inspectionTask.count({
        where: { ...where, deadline: { gte: today, lt: tomorrow }, status: 'completed' },
      }),
      this.prisma.warning.count({
        where: { companyId, ...where, status: 'pending' },
      }),
      this.prisma.inspection.count({
        where: { ...where, submittedAt: { gte: monthStart } },
      }),
    ]);

    return {
      todayTasks,
      todayCompleted,
      pendingWarnings,
      monthlyCompletionRate: todayTasks > 0 ? todayCompleted / todayTasks : 1,
    };
  }

  async getTrends(companyId: number, storeId: number | null, query: any) {
    const { period = 'week' } = query;
    const days = period === 'month' ? 30 : 7;

    const dates: string[] = [];
    const completionRates: number[] = [];
    const taskCounts: number[] = [];

    for (let i = days - 1; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      date.setHours(0, 0, 0, 0);
      const nextDate = new Date(date);
      nextDate.setDate(nextDate.getDate() + 1);

      const where: any = { deadline: { gte: date, lt: nextDate } };
      if (storeId) where.storeId = storeId;

      const [total, completed] = await Promise.all([
        this.prisma.inspectionTask.count({ where }),
        this.prisma.inspectionTask.count({ where: { ...where, status: 'completed' } }),
      ]);

      dates.push(`${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')}`);
      taskCounts.push(total);
      completionRates.push(total > 0 ? Number((completed / total).toFixed(2)) : 1);
    }

    return { dates, completionRates, taskCounts };
  }

  async getStoreRanking(companyId: number) {
    const monthStart = new Date();
    monthStart.setDate(1);
    monthStart.setHours(0, 0, 0, 0);

    const stores = await this.prisma.store.findMany({
      where: { companyId, status: 'active' },
      select: { id: true, name: true },
    });

    const rankings = await Promise.all(
      stores.map(async (store) => {
        const [total, completed] = await Promise.all([
          this.prisma.inspectionTask.count({
            where: { storeId: store.id, createdAt: { gte: monthStart } },
          }),
          this.prisma.inspectionTask.count({
            where: { storeId: store.id, createdAt: { gte: monthStart }, status: 'completed' },
          }),
        ]);

        return {
          storeId: store.id,
          storeName: store.name,
          completionRate: total > 0 ? Number((completed / total).toFixed(2)) : 1,
        };
      }),
    );

    rankings.sort((a, b) => b.completionRate - a.completionRate);
    return { list: rankings.map((r, i) => ({ ...r, rank: i + 1 })) };
  }
}
