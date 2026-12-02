import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { Request } from 'express';

export type AuthRequest = Request & { user: { sub: string } };

@Injectable()
export class AuthGuard implements CanActivate {

  constructor(private readonly jwt: JwtService) {}

  async canActivate(context: ExecutionContext) {
    const req = context.switchToHttp().getRequest<AuthRequest>();
    const match = /^Bearer ([^ ]+)$/.exec(req.headers.authorization ?? '');
    if (!match) throw new UnauthorizedException();
    try {
      req.user = await this.jwt.verifyAsync(match[1], {
        algorithms: ['HS256'],
      });
      if (typeof req.user.sub !== 'string') throw new Error();
      return true;
    } catch {
      throw new UnauthorizedException();
    }
  }

}
