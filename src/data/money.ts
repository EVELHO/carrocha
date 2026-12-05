import type { Car } from '@/data/cars';

// Paid help. `preco` is the starting price ("a partir de"): a person checks each request
// (distance, the car, the listing) and confirms the final price before anything is booked.
export const SERVICES = [
  {
    id: 'anuncio',
    nome: 'Análise do anúncio',
    preco: 29,
    desc: 'Vemos o anúncio, o historial de inspeções e se o carro tem penhoras ou dívidas. Resposta em 24 horas, sem sair de casa.',
  },
  {
    id: 'ver',
    nome: 'Vamos consigo ver o carro',
    preco: 89,
    desc: 'Um especialista vai consigo ao stand ou ao particular, faz o test drive, lê os erros do motor e confirma os papéis.',
  },
  {
    id: 'tudo',
    nome: 'Tratamos de tudo',
    preco: 199,
    desc: 'Procuramos três carros que lhe servem, vamos vê-los, negociamos o preço e tratamos da transferência de propriedade.',
  },
] as const;
export type ServiceId = (typeof SERVICES)[number]['id'];
export const desde = (preco: number) => `A partir de ${preco}\u00a0€`;
export const service = (id: string) => SERVICES.find((s) => s.id === id) ?? SERVICES[1];

// Car loan simulation. Reference rate only: the real one comes from the lender's proposal.
export const TAN = 8.9;
export const TERMS = [48, 60, 72, 84];
export const DOWN = [0, 10, 20, 30]; // % of the price paid up front

export const refPrice = (c: Car) => 1000 * (c.used ? Math.round(((c.lo ?? c.p) + (c.hi ?? c.p)) / 2) : c.p);

export function monthly(amount: number, months: number, tan = TAN) {
  const r = tan / 100 / 12;
  return (amount * r) / (1 - Math.pow(1 + r, -months));
}

export const euros = (n: number) => `${String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0')}\u00a0€`;
