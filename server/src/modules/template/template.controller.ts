import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { TemplateService } from './template.service';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { Permissions } from '../../common/decorators/permissions.decorator';

@ApiTags('模板管理')
@ApiBearerAuth()
@Controller('templates')
export class TemplateController {
  constructor(private readonly templateService: TemplateService) {}

  @Get()
  @UseGuards(PermissionsGuard)
  @Permissions('template:view')
  @ApiOperation({ summary: '获取模板列表' })
  async findAll(@CurrentUser('companyId') companyId: number, @Query() query: any) {
    const data = await this.templateService.findAll(companyId, query);
    return { code: 0, data };
  }

  @Get(':id')
  @UseGuards(PermissionsGuard)
  @Permissions('template:view')
  @ApiOperation({ summary: '获取模板详情' })
  async findOne(@Param('id') id: string) {
    const data = await this.templateService.findOne(+id);
    return { code: 0, data };
  }

  @Post()
  @UseGuards(PermissionsGuard)
  @Permissions('template:manage')
  @ApiOperation({ summary: '创建模板' })
  async create(@CurrentUser('companyId') companyId: number, @Body() body: any) {
    const data = await this.templateService.create(companyId, body);
    return { code: 0, message: '创建成功', data };
  }

  @Put(':id')
  @UseGuards(PermissionsGuard)
  @Permissions('template:manage')
  @ApiOperation({ summary: '更新模板' })
  async update(@Param('id') id: string, @CurrentUser('companyId') companyId: number, @Body() body: any) {
    const data = await this.templateService.update(+id, companyId, body);
    return { code: 0, message: '更新成功', data };
  }

  @Delete(':id')
  @UseGuards(PermissionsGuard)
  @Permissions('template:manage')
  @ApiOperation({ summary: '删除模板' })
  async delete(@Param('id') id: string, @CurrentUser('companyId') companyId: number) {
    await this.templateService.delete(+id, companyId);
    return { code: 0, message: '删除成功' };
  }

  @Post(':id/copy')
  @UseGuards(PermissionsGuard)
  @Permissions('template:manage')
  @ApiOperation({ summary: '复制模板' })
  async copy(@Param('id') id: string, @CurrentUser('companyId') companyId: number) {
    const data = await this.templateService.copy(+id, companyId);
    return { code: 0, message: '复制成功', data };
  }
}
