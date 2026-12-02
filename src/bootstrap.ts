import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';
import type { Request, Response, NextFunction } from 'express';
import { ProblemFilter } from './core/common.js';
import type { Type } from '@nestjs/common';
export async function bootstrap(module:Type<unknown>,port:number,title:string) {
 const app=await NestFactory.create(module);
 const defaultSecurity = helmet();
 const docsSecurity = helmet({contentSecurityPolicy:{directives:{styleSrc:["'self'", "'unsafe-inline'"]}}});
 app.use((req: Request,res: Response,next: NextFunction) =>
  (req.path === '/docs' || req.path.startsWith('/docs/') ? docsSecurity : defaultSecurity)(req,res,next));
 app.enableCors({origin:process.env.FRONTEND_ORIGIN ?? 'http://localhost:3000'}); app.useGlobalPipes(new ValidationPipe({whitelist:true,forbidNonWhitelisted:true,transform:true})); app.useGlobalFilters(new ProblemFilter());
 const config=new DocumentBuilder().setTitle(title).setVersion('1.0').addBearerAuth().build(); SwaggerModule.setup('docs',app,SwaggerModule.createDocument(app,config)); await app.listen(port,'127.0.0.1');
}
