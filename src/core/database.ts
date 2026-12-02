import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import {
  Column,
  DataSource,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  type MigrationInterface,
  type QueryRunner,
} from 'typeorm';

@Entity('quotes')
export class QuoteEntity {
  @PrimaryGeneratedColumn('uuid') id!: string;
  @Column() insuranceType!: string;
  @Column() coverage!: string;
  @Column('int') age!: number;
  @Column() location!: string;
  @Column('int') estimatedPremium!: number;
  @Column('jsonb') breakdown!: { concept: string; amount: number }[];
  @Column('timestamptz', { default: () => 'CURRENT_TIMESTAMP' })
  createdAt!: Date;
}

@Entity('policies')
export class PolicyEntity {
  @PrimaryGeneratedColumn('uuid') id!: string;
  @Index({ unique: true }) @Column('uuid') quoteId!: string;
  @Column('uuid') ownerId!: string;
  @Column({ default: 'ACTIVE' }) status!: string;
  @Column('timestamptz', { default: () => 'CURRENT_TIMESTAMP' })
  issuedAt!: Date;
}

@Entity('users')
export class UserEntity {
  @PrimaryGeneratedColumn('uuid') id!: string;
  @Index({ unique: true }) @Column() email!: string;
  @Column() passwordHash!: string;
}

export class InitialSchema1700000000000 implements MigrationInterface {
  async up(q: QueryRunner) {
    await q.query(
      'CREATE TABLE users (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), email varchar NOT NULL UNIQUE, "passwordHash" varchar NOT NULL)',
    );
    await q.query(
      'CREATE TABLE quotes (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), "insuranceType" varchar NOT NULL, coverage varchar NOT NULL, age integer NOT NULL, location varchar NOT NULL, "estimatedPremium" integer NOT NULL, breakdown jsonb NOT NULL, "createdAt" timestamptz NOT NULL DEFAULT now())',
    );
    await q.query(
      'CREATE TABLE policies (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), "quoteId" uuid NOT NULL UNIQUE REFERENCES quotes(id), "ownerId" uuid NOT NULL REFERENCES users(id), status varchar NOT NULL DEFAULT \'ACTIVE\', "issuedAt" timestamptz NOT NULL DEFAULT now())',
    );
  }

  async down(q: QueryRunner) {
    await q.query('DROP TABLE policies');
    await q.query('DROP TABLE quotes');
    await q.query('DROP TABLE users');
  }
}

export function createDataSource() {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL es obligatorio');

  return new DataSource({
    type: 'postgres',
    url: process.env.DATABASE_URL,
    entities: [QuoteEntity, PolicyEntity, UserEntity],
    migrations: [InitialSchema1700000000000],
    synchronize: false,
  });
}

@Injectable()
export class Database implements OnModuleInit, OnModuleDestroy {
  readonly source = createDataSource();
  async onModuleInit() {
    await this.source.initialize();
  }
  async onModuleDestroy() {
    await this.source.destroy();
  }
}
