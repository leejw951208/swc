import { Controller, Get } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AppService } from './app.service';

@Controller()
export class AppController {
  constructor(
    private readonly appService: AppService,
    private readonly prisma: PrismaService,
  ) {}

  @Get()
  getData() {
    return this.appService.getData();
  }

  // DB 왕복으로 Prisma 연결을 확인하는 헬스 체크.
  // privacy 고려: 카운트 등 데이터는 노출하지 않고 연결 상태만 반환.
  @Get('health')
  async health(): Promise<{ status: 'ok'; db: 'up' }> {
    await this.prisma.user.count();
    return { status: 'ok', db: 'up' };
  }
}
