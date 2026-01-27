import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { UserService } from './user.service';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { Permissions } from '../../common/decorators/permissions.decorator';

@ApiTags('用户管理')
@ApiBearerAuth()
@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get()
  @UseGuards(PermissionsGuard)
  @Permissions('user:view')
  @ApiOperation({ summary: '获取用户列表' })
  async findAll(@CurrentUser('companyId') companyId: number, @Query() query: any) {
    const data = await this.userService.findAll(companyId, query);
    return { code: 0, data };
  }

  @Get('me')
  @ApiOperation({ summary: '获取当前用户信息' })
  async getMe(@CurrentUser('id') userId: number) {
    const data = await this.userService.getMe(userId);
    return { code: 0, data };
  }

  @Put('me')
  @ApiOperation({ summary: '更新当前用户信息' })
  async updateMe(@CurrentUser('id') userId: number, @Body() body: any) {
    const data = await this.userService.updateMe(userId, body);
    return { code: 0, data };
  }

  @Get(':id')
  @UseGuards(PermissionsGuard)
  @Permissions('user:view')
  @ApiOperation({ summary: '获取用户详情' })
  async findOne(@Param('id') id: string, @CurrentUser('companyId') companyId: number) {
    const data = await this.userService.findOne(+id, companyId);
    return { code: 0, data };
  }

  @Post()
  @UseGuards(PermissionsGuard)
  @Permissions('user:manage')
  @ApiOperation({ summary: '添加用户' })
  async create(@CurrentUser('companyId') companyId: number, @Body() body: any) {
    const data = await this.userService.create(companyId, body);
    return { code: 0, message: '添加成功', data };
  }

  @Put(':id')
  @UseGuards(PermissionsGuard)
  @Permissions('user:manage')
  @ApiOperation({ summary: '更新用户' })
  async update(@Param('id') id: string, @CurrentUser('companyId') companyId: number, @Body() body: any) {
    const data = await this.userService.update(+id, companyId, body);
    return { code: 0, message: '更新成功', data };
  }

  @Put(':id/status')
  @UseGuards(PermissionsGuard)
  @Permissions('user:manage')
  @ApiOperation({ summary: '启用/禁用用户' })
  async updateStatus(@Param('id') id: string, @CurrentUser('companyId') companyId: number, @Body('status') status: string) {
    await this.userService.updateStatus(+id, companyId, status);
    return { code: 0, message: status === 'active' ? '已启用' : '已禁用' };
  }

  @Delete(':id')
  @UseGuards(PermissionsGuard)
  @Permissions('user:manage')
  @ApiOperation({ summary: '删除用户' })
  async delete(@Param('id') id: string, @CurrentUser('companyId') companyId: number) {
    await this.userService.delete(+id, companyId);
    return { code: 0, message: '删除成功' };
  }
}
