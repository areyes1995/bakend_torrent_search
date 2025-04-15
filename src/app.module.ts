import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { PrismaService } from 'prisma/prisma.service';
import { LoggerService } from './logger/logger.service';
import { AuthModule } from './controllers/auth/auth.module';
import { KernelService } from './services/cron/kernel.service';
import { TasksModule } from './controllers/tasks/tasks.module';
import { TraktvService } from './services/traktv/traktv.service';
import { TraktvModule } from './controllers/traktv/traktv.module';
import { TraktApiService, TraktAuthService } from './services/traktv/api.traktv.service';
import { JackettService } from './services/jackett/jackett.api.service';
import { PuppeteerService } from './services/curl/puppeteer.service';

@Module({
  imports: [ 
    ScheduleModule.forRoot(),
    TasksModule,
    TraktvModule,
    AuthModule,
  ],
  // controllers: [TasksController],
  providers: [
    LoggerService,
    KernelService,
    TraktvService,
    TraktAuthService,
    TraktApiService,
    PrismaService,
    PuppeteerService,
    JackettService,
  ],
  exports: [
    LoggerService,
  ]
})
export class AppModule {}
//si quiero crear un recurso completo, yo sea para WEBSOCKET o para un simple REST API usa
//nest g resourse {NOMBRE}