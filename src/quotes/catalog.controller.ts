import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { CatalogService } from '../application/catalog.service.js';

@ApiTags('catalogs')
@Controller('catalogs')
export class CatalogController {

  constructor(private readonly service: CatalogService) {}

  @Get('insurance-types') types() {
    return this.service.types();
  }

  @Get('locations') locations() {
    return this.service.locations();
  }

  @Get('coverages') coverage(@Query('insuranceType') type: string) {
    return this.service.coverage(type);
  }

}
