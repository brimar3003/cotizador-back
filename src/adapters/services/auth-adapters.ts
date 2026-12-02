import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { compare } from 'bcryptjs';
import type { PasswordVerifier, TokenIssuer } from '../../application/ports.js';

@Injectable()
export class BcryptPasswordVerifier implements PasswordVerifier {

  async verify(password: string, hash: string) {
    return compare(password, hash);
  }

}

@Injectable()
export class JwtTokenIssuer implements TokenIssuer {

  constructor(private readonly jwt: JwtService) {}

  async issue(userId: string) {
    return this.jwt.signAsync({ sub: userId });
  }

}
