import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';

@Injectable()
export class UserService {
  constructor(private prisma: PrismaService) {}

  async findAll(companyId: number, currentUser: any, query: any) {
    const { page = 1, pageSize = 20, role, storeId, keyword } = query;

    const where: any = { companyId };
    
    // 角色权限隔离：店长只能看本店人员
    if (currentUser.role === 'store_manager') {
      where.storeId = currentUser.storeId;
    } else if (storeId) {
      where.storeId = Number(storeId);
    }

    if (role) where.role = role;
    if (keyword) {
      where.OR = [
        { name: { contains: keyword } },
        { phone: { contains: keyword } },
      ];
    }

    const [list, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        skip: (Number(page) - 1) * Number(pageSize),
        take: Number(pageSize),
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
        // 如果是巡检员或店长，可以看到完整手机号以便联系，否则脱敏（可选逻辑，目前保持简单）
        phone: u.phone, 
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

  async create(companyId: number, currentUser: any, data: any) {
    // 检查手机号是否已存在
    const existing = await this.prisma.user.findUnique({
      where: { phone: data.phone },
    });

    if (existing) {
      throw new BadRequestException('该手机号已被使用');
    }

    // 权限校验：店长只能为本店添加员工
    let finalStoreId = data.storeId;
    if (currentUser.role === 'store_manager') {
      finalStoreId = currentUser.storeId;
      if (data.role === 'company_admin') {
        throw new BadRequestException('无权创建管理员账号');
      }
    }

    return this.prisma.user.create({
      data: {
        companyId,
        name: data.name,
        phone: data.phone,
        role: data.role || 'inspector',
        storeId: finalStoreId,
        status: 'active',
      },
    });
  }

  async update(id: number, companyId: number, currentUser: any, data: any) {
    const target = await this.findOne(id, companyId);

    // 权限校验：店长只能修改本店人员
    if (currentUser.role === 'store_manager' && target.storeId !== currentUser.storeId) {
      throw new BadRequestException('无权修改其他门店人员');
    }

    return this.prisma.user.update({
      where: { id },
      data: {
        name: data.name,
        role: currentUser.role === 'company_admin' ? data.role : target.role,
        storeId: currentUser.role === 'company_admin' ? data.storeId : target.storeId,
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
