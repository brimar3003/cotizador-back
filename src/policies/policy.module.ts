import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { AuthModule } from '../auth/auth.module.js';
import { Database } from '../core/database.js';
import { TypeOrmPolicyRepository } from '../adapters/persistence/repositories.js';
import { HttpQuoteReader } from '../adapters/services/http-quote-reader.js';
import { PolicyService } from '../application/policy.service.js';
import { PolicyController } from './policy.controller.js';
@Module({
  imports: [ThrottlerModule.forRoot([{ ttl: 60000, limit: 10 }]), AuthModule],
  controllers: [PolicyController],
  providers: [Database, TypeOrmPolicyRepository, HttpQuoteReader, { provide: PolicyService, useFactory: (policies: TypeOrmPolicyRepository, quotes: HttpQuoteReader) => new PolicyService(policies, quotes), inject: [TypeOrmPolicyRepository, HttpQuoteReader] }, { provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class PolicyModule {}
