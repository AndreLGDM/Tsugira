// Regra da senha (RS-02): funções puras, com os mesmos textos e a mesma ordem do SenhaValidaValidator.
// O backend decide; aqui a pessoa vê o problema antes de enviar.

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

// RF-01 / CA-9, RF-04 / CA-9: aviso imediato do campo (não confere mínimo nem composição e nunca corta o valor).
export const avisoDaSenha = (senha) => avisoDeCaractere(senha) ?? (tamanho(senha) > 72 ? MSG_MAXIMO : undefined);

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
    { texto: 'Só letras sem acento, números e símbolos, sem espaços', atendido: senha !== '' && !avisoDeCaractere(senha) },
  ];
}

// RF-01 / CA-18: notas 0 a 2 são "fraca", 3 "média", 4 "forte".
export const textoDaForca = (nota) => `Força da senha: ${nota <= 2 ? 'fraca' : nota === 3 ? 'média' : 'forte'}`;

// RF-01 / CA-18: o nome e o e-mail do formulário entram no medidor como palavras fracas.
export function dadosPessoais(nome, email) {
  const [n, e] = [nome.trim(), email.trim()];
  return [n, ...n.split(/\s+/), e, e.split('@')[0]].filter(Boolean);
}

// RF-01 / CA-20: textos próprios para as chaves de aviso e de sugestão da biblioteca (`sequences`, `recentYears` e `dates`
// existem nas duas tabelas, com textos diferentes). Chave fora da tabela, como as de senha vazada (`pwned`), não dá motivo.
const AVISOS = new Map(
  Object.entries({
    straightRow: 'Evite letras seguidas no teclado, como qwerty.',
    keyPattern: 'Evite padrões do teclado.',
    simpleRepeat: 'Evite repetir o mesmo caractere, como aaa.',
    extendedRepeat: 'Evite repetir grupos de caracteres, como abcabc.',
    sequences: 'Evite sequências e datas.',
    recentYears: 'Evite sequências e datas.',
    dates: 'Evite sequências e datas.',
    topTen: 'Essa senha é muito comum.',
    topHundred: 'Essa senha é muito comum.',
    common: 'Essa senha é muito comum.',
    similarToCommon: 'Essa senha é parecida com uma senha muito comum.',
    wordByItself: 'Uma palavra sozinha é fácil de adivinhar.',
    namesByThemselves: 'Nomes e sobrenomes sozinhos são fáceis de adivinhar.',
    commonNames: 'Nomes e sobrenomes comuns são fáceis de adivinhar.',
    userInputs: 'Não use seu nome nem seu e-mail na senha.',
  }),
);
const SUGESTOES = new Map(
  Object.entries({
    l33t: 'Evite trocas previsíveis, como @ no lugar de a.',
    reverseWords: 'Evite palavras comuns escritas de trás para frente.',
    allUppercase: 'Use só algumas letras maiúsculas, não todas.',
    capitalization: 'Use letras maiúsculas também fora do começo.',
    dates: 'Evite datas e anos ligados a você.',
    recentYears: 'Evite anos recentes.',
    associatedYears: 'Evite anos ligados a você.',
    sequences: 'Evite sequências, como abc ou 123.',
    repeated: 'Evite repetir palavras e caracteres.',
    longerKeyboardPattern: 'Evite padrões do teclado.',
    anotherWord: 'Acrescente mais palavras pouco comuns.',
    useWords: 'Use várias palavras, sem formar uma frase conhecida.',
    noNeed: 'Uma senha mais longa fica mais forte.',
  }),
);

export const motivoDaForca = ({ warning, suggestions }) => (warning ? AVISOS.get(warning) : SUGESTOES.get(suggestions[0]));

const MSG_DIFERENTES = 'As senhas ainda não são iguais.';

export function conferirConfirmacao(senha, confirmacao) {
  if (!confirmacao) return 'Confirme a senha.';
  return confirmacao === senha ? undefined : MSG_DIFERENTES;
}

export function avisoDaConfirmacao(senha, confirmacao, conferida) {
  if (!confirmacao || (!conferida && confirmacao.length < senha.length)) return undefined;
  return confirmacao === senha ? 'As senhas são iguais.' : MSG_DIFERENTES;
}
