import { validarCnpj } from './cnpj';
import { completarLink, validarLink } from './link';

export const UFS = ['AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI', 'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO'];

// RF-03 / CA-17: o nome de cada sigla, para o seletor 'Estado (UF)' mostrar 'Pernambuco (PE)' e enviar a sigla.
export const NOMES_DAS_UFS = {
  AC: 'Acre', AL: 'Alagoas', AP: 'Amapá', AM: 'Amazonas', BA: 'Bahia', CE: 'Ceará', DF: 'Distrito Federal', ES: 'Espírito Santo', GO: 'Goiás',
  MA: 'Maranhão', MT: 'Mato Grosso', MS: 'Mato Grosso do Sul', MG: 'Minas Gerais', PA: 'Pará', PB: 'Paraíba', PR: 'Paraná', PE: 'Pernambuco',
  PI: 'Piauí', RJ: 'Rio de Janeiro', RN: 'Rio Grande do Norte', RS: 'Rio Grande do Sul', RO: 'Rondônia', RR: 'Roraima', SC: 'Santa Catarina',
  SP: 'São Paulo', SE: 'Sergipe', TO: 'Tocantins',
};

// Espelha o OrganizacaoRequest do backend (RS-16, RS-17, RS-21); quem decide é a API. Os textos valem aparados, como no envio.
const entre = (texto, minimo, maximo) => texto.length >= minimo && texto.length <= maximo;

// `naLista` vem do CampoDeCidade: falso (a lista da UF está carregada e o texto não é de lá) barra o envio; indefinido deixa o servidor decidir.
export default function validarOrganizacao({ nomeOrganizacao, descricao, cidade, uf, link, cnpj = '', naLista }) {
  const nome = nomeOrganizacao.trim();
  const texto = descricao.trim();
  const local = cidade.trim();
  const erros = {
    nomeOrganizacao: !nome ? 'Informe o nome da organização.' : !entre(nome, 2, 120) ? 'O nome deve ter de 2 a 120 caracteres.' : undefined,
    descricao: !texto ? 'Informe a descrição da organização.' : !entre(texto, 20, 1000) ? 'A descrição deve ter de 20 a 1000 caracteres.' : undefined,
    cidade: !local ? 'Informe a cidade.' : naLista === false ? 'Escolha uma cidade da lista.' : undefined,
    uf: UFS.includes(uf) ? undefined : 'Escolha o estado.',
    link: validarLink(completarLink(link)),
    cnpj: validarCnpj(cnpj), // RF-03 / CA-14, RS-52: opcional
  };
  return Object.fromEntries(Object.entries(erros).filter(([, mensagem]) => mensagem));
}

// Corpo de OrganizacaoRequest a partir dos valores da tela: textos aparados e link completado (RS-21).
export const dadosDaOrganizacao = ({ nomeOrganizacao, descricao, cidade, uf, link, cnpj = '' }) => ({
  nome: nomeOrganizacao.trim(),
  descricao: descricao.trim(),
  cidade: cidade.trim(),
  uf,
  link: completarLink(link),
  cnpj: cnpj.trim() || null, // quem normaliza é o servidor; vazio é "sem CNPJ"
});
