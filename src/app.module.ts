import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import env from '../config/env';
import { BmiModule } from './bmi/bmi.module';
import { GeminiModule } from './gemini/gemini.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
      load: [env],
    }),
    BmiModule,
    GeminiModule,
  ],
})
export class AppModule {}
