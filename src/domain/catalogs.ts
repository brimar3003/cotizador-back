export const insuranceTypes = [{code:'AUTO',name:'Seguro de auto'},{code:'SALUD',name:'Seguro de salud'},{code:'HOGAR',name:'Seguro de hogar'}] as const;

export const coverages = [{code:'BASICA',name:'Básica'},{code:'ESTANDAR',name:'Estándar'},{code:'PREMIUM',name:'Premium'}] as const;

export const locations = [{code:'EC-AZUAY',name:'Azuay'},{code:'EC-GUAYAS',name:'Guayas'},{code:'EC-PICHINCHA',name:'Pichincha'}] as const;

export function calculatePremium(input: {insuranceType:string; coverage:string; age:number; location:string}) {

  const base = {AUTO:200,SALUD:180,HOGAR:150}[input.insuranceType] ?? 0;
  const age = input.age < 25 ? 60 : input.age > 60 ? 45 : 20;
  const location = { 'EC-AZUAY':20,'EC-GUAYAS':40,'EC-PICHINCHA':30 }[input.location] ?? 0;
  const coverage = { BASICA:0, ESTANDAR:30, PREMIUM:70 }[input.coverage] ?? 0;
  const breakdown = [{concept:'BASE',amount:base},{concept:'AGE_FACTOR',amount:age},{concept:'LOCATION_FACTOR',amount:location},{concept:'COVERAGE_FACTOR',amount:coverage}];

  return { estimatedPremium: breakdown.reduce((sum, item) => sum + item.amount, 0), breakdown };

}
