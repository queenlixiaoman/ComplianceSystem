import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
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
    @CurrentUser() user: any,
    @Query() query: any,
  ) {
    const data = await this.inspectionService.getTasks(user.companyId, user, query);
    return { code: 0, data };
  }

  // ... (getTaskDetail and submitInspection unchanged in their signatures)
  
  @Get('records')
  @UseGuards(PermissionsGuard)
  @Permissions('record:view')
  @ApiOperation({ summary: '获取巡检历史' })
  async getRecords(
    @CurrentUser() user: any,
    @Query() query: any,
  ) {
    const data = await this.inspectionService.getRecords(user.companyId, user, query);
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

  // ============ 任务配置 (TaskConfig) ============

  @Get('configs')
  @UseGuards(PermissionsGuard)
  @Permissions('task:manage')
  @ApiOperation({ summary: '获取任务配置列表' })
  async getConfigList(@CurrentUser() user: any, @Query() query: any) {
    const data = await this.inspectionService.getConfigList(user.companyId, user, query);
    return { code: 0, data };
  }

  @Post('configs')
  @UseGuards(PermissionsGuard)
  @Permissions('task:manage')
  @ApiOperation({ summary: '创建任务配置' })
  async createConfig(@CurrentUser('companyId') companyId: number, @Body() body: any) {
    const data = await this.inspectionService.createConfig(companyId, body);
    return { code: 0, message: '创建成功', data };
  }

  @Put('configs/:id')
  @UseGuards(PermissionsGuard)
  @Permissions('task:manage')
  @ApiOperation({ summary: '更新任务配置' })
  async updateConfig(@Param('id') id: string, @CurrentUser('companyId') companyId: number, @Body() body: any) {
    const data = await this.inspectionService.updateConfig(+id, companyId, body);
    return { code: 0, message: '更新成功', data };
  }

  @Delete('configs/:id')
  @UseGuards(PermissionsGuard)
  @Permissions('task:manage')
  @ApiOperation({ summary: '删除任务配置' })
  async deleteConfig(@Param('id') id: string, @CurrentUser('companyId') companyId: number) {
    await this.inspectionService.deleteConfig(+id, companyId);
    return { code: 0, message: '删除成功' };
  }

  @Post('configs/generate')
  @UseGuards(PermissionsGuard)
  @Permissions('task:manage')
  @ApiOperation({ summary: '手动生成当日任务' })
  async generateTasks(@CurrentUser('companyId') companyId: number) {
    const data = await this.inspectionService.generateDailyTasks(companyId);
    return { code: 0, message: `成功生成 ${data.length} 个任务`, data };
  }
}

