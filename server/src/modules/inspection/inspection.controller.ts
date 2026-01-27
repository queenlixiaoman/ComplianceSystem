import { Controller, Get, Post, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { InspectionService } from './inspection.service';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { Permissions } from '../../common/decorators/permissions.decorator';

@ApiTags('巡检管理')
@ApiBearerAuth()
@Controller('inspections')
export class InspectionController {
  constructor(private readonly inspectionService: InspectionService) {}

  @Get('tasks')
  @UseGuards(PermissionsGuard)
  @Permissions('task:view')
  @ApiOperation({ summary: '获取任务列表' })
  async getTasks(
    @CurrentUser('companyId') companyId: number,
    @CurrentUser('storeId') storeId: number,
    @Query() query: any,
  ) {
    const data = await this.inspectionService.getTasks(companyId, storeId, query);
    return { code: 0, data };
  }

  @Get('tasks/:id')
  @UseGuards(PermissionsGuard)
  @Permissions('task:view')
  @ApiOperation({ summary: '获取任务详情' })
  async getTaskDetail(@Param('id') id: string) {
    const data = await this.inspectionService.getTaskDetail(+id);
    return { code: 0, data };
  }

  @Post('records')
  @UseGuards(PermissionsGuard)
  @Permissions('task:execute')
  @ApiOperation({ summary: '提交巡检记录' })
  async submitInspection(
    @CurrentUser('id') userId: number,
    @CurrentUser('companyId') companyId: number,
    @Body() body: any,
  ) {
    const data = await this.inspectionService.submitInspection(userId, { ...body, companyId });
    return { code: 0, message: '提交成功', data };
  }

  @Get('records')
  @UseGuards(PermissionsGuard)
  @Permissions('record:view')
  @ApiOperation({ summary: '获取巡检历史' })
  async getRecords(
    @CurrentUser('companyId') companyId: number,
    @CurrentUser('storeId') storeId: number,
    @Query() query: any,
  ) {
    const data = await this.inspectionService.getRecords(companyId, storeId, query);
    return { code: 0, data };
  }

  @Get('records/:id')
  @UseGuards(PermissionsGuard)
  @Permissions('record:view')
  @ApiOperation({ summary: '获取巡检记录详情' })
  async getRecordDetail(@Param('id') id: string) {
    const data = await this.inspectionService.getRecordDetail(+id);
    return { code: 0, data };
  }
}
