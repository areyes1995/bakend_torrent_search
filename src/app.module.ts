import { Module } from '@nestjs/common';
// import { AppController } from './app.controller';
// import { AppService } from './app.service';
// import { TasksController } from './tasks/tasks.controller';
import { TasksModule } from './tasks/tasks.module';

@Module({
  imports: [ TasksModule ],
  // controllers: [TasksController],
  // providers: [AppService],
})
export class AppModule {}
//si quiero crear un recurso completo, yo sea para WEBSOCKET o para un simple REST API usa
//nest g resourse {NOMBRE}