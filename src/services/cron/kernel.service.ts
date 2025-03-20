import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';

@Injectable()
export class KernelService {
  private readonly logger = new Logger(KernelService.name);

  // @Cron(CronExpression.EVERY_10_SECONDS)
  handleCron() {
    this.logger.log('Ejecutando tarea programada...');
  }

  runManually() {
    this.logger.log('Ejecutando tarea manualmente...');
    this.handleCron();
  }
}
