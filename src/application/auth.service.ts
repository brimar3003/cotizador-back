import { ApplicationError } from '../domain/errors.js';
import type { PasswordVerifier, TokenIssuer, UserRepository } from './ports.js';

export class AuthService {

  constructor(
    private readonly users: UserRepository,
    private readonly passwords: PasswordVerifier,
    private readonly tokens: TokenIssuer
  ) {}

  async login(dto: { email: string; password: string }) {
    const user = await this.users.findByEmail(dto.email.toLowerCase());

    const valid = await this.passwords.verify(dto.password, user?.passwordHash ?? '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYH9rK1zdjT4CqN1O9uK8QXHxqL4zN7e');

    if (!user || !valid)
      throw new ApplicationError('UNAUTHORIZED', 'Credenciales inválidas');

    return { accessToken: await this.tokens.issue(user.id), tokenType: 'Bearer' };
  }

}
