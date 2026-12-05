import { LegalPage, fill } from '@/components/legal';
import { BUSINESS as B } from '@/constants/business';

export default function Privacidade() {
  return (
    <LegalPage title="Política de Privacidade" sections={[
      ['Quem trata os seus dados', [
        `O responsável pelo tratamento dos dados pessoais recolhidos na ${B.marca} é ${fill(B.empresa)}, NIF ${fill(B.nif)}, com sede em ${fill(B.morada)}.`,
        `Para qualquer questão sobre os seus dados escreva para ${fill(B.email)}.`,
      ]],
      ['Que dados recolhemos', [
        'Sem conta: as respostas às perguntas e as prioridades que escolhe ficam apenas no seu dispositivo.',
        'Com conta: nome, email, palavra-passe (guardada cifrada, nunca a vemos) e os carros que guarda.',
        'Pedido de ajuda: nome, telemóvel, o carro, o link do anúncio, o distrito, o dia que prefere, as notas que escrever e as suas prioridades.',
        'Pedido de crédito: nome, telemóvel, email, o carro, o valor e o prazo e, se o indicar, o rendimento mensal.',
      ]],
      ['Para que os usamos', [
        'Para lhe dar acesso à conta e guardar os seus carros (execução do contrato que aceita ao criar a conta).',
        'Para marcar e prestar o serviço que pedir e emitir a fatura (diligências pré-contratuais, contrato e obrigações legais).',
        'Para pedir propostas de crédito: só enviamos os seus dados a uma entidade financeira parceira com o seu consentimento expresso, que pode retirar a qualquer momento.',
        'Não vendemos os seus dados e não os usamos para publicidade.',
      ]],
      ['Com quem partilhamos', [
        'Supabase (base de dados e contas, servidores na União Europeia) e Vercel (alojamento do site), que tratam os dados apenas por nossa conta.',
        'A entidade financeira parceira, só nos pedidos de crédito e com o seu consentimento.',
      ]],
      ['Quanto tempo os guardamos', [
        'Conta e carros guardados: até apagar a conta.',
        'Pedidos que não chegam a serviço: até 12 meses.',
        'Dados de serviços faturados: 10 anos, como exige a lei fiscal.',
      ]],
      ['Armazenamento no seu dispositivo', [
        'Guardamos no seu dispositivo as suas preferências e, se tiver conta, a sessão iniciada. É o mínimo necessário para a aplicação funcionar. Não usamos cookies de publicidade nem de rastreio.',
      ]],
      ['Os seus direitos', [
        `Pode pedir acesso, retificação, apagamento, limitação, portabilidade ou opor-se ao tratamento dos seus dados escrevendo para ${fill(B.email)}. Pode apagar a conta a qualquer momento em A minha conta.`,
        'Se achar que os seus dados não foram bem tratados, pode apresentar queixa à Comissão Nacional de Proteção de Dados (www.cnpd.pt).',
      ]],
    ]} />
  );
}
