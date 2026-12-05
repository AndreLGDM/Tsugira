import { validarCnpj } from './cnpj';
import { completarLink, validarLink } from './link';

export const UFS = ['AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI', 'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO'];

// Espelha o OrganizacaoRequest do backend (RS-16, RS-17, RS-21); quem decide é a API. Os textos valem aparados, como no envio.
const entre = (texto, minimo, maximo) => texto.length >= minimo && texto.length <= maximo;

export default function validarOrganizacao({ nomeOrganizacao, descricao, cidade, uf, link, cnpj = '' }) {
  const nome = nomeOrganizacao.trim();
  const texto = descricao.trim();
  const local = cidade.trim();
  const erros = {
    nomeOrganizacao: !nome ? 'Informe o nome da organização.' : !entre(nome, 2, 120) ? 'O nome deve ter de 2 a 120 caracteres.' : undefined,
    descricao: !texto ? 'Informe a descrição da organização.' : !entre(texto, 20, 1000) ? 'A descrição deve ter de 20 a 1000 caracteres.' : undefined,
    cidade: !local ? 'Informe a cidade.' : !entre(local, 2, 80) ? 'A cidade deve ter de 2 a 80 caracteres.' : undefined,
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
