import { Controller, Get } from '@nestjs/common';

@Controller()
export class AppController {
  @Get()
  getHello(): { message: string; timestamp: string } {
    return {
      message: 'CoursePlatform API is running',
      timestamp: new Date().toISOString(),
    };
  }

  @Get('health')
  health(): { status: string } {
    return { status: 'ok' };
  }
}
