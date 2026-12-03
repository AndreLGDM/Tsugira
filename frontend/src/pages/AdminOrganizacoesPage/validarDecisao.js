// Espelha o AprovacaoRequest do backend (RS-17): ao menos uma conferência e observação de 10 a 500 caracteres, aparada.
// Devolve só as mensagens que valem, por campo.
export function validarAprovacao(conferencias, observacao) {
  const texto = observacao.trim();
  const erros = {
    conferencias: conferencias.length === 0 ? 'Marque pelo menos um item conferido.' : undefined,
    observacao: !texto ? 'Escreva uma observação sobre a aprovação.' : texto.length < 10 || texto.length > 500 ? 'A observação deve ter de 10 a 500 caracteres.' : undefined,
  };
  return Object.fromEntries(Object.entries(erros).filter(([, mensagem]) => mensagem));
}

// RF-08 / CA-26: o motivo da rejeição, de 10 a 500 caracteres, aparado.
export function validarMotivo(motivo) {
  const texto = motivo.trim();
  if (!texto) return 'Informe o motivo da rejeição.';
  return texto.length < 10 || texto.length > 500 ? 'O motivo deve ter de 10 a 500 caracteres.' : undefined;
}
