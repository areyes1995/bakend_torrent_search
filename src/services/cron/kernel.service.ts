import { Injectable, } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { LoggerService } from 'src/logger/logger.service';
import { TraktvService } from '../traktv/traktv.service';
import { PrismaService } from 'prisma/prisma.service';
import { JackettService } from '../jackett/jackett.api.service';

@Injectable()
export class KernelService {
  constructor(
    private readonly logger: LoggerService,
    private traktvService: TraktvService,
    public prisma: PrismaService,
    private jackettService: JackettService,
  ) {}

  @Cron(CronExpression.EVERY_HOUR)
  async add_seasons() {
    await this.traktvService.addSeasons().then((seasons) => {
      this.logger.log(JSON.stringify(seasons));
    }).catch((error) => {
      this.logger.error(error);
    });
  }
  
  @Cron(CronExpression.EVERY_30_MINUTES)
  async add_metadata() {
    await <any>this.traktvService.store_search_metadata(true).then((data) => {
      this.logger.log(JSON.stringify(data));
    }).catch((error) => {
      this.logger.error(error);
    });
  }
  
  
  @Cron(CronExpression.EVERY_30_MINUTES)
  async add_jackett_metadata() {
    // this.jackettService.addingJackettLogs();
       // jackett_results.push({
            //   title: item.name,
            //   metadata: jackettResponse.Results,
            // });
              // if (Array.isArray(results)) {
              //   jackett_result = results.map(r => {return {titles: r.Title, metadata: results} });
              //
  }

  runManually() {
    
  }
}
