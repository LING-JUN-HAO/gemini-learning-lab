import { Body, Controller, Post } from '@nestjs/common';
import { BmiService } from './bmi.service';

@Controller('bmi')
export class BmiController {
  constructor(private readonly bmiService: BmiService) {}

  @Post('chat')
  async chat(@Body('message') message: string) {
    return this.bmiService.chat(message);
  }
}
