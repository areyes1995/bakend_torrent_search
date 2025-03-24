import { Module } from '@nestjs/common';
import { TraktvService } from './services/traktv.service';
import { TraktvController } from './traktv.controller';
import { TraktApiService, TraktAuthService } from '../../services/traktv/api.traktv.service';
import { PrismaService } from 'prisma/prisma.service';
import { JackettService } from 'src/services/jackett/jackett.api.service';

@Module({
  controllers: [TraktvController],
  providers: [
    TraktvService,
    TraktAuthService,
    TraktApiService,
    PrismaService,
    JackettService,
  ],
})
export class TraktvModule {}
