import { Controller, Get, Put, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { WarningService } from './warning.service';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { Permissions } from '../../common/decorators/permissions.decorator';

@ApiTags('预警管理')
@ApiBearerAuth()
@Controller('warnings')
export class WarningController {
  constructor(private readonly warningService: WarningService) {}

  @Get()
  @UseGuards(PermissionsGuard)
  @Permissions('warning:view')
  @ApiOperation({ summary: '获取预警列表' })
  async findAll(
    @CurrentUser('companyId') companyId: number,
    @CurrentUser('storeId') storeId: number,
    @Query() query: any,
  ) {
    const data = await this.warningService.findAll(companyId, storeId, query);
    return { code: 0, data };
  }

  @Get('stats')
  @UseGuards(PermissionsGuard)
  @Permissions('warning:view')
  @ApiOperation({ summary: '获取预警统计' })
  async getStats(
    @CurrentUser('companyId') companyId: number,
    @CurrentUser('storeId') storeId: number,
  ) {
    const data = await this.warningService.getStats(companyId, storeId);
    return { code: 0, data };
  }

  @Get(':id')
  @UseGuards(PermissionsGuard)
  @Permissions('warning:view')
  @ApiOperation({ summary: '获取预警详情' })
  async findOne(@Param('id') id: string) {
    const data = await this.warningService.findOne(+id);
    return { code: 0, data };
  }

  @Put(':id/handle')
  @UseGuards(PermissionsGuard)
  @Permissions('warning:handle')
  @ApiOperation({ summary: '处理预警' })
  async handle(@Param('id') id: string, @CurrentUser('id') userId: number, @Body() body: any) {
    await this.warningService.handle(+id, userId, body);
    return { code: 0, message: '处理成功' };
  }
}
