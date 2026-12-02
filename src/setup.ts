import 'dotenv/config';
import { hash } from 'bcryptjs';
import { createDataSource, UserEntity } from './core/database.js';

const { SEED_EMAIL, SEED_PASSWORD } = process.env;
if (!SEED_EMAIL || !SEED_PASSWORD || SEED_PASSWORD.length < 12)
  throw new Error(
    'Configura SEED_EMAIL y SEED_PASSWORD (mínimo 12 caracteres)',
  );

const db = createDataSource();
await db.initialize();

try {
  await db.runMigrations();
  const users = db.getRepository(UserEntity);
  const email = SEED_EMAIL.toLowerCase();
  const existing = await users.findOneBy({ email });
  await users.save(
    users.create({
      ...existing,
      email,
      passwordHash: await hash(SEED_PASSWORD, 12),
    }),
  );
  console.log('Migraciones y usuario inicial configurados.');
} finally {
  await db.destroy();
}
