import { coverages, insuranceTypes, locations } from '../domain/catalogs.js';
import { ApplicationError } from '../domain/errors.js';
export class CatalogService {
  types() { return { items: insuranceTypes }; }
  locations() { return { items: locations }; }
  coverage(type: string) {
    if (!insuranceTypes.some(x => x.code === type)) throw new ApplicationError('INVALID_INPUT', 'Tipo de seguro inválido');
    return { items: coverages };
  }
}
