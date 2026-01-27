import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { SubscriptionService } from './subscription.service';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { Permissions } from '../../common/decorators/permissions.decorator';
import { Public } from '../../common/decorators/public.decorator';

@ApiTags('订阅管理')
@ApiBearerAuth()
@Controller('subscriptions')
export class SubscriptionController {
  constructor(private readonly subscriptionService: SubscriptionService) {}

  @Get('current')
  @UseGuards(PermissionsGuard)
  @Permissions('subscription:manage')
  @ApiOperation({ summary: '获取当前订阅' })
  async getCurrent(@CurrentUser('companyId') companyId: number) {
    const data = await this.subscriptionService.getCurrent(companyId);
    return { code: 0, data };
  }

  @Get('plans')
  @ApiOperation({ summary: '获取套餐列表' })
  async getPlans() {
    const data = await this.subscriptionService.getPlans();
    return { code: 0, data };
  }

  @Post('orders')
  @UseGuards(PermissionsGuard)
  @Permissions('subscription:manage')
  @ApiOperation({ summary: '创建订单' })
  async createOrder(@CurrentUser('companyId') companyId: number, @Body() body: any) {
    const data = await this.subscriptionService.createOrder(companyId, body);
    return { code: 0, data };
  }

  @Get('orders/:orderId')
  @UseGuards(PermissionsGuard)
  @Permissions('subscription:manage')
  @ApiOperation({ summary: '查询订单' })
  async getOrder(@Param('orderId') orderId: string) {
    const data = await this.subscriptionService.getOrder(orderId);
    return { code: 0, data };
  }

  @Public()
  @Post('notify')
  @ApiOperation({ summary: '支付回调' })
  async handlePaymentNotify(@Body() body: any) {
    await this.subscriptionService.handlePaymentNotify(body);
    return { code: 'SUCCESS', message: '成功' };
  }
}
