import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';

// @Global: 한 번 import하면 모든 모듈에서 PrismaService 주입 가능.
@Global()
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}
