import 'reflect-metadata';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { Test } from '@nestjs/testing';
import { ValidationPipe, type INestApplication } from '@nestjs/common';
import request from 'supertest';
import { QuoteModule } from '../src/quotes/quote.module.js';
import { Database } from '../src/core/database.js';
import { ProblemFilter } from '../src/core/common.js';
import { HttpQuoteReader } from '../src/adapters/services/http-quote-reader.js';
import { TypeOrmPolicyRepository } from '../src/adapters/persistence/repositories.js';
import { JwtService } from '@nestjs/jwt';
const id='a5c97704-e8ea-4c3d-88d8-d54cfb17fa00';
const rows = new Map<string, unknown>();
const repository={create:(input:object)=>({...input,id,createdAt:new Date()}),save:async (record:{id:string})=>{rows.set(record.id,record);return record;},findOneBy:async ({id: key}:{id:string})=>rows.get(key)};
describe('API de cotizaciones y pólizas',()=>{
 let quote:INestApplication; let policy:INestApplication; let token:string; let otherToken:string;
 const stored = new Map<string, {id:string; quoteId:string; ownerId:string; status:string; issuedAt:Date}>();
 const policies = { save: async (quoteId:string, ownerId:string) => { const record={id,quoteId,ownerId,status:'ACTIVE',issuedAt:new Date()}; stored.set(id,record); return record; }, findByOwner: async (ownerId:string) => [...stored.values()].filter(p=>p.ownerId===ownerId), findByIdAndOwner: async (key:string,ownerId:string) => { const record=stored.get(key); return record?.ownerId===ownerId ? record : null; } };
 beforeAll(async()=>{
  process.env.JWT_SECRET='integration-test-secret-at-least-32-characters';
  const {PolicyModule}=await import('../src/policies/policy.module.js');
  const mock={source:{getRepository:()=>repository}};
  const qm=await Test.createTestingModule({imports:[QuoteModule]}).overrideProvider(Database).useValue(mock).compile();
  const pm=await Test.createTestingModule({imports:[PolicyModule]}).overrideProvider(Database).useValue(mock).overrideProvider(TypeOrmPolicyRepository).useValue(policies).overrideProvider(HttpQuoteReader).useValue({ensureExists:async()=>{}}).compile();
  token=await pm.get(JwtService).signAsync({sub:"owner"}); otherToken=await pm.get(JwtService).signAsync({sub:"other"});
  quote=qm.createNestApplication();policy=pm.createNestApplication();
  quote.useGlobalPipes(new ValidationPipe({whitelist:true,forbidNonWhitelisted:true,transform:true}));
  quote.useGlobalFilters(new ProblemFilter()); policy.useGlobalFilters(new ProblemFilter());
  await quote.init();await policy.init();
 });
 afterAll(async()=>{await quote.close();await policy.close();});
 it('crea y recupera una cotización y rechaza catálogos inválidos',async()=>{
  const input={insuranceType:'AUTO',coverage:'PREMIUM',age:35,location:'EC-AZUAY'};
  await request(quote.getHttpServer()).post('/quotes').send({...input,coverage:'INVALID'}).expect(400);
  const created=await request(quote.getHttpServer()).post('/quotes').send(input).expect(201);
  expect(created.body.estimatedPremium).toBe(310);
  const fetched=await request(quote.getHttpServer()).get(`/quotes/${id}`).expect(200);
  expect(fetched.body.inputs).toEqual(input);
 });
 it('emite y consulta únicamente las pólizas del propietario',async()=>{
  const issued=await request(policy.getHttpServer()).post('/policies').set('Authorization',`Bearer ${token}`).send({quoteId:id}).expect(201);
  expect(issued.body.quoteId).toBe(id);
  await request(policy.getHttpServer()).get(`/policies/${id}`).set('Authorization',`Bearer ${token}`).expect(200);
  await request(policy.getHttpServer()).get(`/policies/${id}`).set('Authorization',`Bearer ${otherToken}`).expect(404);
  const list=await request(policy.getHttpServer()).get('/policies').set('Authorization',`Bearer ${otherToken}`).expect(200);
  expect(list.body).toEqual([]);
 });
 it('requiere JWT para emitir o consultar pólizas',async()=>{
  await request(policy.getHttpServer()).post('/policies').send({quoteId:id}).expect(401);
  await request(policy.getHttpServer()).get('/policies').expect(401);
  await request(policy.getHttpServer()).get(`/policies/${id}`).expect(401);
 });
});
