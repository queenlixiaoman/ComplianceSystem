import { Controller, Get, Post, UseInterceptors, UploadedFile } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiConsumes } from '@nestjs/swagger';
import { CommonService } from './common.service';
import { Public } from '../../common/decorators/public.decorator';

@ApiTags('通用接口')
@Controller('common')
export class CommonController {
  constructor(private readonly commonService: CommonService) {}

  @Public()
  @Get('industries')
  @ApiOperation({ summary: '获取行业列表' })
  async getIndustries() {
    const data = await this.commonService.getIndustries();
    return { code: 0, data };
  }

  @Post('upload')
  @ApiBearerAuth()
  @ApiOperation({ summary: '上传文件' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file'))
  async uploadFile(@UploadedFile() file: any) {
    const data = await this.commonService.uploadFile(file);
    return { code: 0, data };
  }

  @Get('upload-token')
  @ApiBearerAuth()
  @ApiOperation({ summary: '获取OSS上传凭证' })
  async getUploadToken() {
    const data = await this.commonService.getUploadToken();
    return { code: 0, data };
  }
}
