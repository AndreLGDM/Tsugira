import formatarData from '../../formatarData';
import { completarLink, validarLink } from '../../link';
import { contarPontos, normalizarTexto } from '../../normalizarTexto';
import { montarData } from '../CadastroCidadaoPage/validacao';
import { UFS } from '../../validarOrganizacao';

// Espelha o OportunidadeRequest do backend (RS-17, RF-11 / CA-3, CA-7, CA-8, CA-10 a CA-12); quem decide é a API. A tela confere o tamanho
// do texto depois de `normalizarTexto` (só apara e reduz espaços) e envia o texto como foi digitado: quem normaliza é o servidor.
export const VAZIO_DATA = { dia: '', mes: '', ano: '' };
export const VAZIO_DATA_E_HORA = { ...VAZIO_DATA, hora: '', minuto: '' };

const doisDigitos = (n) => String(n).padStart(2, '0');
const entre = (tamanho, minimo, maximo) => tamanho >= minimo && tamanho <= maximo;
const isoDe = (data) => `${data.getFullYear()}-${doisDigitos(data.getMonth() + 1)}-${doisDigitos(data.getDate())}`;

// Mesma regra do servidor, LocalDate.plusYears(1): 29/02 vira 28/02 no ano seguinte.
function umAnoDepois(hoje) {
  const ano = hoje.getFullYear() + 1;
  const mes = hoje.getMonth() + 1;
  return `${ano}-${doisDigitos(mes)}-${doisDigitos(Math.min(hoje.getDate(), new Date(ano, mes, 0).getDate()))}`;
}

// RNF-10 / CA-11: a primeira mensagem que se aplicar à data (partes vazias, ano sem 4 algarismos, data que não existe), ou undefined.
function validarDataDoGrupo({ dia, mes, ano }, grupoVazio) {
  const faltam = [!dia && 'o dia', !mes && 'o mês', !ano && 'o ano'].filter(Boolean);
  if (faltam.length === 3) return grupoVazio;
  if (faltam.length) return `Informe ${faltam.join(' e ')}.`;
  if (!/^[0-9]{4}$/.test(ano)) return 'Informe o ano com 4 números, como 2027.';
  return montarData(dia, mes, ano) ? undefined : 'Informe uma data válida.';
}

function validarPrazo(prazo, hoje) {
  const mensagem = validarDataDoGrupo(prazo, 'Informe o prazo de inscrição.');
  if (mensagem) return mensagem;
  const data = montarData(prazo.dia, prazo.mes, prazo.ano);
  if (data < isoDe(hoje)) return 'O prazo deve ser hoje ou uma data futura.';
  const teto = umAnoDepois(hoje);
  return data > teto ? `O prazo pode ser de até um ano a partir de hoje. Escolha uma data até ${formatarData(teto)}.` : undefined;
}

// RF-11 / CA-8: o passado só é recusado ao publicar (`modo` "criar"); o teto de um ano vale na publicação e na edição.
function validarInicio(inicio, hoje, modo) {
  const { hora, minuto } = inicio;
  if (Object.values(inicio).every((parte) => !parte)) return 'Informe a data e o horário de início.';
  const mensagem = validarDataDoGrupo(inicio, 'Informe a data e o horário de início.');
  if (mensagem) return mensagem;
  if (!hora || !minuto) return 'Informe a hora e o minuto.';
  if (Number(hora) > 23 || Number(minuto) > 59) return 'Informe um horário válido, como 14:30.';
  const data = montarData(inicio.dia, inicio.mes, inicio.ano);
  if (modo === 'criar' && `${data}T${doisDigitos(hora)}:${doisDigitos(minuto)}` < `${isoDe(hoje)}T${doisDigitos(hoje.getHours())}:${doisDigitos(hoje.getMinutes())}`) {
    return 'Essa data já passou. Escolha uma data e um horário a partir de agora.';
  }
  const teto = umAnoDepois(hoje);
  return data > teto ? `O início pode ser em até um ano a partir de hoje. Escolha uma data até ${formatarData(teto)}.` : undefined;
}

function validarTitulo(bruto) {
  const titulo = normalizarTexto(bruto);
  if (!titulo) return 'Informe o título.';
  if (!entre(contarPontos(titulo), 5, 120)) return 'O título deve ter de 5 a 120 caracteres.';
  return /\p{L}/u.test(titulo) ? undefined : 'Escreva o título com pelo menos uma letra.';
}

// RF-11 / CA-11, CA-19: vazia só é erro fora do ONLINE; quem diz se a cidade é da lista do IBGE é o CampoDeCidade (`naLista`, falso com a lista da UF
// carregada e o texto fora dela) e, no fim, o servidor. Sem `naLista`, a tela deixa o servidor decidir.
function validarCidade(bruta, modalidade, naLista) {
  if (!normalizarTexto(bruta ?? '')) return modalidade === 'ONLINE' ? undefined : 'Informe a cidade.';
  return naLista === false ? 'Escolha uma cidade da lista.' : undefined;
}

function validarLocal(bruto, modalidade) {
  if (modalidade === 'ONLINE') return undefined; // o local de uma oportunidade online é descartado no envio (RF-11 / CA-7)
  const local = normalizarTexto(bruto);
  if (!local) return 'Informe o endereço onde a oportunidade acontece.';
  return entre(contarPontos(local), 5, 200) ? undefined : 'O endereço deve ter de 5 a 200 caracteres.';
}

function validarDescricao(bruta) {
  const descricao = bruta.trim();
  if (!descricao) return 'Informe a descrição.';
  return entre(contarPontos(descricao), 20, 2000) ? undefined : 'A descrição deve ter de 20 a 2000 caracteres.';
}

function validarVagas(vagas) {
  if (!vagas) return 'Informe o número de vagas.';
  return /^[0-9]+$/.test(vagas) && entre(Number(vagas), 1, 9999) ? undefined : 'O número de vagas deve ser de 1 a 9999.';
}

// `hoje` é a data e a hora da tela (new Date()), para o teste fixar o relógio. Devolve só as mensagens que valem, por campo.
export function validarOportunidade(valores, hoje, modo) {
  const erros = {
    titulo: validarTitulo(valores.titulo),
    descricao: validarDescricao(valores.descricao),
    categoriaId: valores.categoriaId ? undefined : 'Escolha a categoria.',
    publicoPrioritario: valores.publicoPrioritario ? undefined : 'Escolha o público prioritário.',
    modalidade: valores.modalidade ? undefined : 'Escolha a modalidade.',
    cidade: validarCidade(valores.cidade, valores.modalidade, valores.naLista),
    uf: UFS.includes(valores.uf) ? undefined : 'Escolha o estado.',
    local: validarLocal(valores.local, valores.modalidade),
    prazo: validarPrazo(valores.prazo, hoje),
    inicio: validarInicio(valores.inicio, hoje, modo),
    vagas: validarVagas(valores.vagas),
    link: validarLink(completarLink(valores.link)),
  };
  return Object.fromEntries(Object.entries(erros).filter(([, mensagem]) => mensagem));
}

// Corpo de OportunidadeRequest a partir dos valores da tela (RS-12: sem organização, status nem id). Os textos vão como foram digitados.
export const dadosDaOportunidade = (v) => ({
  titulo: v.titulo,
  descricao: v.descricao,
  categoriaId: Number(v.categoriaId),
  publicoPrioritario: v.publicoPrioritario,
  modalidade: v.modalidade,
  cidade: normalizarTexto(v.cidade) ? v.cidade : null, // ONLINE pode ir sem cidade
  uf: v.uf,
  local: v.modalidade === 'ONLINE' ? null : v.local,
  prazo: montarData(v.prazo.dia, v.prazo.mes, v.prazo.ano),
  inicio: `${montarData(v.inicio.dia, v.inicio.mes, v.inicio.ano)}T${doisDigitos(v.inicio.hora)}:${doisDigitos(v.inicio.minuto)}`,
  vagas: Number(v.vagas),
  link: completarLink(v.link),
});

// UC-17: os valores da tela a partir do detalhe (OportunidadeDetalheResponse); "2027-01-05T14:00:00" vira dia, mês, ano, hora e minuto.
export function daOportunidade(o) {
  const [ano, mes, dia] = o.inicio.slice(0, 10).split('-');
  const [anoDoPrazo, mesDoPrazo, diaDoPrazo] = o.prazo.split('-');
  return {
    titulo: o.titulo,
    descricao: o.descricao,
    categoriaId: String(o.categoriaId),
    publicoPrioritario: o.publicoPrioritario,
    modalidade: o.modalidade,
    cidade: o.cidade ?? '', // ONLINE sem cidade vem nula
    uf: o.uf,
    local: o.local ?? '',
    link: o.link ?? '',
    vagas: String(o.vagas),
    prazo: { dia: diaDoPrazo, mes: mesDoPrazo, ano: anoDoPrazo },
    inicio: { dia, mes, ano, hora: o.inicio.slice(11, 13), minuto: o.inicio.slice(14, 16) },
  };
}
