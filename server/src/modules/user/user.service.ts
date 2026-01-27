import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';

@Injectable()
export class UserService {
  constructor(private prisma: PrismaService) {}

  async findAll(companyId: number, query: any) {
    const { page = 1, pageSize = 20, role, storeId, keyword } = query;

    const where: any = { companyId };
    if (role) where.role = role;
    if (storeId) where.storeId = Number(storeId);
    if (keyword) {
      where.OR = [
        { name: { contains: keyword } },
        { phone: { contains: keyword } },
      ];
    }

    const [list, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          name: true,
          phone: true,
          avatar: true,
          role: true,
          status: true,
          storeId: true,
          lastLoginAt: true,
          createdAt: true,
          store: { select: { id: true, name: true } },
        },
      }),
      this.prisma.user.count({ where }),
    ]);

    const roleName: Record<string, string> = {
      company_admin: '企业管理员',
      store_manager: '门店经理',
      inspector: '巡检员',
    };

    return {
      list: list.map((u) => ({
        ...u,
        roleName: roleName[u.role] || u.role,
        storeName: u.store?.name,
        phone: u.phone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2'),
      })),
      total,
      page: Number(page),
      pageSize: Number(pageSize),
    };
  }

  async findOne(id: number, companyId: number) {
    const user = await this.prisma.user.findFirst({
      where: { id, companyId },
      include: { store: true },
    });

    if (!user) {
      throw new NotFoundException('用户不存在');
    }

    return user;
  }

  async create(companyId: number, data: any) {
    // 检查手机号是否已存在
    const existing = await this.prisma.user.findUnique({
      where: { phone: data.phone },
    });

    if (existing) {
      throw new BadRequestException('该手机号已被使用');
    }

    return this.prisma.user.create({
      data: {
        companyId,
        name: data.name,
        phone: data.phone,
        role: data.role || 'inspector',
        storeId: data.storeId,
        status: 'active',
      },
    });
  }

  async update(id: number, companyId: number, data: any) {
    await this.findOne(id, companyId);

    return this.prisma.user.update({
      where: { id },
      data: {
        name: data.name,
        role: data.role,
        storeId: data.storeId,
      },
    });
  }

  async updateStatus(id: number, companyId: number, status: string) {
    await this.findOne(id, companyId);

    return this.prisma.user.update({
      where: { id },
      data: { status },
    });
  }

  async delete(id: number, companyId: number) {
    await this.findOne(id, companyId);

    return this.prisma.user.update({
      where: { id },
      data: { status: 'deleted' },
    });
  }

  async getMe(userId: number) {
    return this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        company: true,
        store: true,
      },
    });
  }

  async updateMe(userId: number, data: any) {
    return this.prisma.user.update({
      where: { id: userId },
      data: {
        name: data.name,
        avatar: data.avatar,
      },
    });
  }
}
