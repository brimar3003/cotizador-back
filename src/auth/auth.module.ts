import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { Database } from '../core/database.js';
import { TypeOrmUserRepository } from '../adapters/persistence/repositories.js';
import { BcryptPasswordVerifier, JwtTokenIssuer } from '../adapters/services/auth-adapters.js';
import { AuthService } from '../application/auth.service.js';
import { AuthController } from './auth.controller.js';
import { AuthGuard } from './auth.guard.js';
@Module({
  imports: [JwtModule.register({ secret: process.env.JWT_SECRET, signOptions: { expiresIn: '15m', algorithm: 'HS256' } })],
  controllers: [AuthController],
  providers: [Database, AuthGuard, TypeOrmUserRepository, BcryptPasswordVerifier, JwtTokenIssuer, { provide: AuthService, useFactory: (users: TypeOrmUserRepository, passwords: BcryptPasswordVerifier, tokens: JwtTokenIssuer) => new AuthService(users, passwords, tokens), inject: [TypeOrmUserRepository, BcryptPasswordVerifier, JwtTokenIssuer] }],
  exports: [AuthGuard, JwtModule],
})
export class AuthModule {}
