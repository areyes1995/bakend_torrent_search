import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
import { TasksController } from './tasks.controller';
import { TasksService } from './tasks.service';
import { LoggerMiddleware } from './logger/logger.middleware';
import { PrismaService } from 'src/services/prisma/prisma.service';
import { MyTestService } from './myTest.service';

@Module({
  controllers: [TasksController],
  providers: [ TasksService, MyTestService, PrismaService ]
})
// export class TasksModule {}
export class TasksModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
      // consumer.apply(LoggerMiddleware).forRoutes('user') //user seria una ruta, cualquier ruta que queramos especificar
      consumer.apply(LoggerMiddleware).forRoutes(
        // {path: '/user', method: RequestMethod.GET },
        // {path: '/user', method: RequestMethod.POST }
      ).apply().forRoutes( //puedo usar todas las que necesite.
        // {path: '/greet', method: RequestMethod.GET },
      );
  }
}
