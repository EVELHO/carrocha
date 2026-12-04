// All car data is an approximate reference for Portugal. Scores are 0–10 guides, not official ratings.

export type PKey = 'space' | 'economy' | 'upkeep' | 'price' | 'safety' | 'reliability' | 'fun' | 'tech' | 'comfort';
export type Fuel = 'Gasolina' | 'Gasóleo' | 'Híbrido' | 'Elétrico';
export type Weights = Partial<Record<PKey, number>>;

export const P: Record<PKey, { l: string; c: string }> = {
  space: { l: 'Espaço', c: '#1f5fa8' },
  economy: { l: 'Consumo baixo', c: '#1f8a5a' },
  upkeep: { l: 'Pouca manutenção', c: '#6a4ca3' },
  price: { l: 'Preço baixo', c: '#3b3f47' },
  safety: { l: 'Segurança', c: '#d0382b' },
  reliability: { l: 'Fiabilidade', c: '#0d7f8c' },
  fun: { l: 'Prazer de condução', c: '#c2185b' },
  tech: { l: 'Tecnologia', c: '#4b6584' },
  comfort: { l: 'Conforto', c: '#8a5524' },
};
export const K = Object.keys(P) as PKey[];

export type Car = {
  id: string;
  n: string; // model name
  t: string; // category
  f: Fuel;
  p: number; // entry price, thousand €
  l?: string; // L/100 km (new cars)
  e: string; // engine
  hp: number;
  s: Record<PKey, number>;
  used: boolean;
  a?: number; // first year (used)
  b?: number | null; // last year, null = still sold
  lo?: number;
  hi?: number;
  yrs?: string;
  why?: string;
};

const sc = (arr: number[]) => Object.fromEntries(K.map((k, i) => [k, arr[i]])) as Record<PKey, number>;

// name, category, fuel, price (k€), L/100 km, engine, hp, scores: space, economy, upkeep, price, safety, reliability, fun, tech, comfort
const NEW_RAW: [string, string, Fuel, number, string, string, number, number[]][] = [
  ['Dacia Sandero', 'Citadino', 'Gasolina', 15, '5,3', '1.0 SCe', 65, [5, 7, 8, 10, 6, 7, 4, 5, 5]],
  ['Dacia Spring', 'Citadino', 'Elétrico', 17, '', 'elétrico', 65, [3, 10, 8, 10, 3, 6, 3, 4, 3]],
  ['Renault Clio', 'Citadino', 'Gasolina', 19, '5,4', '1.0 TCe', 90, [5, 7, 7, 8, 8, 7, 6, 7, 6]],
  ['Peugeot 208', 'Citadino', 'Gasolina', 20, '5,4', '1.2', 75, [4, 7, 7, 8, 8, 7, 7, 8, 6]],
  ['Toyota Yaris Hybrid', 'Citadino', 'Híbrido', 23, '3,9', '1.5 híbrido', 116, [4, 10, 9, 8, 8, 10, 5, 7, 6]],
  ['Dacia Jogger (7 lugares)', '7 lugares', 'Gasolina', 21, '5,7', '1.0 TCe', 110, [9, 6, 8, 9, 6, 7, 3, 5, 6]],
  ['Dacia Duster', 'SUV', 'Gasolina', 21, '5,9', '1.0 TCe', 100, [7, 6, 8, 9, 6, 7, 5, 5, 6]],
  ['Renault Captur', 'SUV', 'Gasolina', 24, '5,8', '1.0 TCe', 90, [6, 6, 7, 8, 8, 7, 5, 7, 7]],
  ['Peugeot 2008', 'SUV', 'Gasóleo', 27, '4,8', '1.5 BlueHDi', 130, [6, 8, 7, 7, 8, 7, 6, 8, 7]],
  ['Volkswagen T-Roc', 'SUV', 'Gasolina', 31, '6,0', '1.0 TSI', 115, [6, 6, 7, 6, 8, 8, 7, 7, 7]],
  ['Volkswagen Golf', 'Compacto', 'Gasóleo', 32, '4,5', '2.0 TDI', 115, [5, 8, 6, 6, 8, 7, 7, 8, 8]],
  ['Toyota Corolla Touring Sports', 'Carrinha', 'Híbrido', 32, '4,5', '1.8 híbrido', 140, [8, 9, 9, 6, 8, 10, 5, 7, 7]],
  ['Skoda Octavia Break', 'Carrinha', 'Gasóleo', 33, '4,6', '2.0 TDI', 115, [9, 8, 7, 6, 8, 8, 6, 7, 8]],
  ['Nissan Qashqai', 'SUV', 'Híbrido', 33, '5,3', '1.3 mild hybrid', 140, [7, 7, 7, 6, 9, 7, 5, 8, 8]],
  ['Toyota C-HR', 'SUV', 'Híbrido', 34, '4,6', '1.8 híbrido', 140, [5, 9, 9, 6, 9, 9, 6, 8, 7]],
  ['Kia Sportage', 'SUV', 'Híbrido', 36, '5,7', '1.6 híbrido', 215, [8, 7, 8, 5, 9, 8, 5, 8, 8]],
  ['MG4', 'Compacto', 'Elétrico', 30, '', 'elétrico', 170, [6, 10, 7, 8, 8, 6, 7, 8, 6]],
  ['BYD Dolphin', 'Compacto', 'Elétrico', 30, '', 'elétrico', 204, [6, 10, 7, 8, 8, 7, 5, 8, 7]],
  ['Tesla Model Y', 'SUV', 'Elétrico', 45, '', 'elétrico', 299, [8, 10, 8, 4, 9, 6, 7, 10, 7]],
  ['Mazda MX-5', 'Descapotável', 'Gasolina', 35, '6,4', '1.5', 132, [1, 6, 8, 5, 7, 9, 10, 5, 3]],
  ['Mercedes Classe A', 'Compacto', 'Gasóleo', 40, '4,6', '1.5 diesel', 116, [5, 8, 4, 3, 9, 6, 7, 9, 9]],
];

export const NEW: Car[] = NEW_RAW.map(([n, t, f, p, l, e, hp, s], i) => ({ id: 'n' + i, n, t, f, p, l, e, hp, s: sc(s), used: false }));

// name, category, fuel, first year, last year (null = still sold), usual price range (k€), engine, hp, scores, why it is a good buy
const USED_RAW: [string, string, Fuel, number, number | null, number, number, string, number, number[], string][] = [
  ['Toyota Yaris Hybrid', 'Citadino', 'Híbrido', 2013, 2019, 9, 14, '1.5 híbrido', 100, [4, 10, 9, 8, 7, 10, 4, 5, 6], 'Motor híbrido muito fiável e gastos mínimos em cidade.'],
  ['Toyota Yaris Hybrid', 'Citadino', 'Híbrido', 2020, null, 16, 22, '1.5 híbrido', 116, [4, 10, 9, 7, 8, 10, 5, 7, 6], 'A geração mais recente: mais segura, mais poupada e melhor equipada.'],
  ['Honda Jazz', 'Citadino', 'Gasolina', 2015, 2020, 9, 14, '1.3 i-VTEC', 102, [7, 7, 9, 8, 7, 10, 4, 5, 6], 'Pequeno por fora e enorme por dentro, com bancos traseiros que levantam para levar objetos altos.'],
  ['Renault Clio', 'Citadino', 'Gasóleo', 2013, 2019, 6, 11, '1.5 dCi', 90, [5, 8, 6, 9, 7, 6, 5, 5, 6], 'Gasóleo muito poupado e peças baratas em qualquer oficina.'],
  ['Renault Clio', 'Citadino', 'Gasolina', 2019, null, 11, 17, '1.0 TCe', 90, [5, 7, 7, 8, 8, 7, 6, 7, 6], 'Interior de boa qualidade e um 1.0 turbo que anda bem na autoestrada.'],
  ['Peugeot 208', 'Citadino', 'Gasolina', 2013, 2019, 6, 10, '1.2 PureTech', 82, [4, 7, 5, 9, 7, 5, 6, 5, 6], 'Bom de conduzir e barato, desde que a correia de distribuição esteja em dia.'],
  ['Kia Picanto', 'Citadino', 'Gasolina', 2017, null, 7, 12, '1.0', 67, [3, 7, 8, 9, 5, 8, 4, 5, 4], 'Barato de comprar e de manter. Perfeito para quem anda sobretudo na cidade.'],
  ['Dacia Sandero', 'Citadino', 'Gasolina', 2013, 2020, 5, 9, '0.9 TCe', 90, [5, 7, 8, 10, 4, 7, 3, 3, 4], 'O usado mais barato com espaço para uma família pequena.'],
  ['Renault Zoe', 'Citadino', 'Elétrico', 2019, null, 11, 16, 'elétrico 52 kWh', 109, [4, 10, 8, 8, 4, 7, 4, 6, 5], 'Elétrico com boa autonomia para o preço, se a bateria for do carro.'],
  ['Toyota Auris Hybrid', 'Compacto', 'Híbrido', 2013, 2018, 9, 15, '1.8 híbrido', 136, [6, 9, 9, 7, 8, 10, 4, 5, 7], 'O híbrido familiar com fama de fazer muitos quilómetros sem avarias.'],
  ['Toyota Corolla Hybrid', 'Compacto', 'Híbrido', 2019, null, 17, 24, '1.8 híbrido', 122, [6, 9, 9, 6, 9, 10, 5, 7, 7], 'O sucessor do Auris: mais moderno, mais seguro e igualmente fiável.'],
  ['Volkswagen Golf', 'Compacto', 'Gasóleo', 2013, 2019, 10, 17, '1.6 TDI', 110, [6, 8, 6, 7, 9, 8, 7, 7, 8], 'Bom em tudo, poupado em estrada e fácil de revender.'],
  ['Mazda3', 'Compacto', 'Gasolina', 2014, 2018, 10, 15, '2.0 Skyactiv', 120, [5, 6, 8, 7, 8, 9, 8, 6, 7], 'Motor a gasolina sem turbo, simples e fiável, e muito bom de conduzir.'],
  ['Honda Civic', 'Compacto', 'Gasolina', 2017, 2021, 15, 20, '1.0 VTEC Turbo', 126, [6, 7, 8, 6, 8, 9, 7, 7, 7], 'Espaçoso, bem construído e divertido de conduzir.'],
  ['Nissan Leaf', 'Compacto', 'Elétrico', 2018, null, 12, 18, 'elétrico 40 kWh', 150, [6, 10, 8, 7, 8, 7, 5, 6, 6], 'Elétrico familiar acessível, bom para quem carrega em casa.'],
  ['Tesla Model 3', 'Compacto', 'Elétrico', 2019, null, 24, 32, 'elétrico', 283, [6, 10, 8, 4, 9, 7, 8, 10, 6], 'Muita autonomia e boa rede de carregamento rápido, a preço de usado.'],
  ['Skoda Octavia Break', 'Carrinha', 'Gasóleo', 2013, 2019, 9, 16, '1.6 TDI', 110, [9, 8, 7, 8, 8, 8, 5, 6, 7], 'Bagageira enorme e gasóleo poupado: a carrinha de família por excelência.'],
  ['Skoda Octavia Break', 'Carrinha', 'Gasóleo', 2020, null, 20, 27, '2.0 TDI', 115, [9, 8, 7, 6, 9, 8, 6, 8, 8], 'A mesma receita, mais moderna e mais segura.'],
  ['Toyota Auris Touring Sports', 'Carrinha', 'Híbrido', 2014, 2018, 10, 15, '1.8 híbrido', 136, [8, 9, 9, 7, 8, 10, 4, 5, 7], 'Carrinha híbrida que gasta pouco em cidade e raramente dá problemas.'],
  ['Peugeot 308 SW', 'Carrinha', 'Gasóleo', 2014, 2021, 8, 14, '1.6 BlueHDi', 120, [9, 8, 6, 8, 8, 6, 6, 6, 7], 'Muito espaço por pouco dinheiro, com um gasóleo poupado.'],
  ['Toyota Corolla Touring Sports', 'Carrinha', 'Híbrido', 2019, null, 18, 25, '1.8 híbrido', 122, [8, 9, 9, 6, 9, 10, 5, 7, 7], 'Carrinha híbrida moderna, poupada e muito fiável.'],
  ['Renault Captur', 'SUV', 'Gasóleo', 2013, 2019, 7, 12, '1.5 dCi', 90, [6, 8, 6, 8, 7, 6, 4, 5, 6], 'SUV pequeno e alto, poupado, com banco traseiro que desliza.'],
  ['Nissan Qashqai', 'SUV', 'Gasóleo', 2014, 2021, 10, 17, '1.5 dCi', 110, [7, 7, 7, 7, 8, 7, 5, 6, 7], 'Há muitos à venda, por isso há escolha e as peças são baratas.'],
  ['Kia Sportage', 'SUV', 'Gasóleo', 2016, 2021, 14, 21, '1.6 CRDi', 115, [8, 7, 8, 6, 8, 8, 5, 7, 8], 'Espaçoso, confortável e bem equipado. Os mais recentes podem ainda ter garantia de fábrica.'],
  ['Toyota C-HR', 'SUV', 'Híbrido', 2017, 2023, 15, 24, '1.8 híbrido', 122, [5, 9, 9, 6, 9, 10, 6, 7, 7], 'Híbrido fiável com visual diferente, ótimo em cidade. Atrás é apertado.'],
  ['Mazda CX-5', 'SUV', 'Gasolina', 2017, null, 17, 26, '2.0 Skyactiv', 165, [7, 6, 8, 5, 9, 9, 7, 7, 8], 'Bem construído, confortável e com motores fiáveis.'],
  ['Dacia Duster', 'SUV', 'Gasolina', 2018, 2023, 11, 16, '1.0 TCe', 100, [7, 6, 8, 9, 5, 7, 5, 4, 5], 'Muito carro por pouco dinheiro, simples de manter.'],
  ['Hyundai Kona Electric', 'SUV', 'Elétrico', 2019, 2023, 18, 24, 'elétrico 64 kWh', 204, [6, 10, 8, 6, 8, 8, 6, 7, 7], 'Bateria grande, com perto de 400 km de autonomia real.'],
  ['Toyota Verso', '7 lugares', 'Gasóleo', 2013, 2018, 9, 14, '1.6 D-4D', 112, [9, 7, 8, 8, 7, 9, 3, 4, 6], 'Sete lugares fiável e simples, a bom preço.'],
  ['Renault Grand Scénic', '7 lugares', 'Gasóleo', 2017, 2022, 13, 18, '1.5 dCi', 110, [9, 8, 6, 7, 8, 6, 4, 7, 7], 'Monovolume confortável, com três bancos individuais na segunda fila.'],
  ['Peugeot 5008', '7 lugares', 'Gasóleo', 2017, null, 18, 27, '1.5 BlueHDi', 130, [9, 8, 6, 5, 9, 6, 5, 8, 8], 'SUV de sete lugares moderno, com bom interior e bancos traseiros individuais.'],
  ['Dacia Jogger', '7 lugares', 'Gasolina', 2022, null, 16, 20, '1.0 TCe', 110, [9, 6, 8, 8, 6, 7, 3, 5, 6], 'O sete lugares mais barato do mercado, com terceira fila que se usa.'],
];

export const USED: Car[] = USED_RAW.map(([n, t, f, a, b, lo, hi, e, hp, s, why], i) => ({
  id: 'u' + i, n, t, f, a, b, lo, hi, e, hp, p: lo, used: true, why,
  yrs: b ? `${a}–${b}` : `${a} em diante`, s: sc(s),
}));

export const byId = (id: string) => [...NEW, ...USED].find((c) => c.id === id);

export const CATS = ['Citadino', 'Compacto', 'Carrinha', 'SUV', '7 lugares'];
export const FUELS: ('Todos' | Fuel)[] = ['Todos', 'Gasolina', 'Gasóleo', 'Híbrido', 'Elétrico'];
export const YEARS = Array.from({ length: 13 }, (_, i) => 2013 + i);
export const AXIS = Array.from({ length: 14 }, (_, i) => 2013 + i);
export const NOW = 2026;
export const BUDGETS = [0, 10, 15, 20, 25, 30, 40]; // 0 = any price
export const DIST = ['Aveiro', 'Beja', 'Braga', 'Bragança', 'Castelo Branco', 'Coimbra', 'Évora', 'Faro', 'Guarda', 'Leiria', 'Lisboa', 'Portalegre', 'Porto', 'Santarém', 'Setúbal', 'Viana do Castelo', 'Vila Real', 'Viseu', 'Açores', 'Madeira'];

export const PRESETS: Record<string, Weights> = {
  'A minha última procura': { space: 40, economy: 35, upkeep: 25 },
  'Família a crescer': { space: 35, safety: 30, comfort: 20, economy: 15 },
  'Para a cidade': { economy: 35, price: 25, upkeep: 25, reliability: 15 },
  'Fins de semana': { fun: 50, reliability: 20, price: 15, tech: 15 },
};

export const fuelColor = (f: Fuel, gas: string, gasText: string): [string, string] =>
  ({ Gasolina: [gas, gasText], Gasóleo: ['#5d6470', '#fff'], Híbrido: ['#1f8a5a', '#fff'], Elétrico: ['#1f5fa8', '#fff'] } as Record<Fuel, [string, string]>)[f];

export const eur = (k: number) => `${k} 000 €`;
export const priceLine = (c: Car) => (c.used ? `normalmente ${c.lo} a ${eur(c.hi!)}` : `desde ${eur(c.p)}`);

export function score(c: Car, order: PKey[], w: Weights) {
  return order.reduce((a, k) => a + (w[k] ?? 0) * c.s[k], 0) / 10;
}

export function strengths(c: Car, order: PKey[], w: Weights) {
  const strong = order.filter((k) => c.s[k] >= 8).sort((a, b) => (w[b] ?? 0) * c.s[b] - (w[a] ?? 0) * c.s[a]).slice(0, 2).map((k) => P[k].l.toLowerCase());
  const weak = order.filter((k) => c.s[k] <= 5).sort((a, b) => (w[b] ?? 0) - (w[a] ?? 0))[0];
  return {
    strong: strong.length ? `Forte em ${strong.join(' e ')}.` : 'Sem pontos fortes no que escolheu.',
    weak: weak ? `Fica atrás em ${P[weak].l.toLowerCase()}.` : '',
  };
}

// One "good to know" note per car; the first rule that matches wins.
const NOTES: [(c: Car) => boolean, string | ((c: Car) => string)][] = [
  [(c) => c.n === 'Dacia Spring', 'Velocidade máxima de 125 km/h e pouca autonomia. É um carro para a cidade, não para a autoestrada.'],
  [(c) => /PureTech/.test(c.e), 'Os motores 1.2 PureTech têm uma correia de distribuição que se desgasta antes do tempo. Peça a fatura da troca, ou conte com essa despesa.'],
  [(c) => c.n === 'Renault Zoe', 'Muitos Zoe foram vendidos com a bateria alugada. Confirme se a bateria é do carro ou se há uma mensalidade a pagar.'],
  [(c) => c.n === 'Nissan Leaf', 'A bateria não tem refrigeração líquida e a ficha de carga rápida (CHAdeMO) é cada vez mais rara nos postos. Peça o estado da bateria.'],
  [(c) => c.used && c.f === 'Elétrico', 'Peça o relatório do estado da bateria. Abaixo de 80% a autonomia já se nota bastante.'],
  [(c) => c.hp > 0 && c.hp < 80, (c) => `Com ${c.hp} cv, a 120 km/h na autoestrada vai no limite, sobretudo com o carro cheio ou a subir. Se faz muita autoestrada, procure uma versão mais potente.`],
  [(c) => c.t === '7 lugares', 'Os dois lugares da terceira fila servem bem crianças, mas são apertados para adultos em viagens longas.'],
  [(c) => c.n === 'Mazda MX-5', 'Só dois lugares e uma bagageira pequena. Funciona melhor como segundo carro.'],
  [(c) => c.f === 'Gasóleo', 'O gasóleo compensa se fizer muitos quilómetros em estrada. Em trajetos curtos na cidade, o filtro de partículas tende a dar problemas.'],
  [(c) => c.f === 'Elétrico', 'Faz mais sentido se puder carregar em casa ou no trabalho. Depender só de postos públicos sai mais caro e dá mais trabalho.'],
];
export function note(c: Car) {
  const r = NOTES.find(([t]) => t(c));
  return r ? (typeof r[1] === 'function' ? r[1](c) : r[1]) : '';
}

export const TIPS: [string, string][] = [
  ['Um motor pequeno não é para quem vive na autoestrada', 'Um 1.0 sem turbo, com 65 a 75 cv, chega aos 120 km/h mas vai sempre no limite: faz barulho, gasta mais e custa a ultrapassar. Os 1.0 turbo com 90 cv ou mais já andam bem.'],
  ['Gasóleo só compensa com muitos quilómetros', 'Se faz menos de 15 000 a 20 000 km por ano, ou sobretudo cidade, a gasolina ou o híbrido saem quase sempre mais baratos e dão menos problemas.'],
  ['O híbrido brilha na cidade', 'Nos trajetos com para-arranca, um híbrido completo gasta muito pouco. Na autoestrada a vantagem é menor.'],
  ['Elétrico pede um sítio para carregar', 'Carregar em casa custa uma fração do preço dos postos rápidos. Sem garagem ou lugar com tomada, pense duas vezes.'],
  ['O IUC paga-se todos os anos', 'O imposto de circulação depende da cilindrada e das emissões de CO2. Um motor maior ou mais poluente pesa no orçamento ano após ano.'],
  ['Num usado, o historial vale mais que os quilómetros', 'Um carro com revisões feitas e faturas guardadas é melhor compra do que um com menos quilómetros e sem papéis.'],
  ['Importado? Veja bem os papéis', 'Muitos usados à venda em Portugal vêm de fora. Confirme que o ISV está pago, que já tem matrícula portuguesa e que o Documento Único está em nome de quem vende.'],
  ['Sete lugares nem sempre são sete adultos', 'Na maioria dos carros de 7 lugares, a terceira fila é para crianças. Leve a família a experimentar antes de comprar.'],
];
