import { Module } from '@nestjs/common';
import { Database } from '../core/database.js';
import { TypeOrmQuoteRepository } from '../adapters/persistence/repositories.js';
import { CatalogService } from '../application/catalog.service.js';
import { QuoteService } from '../application/quote.service.js';
import { CatalogController } from './catalog.controller.js';
import { QuoteController } from './quote.controller.js';
@Module({
  controllers: [CatalogController, QuoteController],
  providers: [Database, TypeOrmQuoteRepository, CatalogService, { provide: QuoteService, useFactory: (repo: TypeOrmQuoteRepository) => new QuoteService(repo), inject: [TypeOrmQuoteRepository] }],
})
export class QuoteModule {}
