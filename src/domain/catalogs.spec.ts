import { describe, expect, it } from 'vitest';
import { calculatePremium } from './catalogs.js';

describe('premium calculation',()=>{
 it('adds the breakdown and applies the selected factors',()=>{const result=calculatePremium({insuranceType:'AUTO',coverage:'PREMIUM',age:35,location:'EC-AZUAY'});expect(result.estimatedPremium).toBe(310);expect(result.breakdown.reduce((sum,x)=>sum+x.amount,0)).toBe(result.estimatedPremium);});
});
