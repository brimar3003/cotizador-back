import { describe, expect, it, vi } from 'vitest';
import { PolicyService } from './policy.service.js';
import { ApplicationError } from '../domain/errors.js';
import type { PolicyRepository, QuoteReader } from './ports.js';
describe('PolicyService', () => {
  function setup() {
    const save = vi.fn<PolicyRepository['save']>();
    const findByOwner = vi.fn<PolicyRepository['findByOwner']>();
    const findByIdAndOwner = vi.fn<PolicyRepository['findByIdAndOwner']>();
    const ensureExists = vi.fn<QuoteReader['ensureExists']>();
    return { save, findByOwner, findByIdAndOwner, ensureExists, service: new PolicyService({ save, findByOwner, findByIdAndOwner }, { ensureExists }) };
  }
  it('valida la cotización antes de emitir para el usuario autenticado', async () => {
    const { save, ensureExists, service } = setup();
    await service.create({ quoteId: 'quote-1' }, { sub: 'user-1' });
    expect(ensureExists).toHaveBeenCalledWith('quote-1');
    expect(save).toHaveBeenCalledWith('quote-1', 'user-1');
  });
  it('no emite si la cotización no existe', async () => {
    const { save, ensureExists, service } = setup();
    vi.mocked(ensureExists).mockRejectedValue(new ApplicationError('NOT_FOUND', 'Cotización no encontrada'));
    await expect(service.create({ quoteId: 'missing' }, { sub: 'user-1' })).rejects.toMatchObject({ code: 'NOT_FOUND' });
    expect(save).not.toHaveBeenCalled();
  });
  it('limita la consulta al propietario y oculta pólizas inexistentes', async () => {
    const { findByOwner, findByIdAndOwner, service } = setup();
    vi.mocked(findByIdAndOwner).mockResolvedValue(null);
    await expect(service.get('policy-1', { sub: 'user-1' })).rejects.toMatchObject({ code: 'NOT_FOUND' });
    expect(findByIdAndOwner).toHaveBeenCalledWith('policy-1', 'user-1');
    await service.list({ sub: 'user-1' });
    expect(findByOwner).toHaveBeenCalledWith('user-1');
  });
});
