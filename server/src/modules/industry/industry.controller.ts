import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { IndustryService } from './industry.service';

@ApiTags('公共接口')
@Controller('industries')
export class IndustryController {
  constructor(private readonly industryService: IndustryService) {}

  @Get()
  @ApiOperation({ summary: '获取行业列表' })
  async findAll() {
    const data = await this.industryService.findAll();
    return { code: 0, data };
  }
}
