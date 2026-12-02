import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { QuoteDto } from './quote.dto.js';
import { QuoteService } from '../application/quote.service.js';

@ApiTags('quotes')
@Controller('quotes')
export class QuoteController {

  constructor(private readonly service: QuoteService) {}

  @Post() create(@Body() dto: QuoteDto) {
    return this.service.create(dto);
  }

  @Get(':id') get(@Param('id', ParseUUIDPipe) id: string) {
    return this.service.get(id);
  }

}
