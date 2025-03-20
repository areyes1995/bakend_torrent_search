import { Module } from '@nestjs/common';
import { TraktvService } from './services/traktv.service';
import { TraktvController } from './traktv.controller';
import { TraktApiService, TraktAuthService } from './services/api.traktv.service';
import { PrismaService } from 'src/services/prisma/prisma.service';

@Module({
  controllers: [TraktvController],
  providers: [TraktvService, TraktAuthService, TraktApiService, PrismaService],
})
export class TraktvModule {}
