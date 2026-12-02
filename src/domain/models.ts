export interface QuoteInput { insuranceType: string; coverage: string; age: number; location: string }
export interface QuoteRecord extends QuoteInput { id: string; estimatedPremium: number; breakdown: { concept: string; amount: number }[]; createdAt: Date }
export interface PolicyRecord { id: string; quoteId: string; ownerId: string; status: string; issuedAt: Date }
export interface UserRecord { id: string; passwordHash: string }
