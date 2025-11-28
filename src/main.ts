import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import cookieParser from 'cookie-parser';
import { join } from 'path';
import { NestExpressApplication } from '@nestjs/platform-express';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  app.useGlobalPipes(new ValidationPipe({ whitelist: true }));
  app.setGlobalPrefix("api");

  // Cookie parser
  app.use(cookieParser());

  // file upload multer
  app.useStaticAssets(join(__dirname, "..", "uploads"), {
    prefix: "/uploads/"
  })

  // CORS sozlamasi
  app.enableCors({
    origin: 'http://localhost:5173',
    credentials: true, // cookie yuborish uchun
  });

  await app.listen(process.env.PORT ?? 3333);
}
bootstrap();
