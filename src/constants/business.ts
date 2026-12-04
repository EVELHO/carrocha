// Fill in before going live. These appear in the Privacy Policy, the Terms and the contact links.
// `npm run check-live` lists anything still missing.
export const BUSINESS = {
  marca: 'Que carro?',
  empresa: '', // legal name, e.g. "Que Carro, Lda." or your name if you trade as a sole trader
  nif: '',
  morada: '', // registered address
  email: '', // where people write to you, incl. privacy requests
  telefone: '', // optional
  // Loan referrals: put the Banco de Portugal registration number of the credit intermediary
  // (yours or your partner's). Leave empty to hide the loan request button.
  intermediarioCredito: '',
  atualizado: '4 de dezembro de 2026', // date of the legal texts
};

export const missingBusiness = () =>
  (['empresa', 'nif', 'morada', 'email'] as const).filter((k) => !BUSINESS[k].trim());
