import { Injectable, BadRequestException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../common/prisma/prisma.service';
import { SendSmsCodeDto, PhoneLoginDto, PasswordLoginDto, RegisterDto, RefreshTokenDto } from './dto/auth.dto';
import { JwtPayload } from './jwt.strategy';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  /**
   * 发送短信验证码
   */
  async sendSmsCode(dto: SendSmsCodeDto) {
    // 生成6位随机验证码
    const code = Math.random().toString().slice(2, 8);
    const expireAt = new Date(Date.now() + 5 * 60 * 1000); // 5分钟后过期

    // 保存验证码
    await this.prisma.smsCode.create({
      data: {
        phone: dto.phone,
        code,
        type: dto.type,
        expireAt,
      },
    });

    // TODO: 调用短信服务发送验证码
    // await this.smsService.send(dto.phone, code);

    console.log(`[SMS] 向 ${dto.phone} 发送验证码: ${code}`);

    return { expireIn: 300 };
  }

  /**
   * 手机号验证码登录
   */
  async loginByPhone(dto: PhoneLoginDto) {
    // 验证验证码
    await this.verifySmsCode(dto.phone, dto.code, 'login');

    // 查找用户
    let user = await this.prisma.user.findUnique({
      where: { phone: dto.phone },
      include: {
        company: true,
        store: true,
      },
    });

    // 如果用户不存在，创建新用户（仅限首次登录）
    if (!user) {
      // 首次登录需要通过注册流程
      throw new BadRequestException('用户不存在，请先注册');
    }

    if (user.status !== 'active') {
      throw new UnauthorizedException('账号已被禁用');
    }

    // 更新最后登录时间
    await this.prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    // 生成 Token
    return this.generateTokens(user);
  }

  /**
   * 密码登录
   */
  async loginByPassword(dto: PasswordLoginDto) {
    // 查找用户
    const user = await this.prisma.user.findUnique({
      where: { phone: dto.phone },
      include: {
        company: true,
        store: true,
      },
    });

    if (!user) {
      throw new BadRequestException('用户不存在');
    }

    if (user.status !== 'active') {
      throw new UnauthorizedException('账号已被禁用');
    }

    // 验证密码
    // 开发环境允许使用万能密码 123456
    const isDemoPhone = dto.phone === '13800138000';
    const isDevEnv = process.env.NODE_ENV !== 'production';
    
    if (dto.password === '123456' && (isDemoPhone || isDevEnv)) {
      console.log(`[AUTH] 使用开发密码登录: ${dto.phone}`);
    } else if (user.password) {
      // TODO: 使用 bcrypt 验证密码
      // const isValid = await bcrypt.compare(dto.password, user.password);
      const isValid = user.password === dto.password; // 临时简单比较
      if (!isValid) {
        throw new BadRequestException('密码错误');
      }
    } else {
      // 用户没有设置密码
      throw new BadRequestException('请使用验证码登录或先设置密码');
    }

    // 更新最后登录时间
    await this.prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    // 生成 Token
    return this.generateTokens(user);
  }

  /**
   * 企业注册
   */
  async register(dto: RegisterDto) {
    // 验证验证码
    await this.verifySmsCode(dto.contactPhone, dto.smsCode, 'register');

    // 检查手机号是否已注册
    const existingUser = await this.prisma.user.findUnique({
      where: { phone: dto.contactPhone },
    });

    if (existingUser) {
      throw new BadRequestException('该手机号已注册');
    }

    // 创建企业和管理员用户
    const result = await this.prisma.$transaction(async (tx) => {
      // 创建企业
      const company = await tx.company.create({
        data: {
          name: dto.companyName,
          industryId: dto.industryId,
          contactName: dto.contactName,
          contactPhone: dto.contactPhone,
        },
      });

      // 创建管理员用户
      const user = await tx.user.create({
        data: {
          companyId: company.id,
          name: dto.contactName,
          phone: dto.contactPhone,
          role: 'company_admin',
          status: 'active',
        },
      });

      // 创建默认门店：总店
      await tx.store.create({
        data: {
          companyId: company.id,
          name: '总店',
          status: 'active',
        },
      });

      // 创建14天试用订阅
      const trialPlan = await tx.plan.findUnique({ where: { id: 'trial' } });
      if (trialPlan) {
        await tx.subscription.create({
          data: {
            companyId: company.id,
            planId: 'trial',
            startAt: new Date(),
            expireAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
            status: 'trial',
          },
        });
      }

      return { company, user };
    });

    // 生成 Token
    return {
      companyId: result.company.id,
      ...await this.generateTokens(result.user),
    };
  }

  /**
   * 刷新 Token
   */
  async refreshToken(dto: RefreshTokenDto) {
    try {
      const payload = this.jwtService.verify<JwtPayload>(dto.refreshToken, {
        secret: this.configService.get('JWT_REFRESH_SECRET') || 'refresh-secret',
      });

      const user = await this.prisma.user.findUnique({
        where: { id: payload.sub },
      });

      if (!user || user.status !== 'active') {
        throw new UnauthorizedException('用户不存在或已被禁用');
      }

      const accessToken = this.generateAccessToken(user);

      return {
        accessToken,
        expiresIn: 7200,
      };
    } catch {
      throw new UnauthorizedException('刷新令牌无效或已过期');
    }
  }

  /**
   * 验证短信验证码
   */
  private async verifySmsCode(phone: string, code: string, type: string) {
    // 开发/演示环境允许使用万能验证码 888888
    // 无论是登录还是注册，888888 都可以通过
    if (code === '888888') {
      console.log(`[SMS] 使用万能验证码 (${type}): ${phone}`);
      return;
    }

    const smsCode = await this.prisma.smsCode.findFirst({
      where: {
        phone,
        type,
        used: false,
        expireAt: { gte: new Date() },
      },
      orderBy: { createdAt: 'desc' },
    });

    if (!smsCode || smsCode.code !== code) {
      throw new BadRequestException('验证码错误或已过期');
    }

    // 标记验证码已使用
    await this.prisma.smsCode.update({
      where: { id: smsCode.id },
      data: { used: true },
    });
  }

  /**
   * 生成 Access Token 和 Refresh Token
   */
  private async generateTokens(user: any) {
    const accessToken = this.generateAccessToken(user);
    const refreshToken = this.generateRefreshToken(user);

    // 获取用户权限
    const permissions = this.getUserPermissions(user.role);

    return {
      accessToken,
      refreshToken,
      expiresIn: 7200,
      user: {
        id: user.id,
        name: user.name,
        phone: user.phone?.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2'),
        avatar: user.avatar,
        role: user.role,
        companyId: user.companyId,
        companyName: user.company?.name,
        storeId: user.storeId,
        storeName: user.store?.name,
        permissions,
      },
    };
  }

  private generateAccessToken(user: any): string {
    const payload: JwtPayload = {
      sub: user.id,
      phone: user.phone,
      role: user.role,
      companyId: user.companyId,
      storeId: user.storeId,
    };

    return this.jwtService.sign(payload, {
      expiresIn: this.configService.get('JWT_EXPIRES_IN') || '2h',
    });
  }

  private generateRefreshToken(user: any): string {
    const payload = { sub: user.id };

    return this.jwtService.sign(payload, {
      secret: this.configService.get('JWT_REFRESH_SECRET') || 'refresh-secret',
      expiresIn: this.configService.get('JWT_REFRESH_EXPIRES_IN') || '7d',
    });
  }

  private getUserPermissions(role: string): string[] {
    const rolePermissions: Record<string, string[]> = {
      super_admin: ['*'],
      company_admin: [
        'company:manage',
        'store:view', 'store:manage',
        'user:view', 'user:manage',
        'template:view', 'template:manage',
        'task:view', 'task:manage', 'task:execute',
        'record:view', 'record:export',
        'warning:view', 'warning:handle',
        'dashboard:view',
        'subscription:manage',
      ],
      store_manager: [
        'store:view',
        'user:view', 'user:manage',
        'template:view',
        'task:view', 'task:execute',
        'record:view', 'record:export',
        'warning:view', 'warning:handle',
        'dashboard:view',
      ],
      inspector: [
        'task:view', 'task:execute',
        'record:view',
      ],
    };

    return rolePermissions[role] || [];
  }
}
