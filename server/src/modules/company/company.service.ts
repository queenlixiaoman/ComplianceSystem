import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';

@Injectable()
export class CompanyService {
  constructor(private prisma: PrismaService) {}

  async findCurrent(companyId: number) {
    const company = await this.prisma.company.findUnique({
      where: { id: companyId },
      include: {
        industry: true,
        subscription: {
          include: { plan: true },
        },
        _count: {
          select: {
            stores: true,
            users: true,
          },
        },
      },
    });

    if (!company) {
      throw new NotFoundException('企业不存在');
    }

    return {
      id: company.id,
      name: company.name,
      industryId: company.industryId,
      industryName: company.industry.name,
      logo: company.logo,
      contactName: company.contactName,
      contactPhone: company.contactPhone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2'),
      status: company.status,
      subscription: company.subscription ? {
        plan: company.subscription.planId,
        planName: company.subscription.plan.name,
        maxStores: company.subscription.plan.maxStores,
        maxUsers: company.subscription.plan.maxUsers,
        usedStores: company._count.stores,
        usedUsers: company._count.users,
        expireAt: company.subscription.expireAt,
        status: company.subscription.status,
      } : null,
      createdAt: company.createdAt,
    };
  }

  async update(companyId: number, data: any) {
    return this.prisma.company.update({
      where: { id: companyId },
      data: {
        name: data.name,
        logo: data.logo,
      },
    });
  }
}
