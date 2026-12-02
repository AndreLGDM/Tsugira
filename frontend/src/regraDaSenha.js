// Regra da senha (RS-02): funções puras, com os mesmos textos e a mesma ordem do SenhaValidaValidator.
// O backend decide; aqui a pessoa vê o problema antes de enviar.

export const DICA_DA_SENHA = 'Mínimo de 8 caracteres, com letra maiúscula, letra minúscula, número e símbolo.';

const MSG_ESPACOS = 'A senha não pode ter espaços.';
const MSG_ACENTOS = 'A senha não pode ter acentos.';
const MSG_ESPACOS_E_ACENTOS = 'A senha não pode ter espaços nem acentos.';
const MSG_OUTRO = 'Use só letras sem acento, números e símbolos do teclado.';
const MSG_MINIMO = 'A senha deve ter pelo menos 8 caracteres.';
const MSG_MAXIMO = 'A senha pode ter até 72 caracteres.';
const MSG_COMPOSICAO = 'A senha deve ter pelo menos uma letra maiúscula, uma minúscula, um número e um símbolo.';

const FORA_DO_CONJUNTO = /[^!-~]/u;
const ESPACO = /\p{White_Space}/u;
// acento: letra fora do ASCII cuja forma NFD começa por letra ASCII ("á" vira "a" + acento)
const ACENTUADA = (caractere) => /^[A-Za-z]/.test(caractere.normalize('NFD'));

export function avisoDeCaractere(senha) {
  if (!FORA_DO_CONJUNTO.test(senha)) return undefined;
  const caracteres = [...senha].filter((c) => FORA_DO_CONJUNTO.test(c));
  const espaco = caracteres.some((c) => ESPACO.test(c));
  const acento = caracteres.some((c) => !ESPACO.test(c) && ACENTUADA(c));
  const outro = caracteres.some((c) => !ESPACO.test(c) && !ACENTUADA(c));
  if (outro) return MSG_OUTRO;
  if (espaco && acento) return MSG_ESPACOS_E_ACENTOS;
  return espaco ? MSG_ESPACOS : MSG_ACENTOS;
}

const temMaiuscula = (senha) => /[A-Z]/.test(senha);
const temMinuscula = (senha) => /[a-z]/.test(senha);
const temNumero = (senha) => /[0-9]/.test(senha);
const temSimbolo = (senha) => /[!-/:-@[-`{-~]/.test(senha);
const tamanho = (senha) => [...senha].length;

export function validarSenha(senha) {
  const aviso = avisoDeCaractere(senha);
  if (aviso) return aviso;
  if (tamanho(senha) < 8) return MSG_MINIMO;
  if (tamanho(senha) > 72) return MSG_MAXIMO;
  if (!temMaiuscula(senha) || !temMinuscula(senha) || !temNumero(senha) || !temSimbolo(senha)) return MSG_COMPOSICAO;
  return undefined;
}

export function itensDaRegra(senha) {
  return [
    { texto: 'Pelo menos 8 caracteres', atendido: tamanho(senha) >= 8 },
    { texto: 'Uma letra maiúscula', atendido: temMaiuscula(senha) },
    { texto: 'Uma letra minúscula', atendido: temMinuscula(senha) },
    { texto: 'Um número', atendido: temNumero(senha) },
    { texto: 'Um símbolo', atendido: temSimbolo(senha) },
    { texto: 'Sem espaços ou acentos', atendido: senha !== '' && !avisoDeCaractere(senha) },
  ];
}

export const textoDaForca = (nota) => `Força da senha: ${nota <= 1 ? 'fraca' : nota === 2 ? 'média' : 'forte'}`;

const MSG_DIFERENTES = 'As senhas ainda não são iguais.';

export function conferirConfirmacao(senha, confirmacao) {
  if (!confirmacao) return 'Confirme a senha.';
  return confirmacao === senha ? undefined : MSG_DIFERENTES;
}

export function avisoDaConfirmacao(senha, confirmacao, conferida) {
  if (!confirmacao || (!conferida && confirmacao.length < senha.length)) return undefined;
  return confirmacao === senha ? 'As senhas são iguais.' : MSG_DIFERENTES;
}
