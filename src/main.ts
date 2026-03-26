import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import env from '../config/env';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const { port } = env();
  await app.listen(port);

  console.log(`NestJS Gemini practice server running on http://localhost:${port}`);
}

void bootstrap();
