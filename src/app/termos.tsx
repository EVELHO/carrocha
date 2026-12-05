import { LegalPage, fill } from '@/components/legal';
import { BUSINESS as B } from '@/constants/business';
import { SERVICES } from '@/data/money';

export default function Termos() {
  return (
    <LegalPage title="Termos e Condições" sections={[
      ['Quem somos', [
        `A ${B.marca} é um serviço de ${fill(B.empresa)}, NIF ${fill(B.nif)}, ${fill(B.morada)}. Contacto: ${fill(B.email)}${B.telefone ? `, ${B.telefone}` : ''}.`,
      ]],
      ['A informação sobre carros', [
        'As notas, os preços e os conselhos são estimativas nossas, feitas com cuidado, para o ajudar a comparar. Não são uma avaliação de um carro em concreto nem substituem ver o carro. Os preços variam com o estado, os quilómetros e o vendedor.',
      ]],
      ['A conta', [
        'A conta é gratuita. É responsável por manter a palavra-passe segura. Pode apagá-la a qualquer momento em A minha conta.',
      ]],
      ['Serviços pagos', [
        `Preços de partida, com IVA incluído: ${SERVICES.map((s) => `${s.nome}, a partir de ${s.preco} €`).join('; ')}.`,
        'O preço final depende do carro, do local e do que for preciso ver. Depois de recebermos o pedido, uma pessoa da nossa equipa confirma consigo o preço final e o dia. Fazer o pedido não o obriga a nada: só paga se aceitar o preço final.',
        'Pode cancelar sem custos até 24 horas antes da hora marcada. Tem também 14 dias para desistir de um contrato feito à distância; se pedir que o serviço seja feito antes, paga apenas a parte já prestada.',
        'O nosso relatório reflete o que é possível ver no dia sem desmontar o carro. Não garantimos que o carro não tenha avarias escondidas, nem respondemos pelo negócio entre si e o vendedor.',
      ]],
      ['Crédito', [
        'A simulação de prestação é indicativa e usa uma taxa de referência. A taxa, a TAEG e as condições reais constam da proposta da entidade financeira, que decide se concede o crédito.',
        B.intermediarioCredito
          ? `A intermediação de crédito é feita por intermediário de crédito registado no Banco de Portugal com o n.º ${B.intermediarioCredito}.`
          : 'Os pedidos de crédito ainda não estão disponíveis.',
      ]],
      ['Reclamações e litígios', [
        'Pode reclamar no Livro de Reclamações Eletrónico (www.livroreclamacoes.pt) ou escrever-nos.',
        'Em caso de litígio de consumo pode recorrer ao CNIACC, Centro Nacional de Informação e Arbitragem de Conflitos de Consumo (www.cniacc.pt), ou a outra entidade de resolução alternativa de litígios competente (lista em www.consumidor.gov.pt).',
        'Aplica-se a lei portuguesa.',
      ]],
    ]} />
  );
}
