import { ArgumentsHost, Catch, ExceptionFilter, HttpException, Logger } from '@nestjs/common';
import type { Request, Response } from 'express';
import { ApplicationError } from '../domain/errors.js';

@Catch()
export class ProblemFilter implements ExceptionFilter {

  private readonly logger = new Logger('HTTP');

  catch(error: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp(); const response = ctx.getResponse<Response>(); const request = ctx.getRequest<Request>();
    const status = error instanceof ApplicationError ? { INVALID_INPUT: 400, NOT_FOUND: 404, CONFLICT: 409, UNAUTHORIZED: 401 }[error.code] : error instanceof HttpException ? error.getStatus() : 500;
    const body = error instanceof HttpException ? error.getResponse() : undefined;
    const detail = error instanceof ApplicationError ? error.message : typeof body === 'string' ? body : typeof body === 'object' && body !== null && 'message' in body ? body.message : 'Error interno del servidor';
    this.logger.warn(`${request.method} ${request.path} ${status}`);
    response.status(status).type('application/problem+json').json({ type:'about:blank', title: status === 500 ? 'Error interno del servidor' : 'Solicitud rechazada', status, detail, instance: request.path });
  }

}
