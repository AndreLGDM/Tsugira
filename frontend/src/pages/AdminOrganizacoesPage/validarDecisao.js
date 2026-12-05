import { semConfirmacao } from '../../mensagens';

// Espelha o AprovacaoRequest do backend (RS-17): ao menos uma conferência e observação de 10 a 500 caracteres, aparada.
// Devolve só as mensagens que valem, por campo.
export function validarAprovacao(conferencias, observacao) {
  const texto = observacao.trim();
  const erros = {
    conferencias:
      conferencias.length === 0
        ? 'Marque pelo menos um item conferido.'
        : conferencias.length === 1 && conferencias[0] === 'CNPJ_CONFERIDO'
          ? 'Marque pelo menos um item além do CNPJ.' // RS-52 (SG-8): o CNPJ sozinho não aprova
          : undefined,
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

// RF-08 / CA-29: falha de rede, 5xx ou 20 s sem resposta (status 0) viram a mesma frase; o resto (404, 409) usa a mensagem da API.
export const mensagemDaFalha = (erro, acao, nome) =>
  semConfirmacao(erro) ? `Não foi possível ${acao} a organização '${nome}'. Verifique sua conexão e tente de novo.` : erro.message;
