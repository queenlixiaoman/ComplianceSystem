import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { RecordService } from './record.service';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { Permissions } from '../../common/decorators/permissions.decorator';

@ApiTags('台账管理')
@ApiBearerAuth()
@Controller('records')
export class RecordController {
  constructor(private readonly recordService: RecordService) {}

  @Get()
  @UseGuards(PermissionsGuard)
  @Permissions('record:view')
  @ApiOperation({ summary: '获取台账列表' })
  async findAll(
    @CurrentUser('companyId') companyId: number,
    @CurrentUser('storeId') storeId: number,
    @Query() query: any,
  ) {
    const data = await this.recordService.findAll(companyId, storeId, query);
    return { code: 0, data };
  }

  @Get('export/pdf')
  @UseGuards(PermissionsGuard)
  @Permissions('record:export')
  @ApiOperation({ summary: '导出PDF' })
  async exportPdf(
    @CurrentUser('companyId') companyId: number,
    @CurrentUser('storeId') storeId: number,
    @Query() query: any,
  ) {
    const data = await this.recordService.exportPdf(companyId, storeId, query);
    return { code: 0, data };
  }

  @Get('export/excel')
  @UseGuards(PermissionsGuard)
  @Permissions('record:export')
  @ApiOperation({ summary: '导出Excel' })
  async exportExcel(
    @CurrentUser('companyId') companyId: number,
    @CurrentUser('storeId') storeId: number,
    @Query() query: any,
  ) {
    const data = await this.recordService.exportExcel(companyId, storeId, query);
    return { code: 0, data };
  }

  @Get(':id')
  @UseGuards(PermissionsGuard)
  @Permissions('record:view')
  @ApiOperation({ summary: '获取台账详情' })
  async findOne(@Param('id') id: string) {
    const data = await this.recordService.findOne(+id);
    return { code: 0, data };
  }
}
