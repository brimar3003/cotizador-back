import { Injectable } from '@nestjs/common';
import { ApplicationError } from '../../domain/errors.js';
import type { QuoteReader } from '../../application/ports.js';
@Injectable()
export class HttpQuoteReader implements QuoteReader {

  async ensureExists(id: string) {

    let response: Response;

    try {
      response = await fetch(`${process.env.QUOTE_SERVICE_URL ?? 'http://localhost:3001'}/quotes/${id}`, { signal: AbortSignal.timeout(5000) });
    } catch {
      throw new ApplicationError('INVALID_INPUT', 'No se pudo consultar la cotización');
    }

    if (response.status === 404)
      throw new ApplicationError('NOT_FOUND', 'Cotización no encontrada');

    if (!response.ok)
      throw new ApplicationError('INVALID_INPUT', 'No se pudo consultar la cotización');

  }

}
