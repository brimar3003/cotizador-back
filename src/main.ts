import 'dotenv/config';
import { bootstrap } from './bootstrap.js';
import { QuoteModule } from './quotes/quote.module.js';

void bootstrap(
  QuoteModule,
  Number(process.env.QUOTE_PORT ?? 3001),
  'Quote Service',
);
