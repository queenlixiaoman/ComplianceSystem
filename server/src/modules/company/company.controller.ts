import { Controller, Get, Put, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { CompanyService } from './company.service';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { Permissions } from '../../common/decorators/permissions.decorator';

@ApiTags('企业管理')
@ApiBearerAuth()
@Controller('companies')
export class CompanyController {
  constructor(private readonly companyService: CompanyService) {}

  @Get('current')
  @ApiOperation({ summary: '获取当前企业信息' })
  async findCurrent(@CurrentUser('companyId') companyId: number) {
    const data = await this.companyService.findCurrent(companyId);
    return { code: 0, data };
  }

  @Put('current')
  @UseGuards(PermissionsGuard)
  @Permissions('company:manage')
  @ApiOperation({ summary: '更新企业信息' })
  async update(@CurrentUser('companyId') companyId: number, @Body() body: any) {
    const data = await this.companyService.update(companyId, body);
    return { code: 0, message: '更新成功', data };
  }
}
