import type { PolicyRecord, QuoteInput, QuoteRecord, UserRecord } from '../domain/models.js';

export interface QuoteRepository {
  save(input: QuoteInput & Pick<QuoteRecord, 'estimatedPremium' | 'breakdown'>): Promise<QuoteRecord>;
  findById(id: string): Promise<QuoteRecord | null>;
}

export interface PolicyRepository {
  save(quoteId: string, ownerId: string): Promise<PolicyRecord>;
  findByOwner(ownerId: string): Promise<PolicyRecord[]>;
  findByIdAndOwner(id: string, ownerId: string): Promise<PolicyRecord | null>;
}

export interface QuoteReader { ensureExists(id: string): Promise<void> }
export interface UserRepository { findByEmail(email: string): Promise<UserRecord | null> }
export interface PasswordVerifier { verify(password: string, hash: string): Promise<boolean> }
export interface TokenIssuer { issue(userId: string): Promise<string> }
