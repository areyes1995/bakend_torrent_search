import { Module } from '@nestjs/common';
import { TasksModule } from './controllers/tasks/tasks.module';
import { ScheduleModule } from '@nestjs/schedule';
import { TraktvModule } from './controllers/traktv/traktv.module';
import { AuthModule } from './controllers/auth/auth.module';

@Module({
  imports: [ 
    ScheduleModule.forRoot(),
    TasksModule,
    TraktvModule,
    AuthModule,
  ],
  // controllers: [TasksController],
  // providers: [AppService],
})
export class AppModule {}
//si quiero crear un recurso completo, yo sea para WEBSOCKET o para un simple REST API usa
//nest g resourse {NOMBRE}