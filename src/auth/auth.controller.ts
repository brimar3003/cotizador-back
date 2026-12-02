import { Body, Controller, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { LoginDto } from './login.dto.js';
import { AuthService } from '../application/auth.service.js';

@ApiTags('auth')
@Controller('auth')
export class AuthController {

  constructor(private readonly service: AuthService) {}

  @Post('login') login(@Body() dto: LoginDto) {
    return this.service.login(dto);
  }

}
