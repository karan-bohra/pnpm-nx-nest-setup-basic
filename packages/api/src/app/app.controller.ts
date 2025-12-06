import { Controller, Get } from '@nestjs/common';
import { NoAuthGuard } from '../commons/decorators/no-auth-guard.decorator';
import { AppService } from './app.service';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @NoAuthGuard()
  @Get('ping')
  getData() {
    return this.appService.getData();
  }
}
