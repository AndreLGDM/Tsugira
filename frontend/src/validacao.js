// RF-18 / CA-3, RF-25 / CA-8, RS-17: a regra do motivo do ADMIN (UC-18, UC-32). O motivo não é aparado, o tamanho vale no valor bruto,
// como no servidor; só o vazio ou em branco tem mensagem própria.
export function validarMotivo(motivo) {
  if (!motivo.trim()) return 'Informe o motivo.';
  return motivo.length < 10 || motivo.length > 500 ? 'O motivo deve ter de 10 a 500 caracteres.' : undefined;
}
