import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { StoreService } from './store.service';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { Permissions } from '../../common/decorators/permissions.decorator';

@ApiTags('门店管理')
@ApiBearerAuth()
@Controller('stores')
export class StoreController {
  constructor(private readonly storeService: StoreService) {}

  @Get()
  @UseGuards(PermissionsGuard)
  @Permissions('store:view')
  @ApiOperation({ summary: '获取门店列表' })
  async findAll(@CurrentUser('companyId') companyId: number, @Query() query: any) {
    const data = await this.storeService.findAll(companyId, query);
    return { code: 0, data };
  }

  @Get(':id')
  @UseGuards(PermissionsGuard)
  @Permissions('store:view')
  @ApiOperation({ summary: '获取门店详情' })
  async findOne(@Param('id') id: string, @CurrentUser('companyId') companyId: number) {
    const data = await this.storeService.findOne(+id, companyId);
    return { code: 0, data };
  }

  @Post()
  @UseGuards(PermissionsGuard)
  @Permissions('store:manage')
  @ApiOperation({ summary: '创建门店' })
  async create(@CurrentUser('companyId') companyId: number, @Body() body: any) {
    const data = await this.storeService.create(companyId, body);
    return { code: 0, message: '创建成功', data };
  }

  @Put(':id')
  @UseGuards(PermissionsGuard)
  @Permissions('store:manage')
  @ApiOperation({ summary: '更新门店' })
  async update(@Param('id') id: string, @CurrentUser('companyId') companyId: number, @Body() body: any) {
    const data = await this.storeService.update(+id, companyId, body);
    return { code: 0, message: '更新成功', data };
  }

  @Delete(':id')
  @UseGuards(PermissionsGuard)
  @Permissions('store:manage')
  @ApiOperation({ summary: '删除门店' })
  async delete(@Param('id') id: string, @CurrentUser('companyId') companyId: number) {
    await this.storeService.delete(+id, companyId);
    return { code: 0, message: '删除成功' };
  }
}
