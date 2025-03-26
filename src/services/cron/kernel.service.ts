import { Injectable, } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { LoggerService } from 'src/logger/logger.service';
import { TraktvService } from '../traktv/traktv.service';

@Injectable()
export class KernelService {
  constructor(private readonly logger: LoggerService, private traktvService: TraktvService,) {}

  @Cron(CronExpression.EVERY_HOUR)
  async addSeasons() {
    await this.traktvService.addSeasons().then((seasons) => {
      this.logger.log(JSON.stringify(seasons));
    }).catch((error) => {
      this.logger.error(error);
    });
  }
  
  @Cron(CronExpression.EVERY_30_MINUTES)
  async addMetadata() {
    await <any>this.traktvService.store_search_metadata(true).then((data) => {
      this.logger.log(JSON.stringify(data));
    }).catch((error) => {
      this.logger.error(error);
    });
  }

  runManually() {
    
  }
}
