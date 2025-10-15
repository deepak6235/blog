import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import * as express from 'express'
import { join } from 'path';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';


async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // app.enableCors({
  //   origin: 'http://localhost:5173',
  //   credentials: true,
  // });

  app.enableCors();

  app.use('/uploads', express.static(join(process.cwd(), 'uploads')));


  app.use((req, res, next) => {
    console.log("Incoming request:", req.method, req.url);
    next();
  });

  const config = new DocumentBuilder()
  .setTitle('My API')
  .setDescription('Simple API documentation')
  .setVersion('1.0')
  .build();

const document = SwaggerModule.createDocument(app, config);
SwaggerModule.setup('api', app, document);



  await app.listen(3000);
}
bootstrap();