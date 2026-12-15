import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // CORS для Angular (порт 4200)
  app.enableCors({
    origin: [
      'http://localhost:4200',
      'https://ваш-сайт.netlify.app', // замените после деплоя
    ],
    credentials: true,
  });

  const port = process.env.PORT || 3000;
  await app.listen(port);
  console.log('🚀 NestJS running on http://localhost:3000');
}
bootstrap();
