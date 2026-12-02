import { Injectable } from '@nestjs/common';
import { Database, PolicyEntity, QuoteEntity, UserEntity } from '../../core/database.js';
import { ApplicationError } from '../../domain/errors.js';
import type { PolicyRepository, QuoteRepository, UserRepository } from '../../application/ports.js';
import type { QuoteInput, QuoteRecord } from '../../domain/models.js';

@Injectable()
export class TypeOrmQuoteRepository implements QuoteRepository {

  constructor(private readonly db: Database) {}

  async save(input: QuoteInput & Pick<QuoteRecord, 'estimatedPremium' | 'breakdown'>) {
    const repo = this.db.source.getRepository(QuoteEntity);

    return repo.save(repo.create(input));
  }

  async findById(id: string) {
    return this.db.source.getRepository(QuoteEntity).findOneBy({ id });
  }

}

@Injectable()
export class TypeOrmPolicyRepository implements PolicyRepository {

  constructor(private readonly db: Database) {}

  async save(quoteId: string, ownerId: string) {
    const repo = this.db.source.getRepository(PolicyEntity);
    try {
      return await repo.save(repo.create({ quoteId, ownerId }));
    } catch (error: unknown) {
      if (typeof error === 'object' && error !== null && 'driverError' in error && typeof error.driverError === 'object' && error.driverError !== null && 'code' in error.driverError && error.driverError.code === '23505') throw new ApplicationError('CONFLICT', 'Esta cotización ya tiene una póliza');
      throw error;
    }
  }

  async findByOwner(ownerId: string) {
    return this.db.source.getRepository(PolicyEntity).find({ where: { ownerId }, order: { issuedAt: 'DESC' } });
  }

  async findByIdAndOwner(id: string, ownerId: string) {
    return this.db.source.getRepository(PolicyEntity).findOneBy({ id, ownerId });
  }

}

@Injectable()
export class TypeOrmUserRepository implements UserRepository {

  constructor(private readonly db: Database) {}

  async findByEmail(email: string) {
    return this.db.source.getRepository(UserEntity).findOneBy({ email });
  }

}
