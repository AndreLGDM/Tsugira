import { validarSenha } from '../../regraDaSenha';

// Espelha o CadastroUsuarioRequest do backend (RS-02, RS-16, RS-17, RS-34); quem decide é a API.
const EMAIL = /^\s*[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)+\s*$/;

const MSG_SEM_DATA = 'Informe a data de nascimento.';
const MSG_ANO = 'Informe o ano com 4 números, como 1990.';
const MSG_DATA_INVALIDA = 'Informe uma data válida.';
const MSG_IDADE = 'É preciso ter 18 anos ou mais para se cadastrar.';
const MSG_ACEITE = 'Para criar a conta, marque que você leu o aviso de privacidade.';

const doisDigitos = (n) => String(n).padStart(2, '0');

// RF-01 / CA-13: aaaa-mm-dd quando dia, mês e ano são só algarismos, o ano tem 4 e a data existe no calendário; senão undefined.
export function montarData(dia, mes, ano) {
  if (![dia, mes, ano].every((parte) => /^[0-9]+$/.test(parte)) || !/^[0-9]{4}$/.test(ano)) return undefined;
  const [d, m, a] = [Number(dia), Number(mes), Number(ano)];
  // new Date(a, m, 0) é o último dia do mês m (e conhece ano bissexto); setFullYear evita que o ano 0099 vire 1999
  const ultimoDia = new Date(2000, m, 0);
  ultimoDia.setFullYear(a, m, 0);
  if (m < 1 || m > 12 || d < 1 || d > ultimoDia.getDate()) return undefined;
  return `${ano}-${doisDigitos(m)}-${doisDigitos(d)}`;
}

// Mesma regra do backend, LocalDate.plusYears(18): o 18º aniversário é a data de nascimento + 18 anos,
// e quem nasceu em 29/02 completa 18 anos no último dia de fevereiro do ano alvo.
// RF-01 / CA-13: a primeira mensagem que se aplicar, ou undefined. Ordem: parte vazia (uma mensagem para uma ou duas
// partes, a geral para as três), ano sem 4 algarismos, data inexistente, menor de 18.
export function validarData(dia, mes, ano) {
  const vazias = [dia, mes, ano].filter((parte) => !parte).length;
  if (vazias === 3) return MSG_SEM_DATA;
  if (vazias) {
    const faltam = [!dia && 'o dia', !mes && 'o mês', !ano && 'o ano'].filter(Boolean);
    return `Informe ${faltam.join(' e ')}.`;
  }
  if (!/^[0-9]{4}$/.test(ano)) return MSG_ANO;
  const dataNascimento = montarData(dia, mes, ano);
  if (!dataNascimento) return MSG_DATA_INVALIDA;
  const [a, m, d] = dataNascimento.split('-').map(Number);
  const diaDoAniversario = Math.min(d, new Date(a + 18, m, 0).getDate());
  const aniversario = `${a + 18}-${doisDigitos(m)}-${doisDigitos(diaDoAniversario)}`;
  const hoje = new Date();
  const hojeIso = `${hoje.getFullYear()}-${doisDigitos(hoje.getMonth() + 1)}-${doisDigitos(hoje.getDate())}`;
  return aniversario > hojeIso ? MSG_IDADE : undefined;
}

// RF-01 / CA-21: o tamanho vale para o nome aparado (a API também o apara antes de conferir); a edição em "Meus dados" usa a mesma regra
export const validarNome = (nome) =>
  !nome.trim() ? 'Informe o nome.' : nome.trim().length < 2 || nome.trim().length > 120 ? 'O nome deve ter de 2 a 120 caracteres.' : undefined;

// RF-01 / CA-3: também usada ao sair do campo em "Esqueci minha senha" (RF-29 / CA-2)
export const validarEmail = (email) =>
  !email.trim()
    ? 'Informe o e-mail.'
    : email.trim().length > 254 || !EMAIL.test(email)
      ? 'Informe um e-mail válido, só com letras sem acento, números e símbolos comuns.'
      : undefined;

export default function validarCadastro({ nome, email, senha, dia, mes, ano, aceitePrivacidade }) {
  const erros = {
    nome: validarNome(nome),
    email: validarEmail(email),
    senha: validarSenha(senha),
    dataNascimento: validarData(dia, mes, ano),
    aceitePrivacidade: aceitePrivacidade ? undefined : MSG_ACEITE,
  };
  return Object.fromEntries(Object.entries(erros).filter(([, mensagem]) => mensagem));
}
