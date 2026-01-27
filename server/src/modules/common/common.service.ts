import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';

@Injectable()
export class CommonService {
  constructor(private prisma: PrismaService) {}

  async getIndustries() {
    return this.prisma.industry.findMany({
      where: { status: 1 },
      orderBy: { sort: 'asc' },
    });
  }

  async uploadFile(file: any) {
    // TODO: 实现文件上传到OSS
    const mockUrl = `https://oss.example.com/uploads/${Date.now()}_${file.originalname}`;
    return { url: mockUrl };
  }

  async getUploadToken() {
    // TODO: 生成OSS直传签名
    return {
      accessKeyId: 'mock_access_key',
      policy: 'mock_policy',
      signature: 'mock_signature',
      dir: 'uploads/',
      host: 'https://oss.example.com',
    };
  }
}
