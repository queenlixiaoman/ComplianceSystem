import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';

@Injectable()
export class SubscriptionService {
  constructor(private prisma: PrismaService) {}

  async getCurrent(companyId: number) {
    const subscription = await this.prisma.subscription.findUnique({
      where: { companyId },
      include: {
        plan: true,
        company: {
          include: {
            _count: { select: { stores: true, users: true } },
          },
        },
      },
    });

    if (!subscription) {
      throw new NotFoundException('订阅信息不存在');
    }

    return {
      id: subscription.id,
      plan: subscription.planId,
      planName: subscription.plan.name,
      price: subscription.plan.price,
      maxStores: subscription.plan.maxStores,
      maxUsers: subscription.plan.maxUsers,
      usedStores: subscription.company._count.stores,
      usedUsers: subscription.company._count.users,
      startAt: subscription.startAt,
      expireAt: subscription.expireAt,
      status: subscription.status,
      autoRenew: subscription.autoRenew,
    };
  }

  async getPlans() {
    return this.prisma.plan.findMany({
      where: { status: 'active' },
      orderBy: { sort: 'asc' },
    });
  }

  async createOrder(companyId: number, data: any) {
    const { plan, duration } = data;

    const planInfo = await this.prisma.plan.findUnique({ where: { id: plan } });
    if (!planInfo) {
      throw new NotFoundException('套餐不存在');
    }

    const amount = Number(planInfo.price) * (duration / 12);
    const orderId = `${Date.now()}${Math.random().toString().slice(2, 6)}`;

    // 创建支付记录
    const subscription = await this.prisma.subscription.findUnique({
      where: { companyId },
    });

    if (subscription) {
      await this.prisma.payment.create({
        data: {
          subscriptionId: subscription.id,
          orderId,
          amount,
        },
      });
    }

    // TODO: 调用微信支付API生成支付参数
    const payParams = {
      timeStamp: Math.floor(Date.now() / 1000).toString(),
      nonceStr: Math.random().toString(36).slice(2),
      package: `prepay_id=wx${Date.now()}`,
      signType: 'RSA',
      paySign: 'mock_sign',
    };

    return { orderId, amount, payParams };
  }

  async getOrder(orderId: string) {
    const payment = await this.prisma.payment.findUnique({
      where: { orderId },
    });

    if (!payment) {
      throw new NotFoundException('订单不存在');
    }

    return payment;
  }

  async handlePaymentNotify(data: any) {
    // 微信支付回调处理
    // TODO: 验证签名、更新订阅状态
    const { orderId, transactionId } = data;

    const payment = await this.prisma.payment.findUnique({
      where: { orderId },
      include: { subscription: true },
    });

    if (payment && payment.status === 'pending') {
      await this.prisma.$transaction([
        this.prisma.payment.update({
          where: { orderId },
          data: {
            status: 'paid',
            transactionId,
            paidAt: new Date(),
          },
        }),
        this.prisma.subscription.update({
          where: { id: payment.subscriptionId },
          data: {
            status: 'active',
            expireAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // +1年
          },
        }),
      ]);
    }

    return { success: true };
  }
}
