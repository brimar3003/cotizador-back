import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from '../auth/auth.guard.js';
import { PolicyDto } from './policy.dto.js';
import { PolicyService } from '../application/policy.service.js';
import { ReqUser } from '../auth/req-user.decorator.js';

@ApiTags('policies')
@ApiBearerAuth()
@UseGuards(AuthGuard)
@Controller('policies')
export class PolicyController {

  constructor(private readonly service: PolicyService) {}

  @Post() create(@Body() dto: PolicyDto, @ReqUser() user: { sub: string }) {
    return this.service.create(dto, user);
  }

  @Get() list(@ReqUser() user: { sub: string }) {
    return this.service.list(user);
  }

  @Get(':id') get(
    @Param('id', ParseUUIDPipe) id: string,
    @ReqUser() user: { sub: string },
  ) {
    return this.service.get(id, user);
  }

}
