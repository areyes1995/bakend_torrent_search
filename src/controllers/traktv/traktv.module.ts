import { Module } from '@nestjs/common';
import { TraktvService } from './services/traktv.service';
import { TraktvController } from './traktv.controller';
import { TraktApiService, TraktAuthService } from './services/api.traktv.service';

@Module({
  controllers: [TraktvController],
  providers: [TraktvService, TraktAuthService, TraktApiService],
})
export class TraktvModule {}
