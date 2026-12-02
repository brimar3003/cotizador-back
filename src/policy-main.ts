import 'dotenv/config';

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32)
  throw new Error('JWT_SECRET debe contener al menos 32 caracteres');

const { bootstrap } = await import('./bootstrap.js');
const { PolicyModule } = await import('./policies/policy.module.js');

void bootstrap(PolicyModule,Number(process.env.POLICY_PORT ?? 3002),'Policy Service');
