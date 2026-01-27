import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';

@Injectable()
export class IndustryService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.industry.findMany({
      where: { status: 1 },
      orderBy: { sort: 'asc' },
    });
  }
}
