import { Module } from '@nestjs/common';
// import { AppController } from './app.controller';
// import { AppService } from './app.service';
// import { TasksController } from './tasks/tasks.controller';
import { TasksModule } from './controllers/tasks/tasks.module';
import { ScheduleModule } from '@nestjs/schedule';
import { TraktvModule } from './controllers/traktv/traktv.module';

@Module({
  imports: [ 
    ScheduleModule.forRoot(),
    TasksModule,
    TraktvModule,
  ],
  // controllers: [TasksController],
  // providers: [AppService],
})
export class AppModule {}
//si quiero crear un recurso completo, yo sea para WEBSOCKET o para un simple REST API usa
//nest g resourse {NOMBRE}