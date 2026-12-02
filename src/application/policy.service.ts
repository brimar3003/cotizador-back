import { ApplicationError } from '../domain/errors.js';
import type { PolicyRepository, QuoteReader } from './ports.js';

export class PolicyService {

  constructor(private readonly policies: PolicyRepository, private readonly quotes: QuoteReader) {}

  async create(dto: { quoteId: string }, user: { sub: string }) {
    await this.quotes.ensureExists(dto.quoteId);
    return this.policies.save(dto.quoteId, user.sub);

  }

  async list(user: { sub: string }) {
    return this.policies.findByOwner(user.sub);
  }

  async get(id: string, user: { sub: string }) {
    const policy = await this.policies.findByIdAndOwner(id, user.sub);

    if (!policy)
      throw new ApplicationError('NOT_FOUND', 'Póliza no encontrada');

    return policy;
  }

}
