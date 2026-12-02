import { calculatePremium, coverages, insuranceTypes, locations } from '../domain/catalogs.js';
import { ApplicationError } from '../domain/errors.js';
import type { QuoteInput, QuoteRecord } from '../domain/models.js';
import type { QuoteRepository } from './ports.js';

function serialize(q: QuoteRecord) {
  return { id: q.id, status: 'QUOTED', inputs: { insuranceType: q.insuranceType, coverage: q.coverage, age: q.age, location: q.location }, estimatedPremium: q.estimatedPremium, breakdown: q.breakdown, createdAt: q.createdAt };
}

export class QuoteService {

  constructor(private readonly quotes: QuoteRepository) {}

  async create(input: QuoteInput) {
    if (!insuranceTypes.some(x => x.code === input.insuranceType) || !coverages.some(x => x.code === input.coverage) || !locations.some(x => x.code === input.location)) throw new ApplicationError('INVALID_INPUT', 'Los valores deben pertenecer a los catálogos');

    return serialize(await this.quotes.save({ ...input, ...calculatePremium(input) }));
  }

  async get(id: string) {
    const quote = await this.quotes.findById(id);
    if (!quote) throw new ApplicationError('NOT_FOUND', 'Cotización no encontrada');

    return serialize(quote);
  }

}
