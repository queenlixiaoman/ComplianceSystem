import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { DashboardService } from './dashboard.service';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { Permissions } from '../../common/decorators/permissions.decorator';

@ApiTags('数据看板')
@ApiBearerAuth()
@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('overview')
  @UseGuards(PermissionsGuard)
  @Permissions('dashboard:view')
  @ApiOperation({ summary: '获取概览数据' })
  async getOverview(
    @CurrentUser('companyId') companyId: number,
    @CurrentUser('storeId') storeId: number,
  ) {
    const data = await this.dashboardService.getOverview(companyId, storeId);
    return { code: 0, data };
  }

  @Get('trends')
  @UseGuards(PermissionsGuard)
  @Permissions('dashboard:view')
  @ApiOperation({ summary: '获取趋势数据' })
  async getTrends(
    @CurrentUser('companyId') companyId: number,
    @CurrentUser('storeId') storeId: number,
    @Query() query: any,
  ) {
    const data = await this.dashboardService.getTrends(companyId, storeId, query);
    return { code: 0, data };
  }

  @Get('store-ranking')
  @UseGuards(PermissionsGuard)
  @Permissions('dashboard:view')
  @ApiOperation({ summary: '获取门店排名' })
  async getStoreRanking(@CurrentUser('companyId') companyId: number) {
    const data = await this.dashboardService.getStoreRanking(companyId);
    return { code: 0, data };
  }
}
