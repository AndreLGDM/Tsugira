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

// RF-05 / CA-9, RF-27 / CA-8: a "senha atual" (troca e exclusão) só confere o conjunto de caracteres e o máximo, nunca o mínimo nem a composição.
export const validarSenhaAtual = (senha) => (senha ? avisoDaSenha(senha) : 'Informe a senha atual.');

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
  const naoAtendido = senha !== '' && Boolean(avisoDeCaractere(senha));
  return [
    { texto: 'Pelo menos 8 caracteres', atendido: tamanho(senha) >= 8, naoAtendido: false },
    { texto: 'Uma letra maiúscula', atendido: temMaiuscula(senha), naoAtendido: false },
    { texto: 'Uma letra minúscula', atendido: temMinuscula(senha), naoAtendido: false },
    { texto: 'Um número', atendido: temNumero(senha), naoAtendido: false },
    { texto: 'Um símbolo', atendido: temSimbolo(senha), naoAtendido: false },
    // RF-01 / CA-15: terceiro estado, "Não atendido", só com caractere proibido; vazio fica em "Pendente"
    { texto: 'Só letras sem acento, números e símbolos, sem espaços', atendido: senha !== '' && !naoAtendido, naoAtendido },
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
    straightRow: 'Essa senha usa letras seguidas do teclado, como qwerty, fáceis de adivinhar.',
    keyPattern: 'Essa senha segue um desenho no teclado, fácil de adivinhar.',
    simpleRepeat: 'Essa senha repete o mesmo caractere, como aaa, e fica fácil de adivinhar.',
    extendedRepeat: 'Essa senha repete um grupo de caracteres, como abcabc, e fica fácil de adivinhar.',
    sequences: 'Essa senha tem uma sequência, como abc ou 123, fácil de adivinhar.',
    recentYears: 'Essa senha tem um ano recente, fácil de adivinhar.',
    dates: 'Essa senha tem uma data, fácil de adivinhar.',
    topTen: 'Essa senha está entre as mais usadas e é fácil de adivinhar.',
    topHundred: 'Essa senha está entre as mais usadas e é fácil de adivinhar.',
    common: 'Essa senha está entre as mais usadas e é fácil de adivinhar.',
    similarToCommon: 'Essa senha é muito parecida com uma das senhas mais usadas.',
    wordByItself: 'Essa senha é quase só uma palavra, fácil de adivinhar.',
    namesByThemselves: 'Essa senha é quase só um nome ou sobrenome, fácil de adivinhar.',
    commonNames: 'Essa senha usa um nome ou sobrenome comum, fácil de adivinhar.',
    userInputs: 'Essa senha usa seu nome ou seu e-mail, que outras pessoas podem saber.',
  }),
);
const SUGESTOES = new Map(
  Object.entries({
    l33t: 'Essa senha troca letras por símbolos de um jeito previsível, como @ no lugar de a.',
    reverseWords: 'Essa senha usa uma palavra comum escrita de trás para frente, fácil de adivinhar.',
    allUppercase: 'Essa senha está toda em maiúsculas, o que não a deixa mais difícil de adivinhar.',
    capitalization: 'Essa senha tem maiúscula só na primeira letra, o jeito mais fácil de adivinhar.',
    dates: 'Essa senha tem uma data, fácil de adivinhar.',
    recentYears: 'Essa senha tem um ano recente, fácil de adivinhar.',
    associatedYears: 'Essa senha tem um ano que pode estar ligado a você.',
    sequences: 'Essa senha tem uma sequência, como abc ou 123, fácil de adivinhar.',
    repeated: 'Essa senha repete palavras ou caracteres e fica fácil de adivinhar.',
    longerKeyboardPattern: 'Essa senha segue um desenho no teclado, fácil de adivinhar.',
    anotherWord: 'Essa senha usa uma palavra comum e um padrão fácil de adivinhar.',
    useWords: 'Essa senha é previsível e fácil de adivinhar.',
    noNeed: 'Essa senha é previsível e fácil de adivinhar.',
  }),
);

// Sem aviso, a biblioteca só devolve sugestões (`anotherWord` vem sempre primeiro, haja palavra ou não): o trecho reconhecido
// na `sequence` diz o que há de errado. Lista de senhas mais usadas (`passwords-*`) vale mais que outra palavra do dicionário.
export function motivoDaForca({ warning, suggestions }, sequence = []) {
  if (warning) return AVISOS.get(warning);
  if (suggestions.length === 0) return undefined;
  if (sequence.some((trecho) => trecho.dictionaryName?.startsWith('passwords'))) return AVISOS.get('common');
  if (sequence.some((trecho) => trecho.pattern === 'dictionary')) return SUGESTOES.get('anotherWord');
  const outra = suggestions.find((chave) => chave !== 'anotherWord');
  return outra ? SUGESTOES.get(outra) : 'Essa senha é curta e fácil de adivinhar.';
}

const MSG_DIFERENTES = 'As senhas ainda não são iguais.';

export function conferirConfirmacao(senha, confirmacao) {
  if (!confirmacao) return 'Confirme a senha.';
  return confirmacao === senha ? undefined : MSG_DIFERENTES;
}

export function avisoDaConfirmacao(senha, confirmacao, conferida) {
  if (!confirmacao || (!conferida && confirmacao.length < senha.length)) return undefined;
  return confirmacao === senha ? 'As senhas são iguais.' : MSG_DIFERENTES;
}

// RF-01 / CA-19, RS-47: o texto do balão de senha vazada, igual nas telas que definem senha.
export const AVISO_DE_SENHA_VAZADA = 'Esta senha já apareceu em vazamentos de dados. Recomendamos escolher outra.';
