import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';

import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.useGlobalPipes(new ValidationPipe({ //para usar la validacion que se le indique al controller de forma global, con esto no tengo que usar @UsePipes en cada metodo de un controller
    whitelist: true, //este whitelist se usa para que si envio un request y envio un parametro que no esta especificado en el DTO no me tome ese parametro, basicamente lo elimina del request y solo deja lo que especifique
  }));

  const config = new DocumentBuilder()
    .setTitle('Cats example')
    .setDescription('The cats API description')
    .setVersion('1.0')
    .addTag('cats')
    .build();
  const documentFactory = () => SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, documentFactory);

  app.enableCors(); //para que permita acceder desde navegador sin error de cors
  
  // app.enableCors({ //este es util si quiero especificarle de donde es el origin para que me deje acceder
  //   origin: 'https://docs.nestjs.com/'
  // });
  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();



//***************
// si QUIERO GENERAR DOCMENTACION PARA REST API ETC INSTALA SWAGGER Y CONFIGURARLO, ponemos el codigo que config que se ve arriba
//Luego de eso tenemos que usar decoradores, en el controlador etc que necesitemos la DOCUMENTACION, asi se agrupan en secciones

//para acceder a la documentacion, entramos a localhost:3000/api

// ************** */


//*********
//Si voy a una nueva pantalla como about:blank
//PONGO fecth('') y pongo una url cualquiera, como tengo los cors habilitados, puedo acceder a esa url sin problemas
// ********** */