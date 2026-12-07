import { render, screen } from '@testing-library/react';
import DadosDaOportunidade from './DadosDaOportunidade';

// dados fictícios: MinhaOportunidadeResponse (RF-12 / CA-1, CA-3)
const oportunidade = (extra = {}) => ({
  id: 13,
  titulo: 'Plantão de documentação',
  organizacaoNome: 'Coletivo Travessia',
  categoriaNome: 'Documentação e cidadania',
  publicoPrioritario: 'GERAL',
  modalidade: 'PRESENCIAL',
  cidade: 'Recife',
  uf: 'PE',
  local: 'Rua da Aurora, 100 — Boa Vista',
  inicio: '2027-01-05T14:00:00',
  prazo: '2026-12-31',
  vagas: 30,
  aberta: true,
  removidaPeloAdminEm: null,
  motivoRemocao: null,
  ...extra,
});

const SEMPRE = ['Organização', 'Categoria', 'Público', 'Modalidade', 'Cidade', 'Local', 'Início'];
const SO_DA_DISPONIVEL = ['Prazo para se inscrever', 'Vagas'];

describe('DadosDaOportunidade (RF-12 / CA-3)', () => {
  it('RF-12 / CA-1: a oportunidade disponível mostra todas as linhas, com prazo e vagas', () => {
    render(<DadosDaOportunidade oportunidade={oportunidade()} />);

    for (const rotulo of [...SEMPRE, ...SO_DA_DISPONIVEL]) expect(screen.getByText(rotulo)).toBeInTheDocument();
    expect(screen.getByText('31/12/2026')).toBeInTheDocument();
    expect(screen.getByText('30 vagas no total')).toBeInTheDocument();
  });

  it('RF-12 / CA-3: a removida pelo ADMIN esconde "Prazo para se inscrever" e "Vagas" pelo rótulo e mantém todas as outras linhas', () => {
    render(<DadosDaOportunidade oportunidade={oportunidade({ removidaPeloAdminEm: '2026-12-01T10:30:00', motivoRemocao: 'Fora das regras do edital.' })} />);

    for (const rotulo of SO_DA_DISPONIVEL) expect(screen.queryByText(rotulo)).not.toBeInTheDocument();
    expect(screen.queryByText('31/12/2026')).not.toBeInTheDocument();
    expect(screen.queryByText('30 vagas no total')).not.toBeInTheDocument();
    for (const rotulo of SEMPRE) expect(screen.getByText(rotulo)).toBeInTheDocument();
    expect(screen.getByText('Rua da Aurora, 100 — Boa Vista')).toBeInTheDocument();
    expect(screen.getByText('05/01/2027 às 14:00')).toBeInTheDocument();
  });
});

// /gate da busca ampliada, rodada 1: o cartão passa a mostrar "Público" por último; o detalhe da oportunidade não muda
describe('DadosDaOportunidade, ordem no detalhe (RF-16)', () => {
  it('RF-16: sem semPublico (o detalhe), os rótulos seguem a ordem de sempre, com "Público" depois de "Categoria"', () => {
    render(<DadosDaOportunidade oportunidade={oportunidade()} />);

    // RF-15 / CA-6 (Fase 7): o prazo para se inscrever vem antes do início
    expect(screen.getAllByRole('term').map((termo) => termo.textContent)).toEqual(
      ['Organização', 'Categoria', 'Público', 'Modalidade', 'Cidade', 'Local', 'Prazo para se inscrever', 'Início', 'Vagas']);
  });
});

// fatia 6 (UC-11, ADR-039): o selo vem pronto do servidor em cnpjConferidoEm; a tela só o mostra
describe('DadosDaOportunidade, selo "CNPJ verificado" (RF-16 / CA-14)', () => {
  it('RS-52, RF-16 / CA-14, RNF-02: o detalhe só mostra o selo quando a API diz que há, com ícone e texto, e nunca mostra o número', () => {
    const { container } = render(<DadosDaOportunidade oportunidade={oportunidade({ cnpjConferidoEm: '2026-12-01' })} />);

    expect(screen.getByText('CNPJ verificado')).toBeInTheDocument();
    expect(container.textContent).toContain('conferido na Receita em 01/12/2026');
    // o ícone não tem texto próprio para o leitor de tela: a informação está no texto, nunca só na cor
    const icones = container.querySelectorAll('svg, [data-icone]');
    icones.forEach((icone) => expect(icone).toHaveAttribute('aria-hidden', 'true'));
    // nenhum número de CNPJ (14 posições, com ou sem pontuação) no detalhe
    expect(container.textContent).not.toMatch(/[0-9A-Z]{2}\.?[0-9A-Z]{3}\.?[0-9A-Z]{3}\/?[0-9A-Z]{4}-?\d{2}/);
  });

  it('RF-16 / CA-14: o selo fica junto do nome da organização', () => {
    render(<DadosDaOportunidade oportunidade={oportunidade({ cnpjConferidoEm: '2026-12-01' })} />);

    // na mesma linha "Organização" da lista de dados (o dd que segue o dt "Organização")
    const valorDaOrganizacao = screen.getByText('Organização').nextElementSibling;
    expect(valorDaOrganizacao).toHaveTextContent('Coletivo Travessia');
    expect(valorDaOrganizacao).toContainElement(screen.getByText('CNPJ verificado'));
  });

  it.each([
    ['nulo', null],
    ['ausente', undefined],
  ])('RF-16 / CA-14, CA-15: com cnpjConferidoEm %s, nada aparece no lugar do selo (nem "sem CNPJ")', (_caso, valor) => {
    const { container } = render(<DadosDaOportunidade oportunidade={oportunidade({ cnpjConferidoEm: valor })} />);

    expect(screen.queryByText('CNPJ verificado')).not.toBeInTheDocument();
    expect(container.textContent).not.toMatch(/CNPJ|Receita/);
  });
});

// cidade pela lista do IBGE (decisão D; RF-15 / CA-6, RF-16 / CA-17), revista no /gate, rodada 1: na ONLINE, com ou sem cidade gravada,
// não há as linhas "Local" e "Cidade", e "Online" aparece uma vez só, na linha "Modalidade"; a cidade nula nunca vira texto.
describe('DadosDaOportunidade, oportunidade online (RF-15 / CA-6, RF-16 / CA-17)', () => {
  const valoresForaDaModalidade = () =>
    screen
      .getAllByRole('term')
      .filter((termo) => termo.textContent !== 'Modalidade')
      .map((termo) => termo.nextElementSibling.textContent);

  it.each([
    ['sem cidade', { cidade: null }],
    ['com a cidade "Recife"', { cidade: 'Recife' }],
  ])('RF-15 / CA-6, RF-16 / CA-17: a ONLINE %s não tem as linhas "Local" nem "Cidade" e mostra "Online" uma vez só, na linha "Modalidade", sem "Recife", "PE" nem "null"', (_caso, extra) => {
    const { container } = render(<DadosDaOportunidade oportunidade={oportunidade({ modalidade: 'ONLINE', local: null, ...extra })} />);

    const rotulos = screen.getAllByRole('term').map((termo) => termo.textContent);
    expect(rotulos).not.toContain('Local');
    expect(rotulos).not.toContain('Cidade');
    expect(container.textContent.match(/Online/g)).toHaveLength(1);
    expect(screen.getByText('Modalidade').nextElementSibling).toHaveTextContent('Online');
    expect(valoresForaDaModalidade()).not.toContain('Online');
    expect(container.textContent).not.toMatch(/Recife|\bPE\b|null|undefined/);
  });

  it.each(['PRESENCIAL', 'HIBRIDA'])('RF-15 / CA-6: na %s nada muda: a cidade e a UF continuam junto do local', (modalidade) => {
    render(<DadosDaOportunidade oportunidade={oportunidade({ modalidade })} />);

    expect(screen.getByText('Recife, PE')).toBeInTheDocument();
    expect(screen.getByText('Rua da Aurora, 100 — Boa Vista')).toBeInTheDocument();
    expect(valoresForaDaModalidade()).not.toContain('Online');
  });
});

describe('DadosDaOportunidade, cidade fora da lista no público (RF-15 / CA-19, RF-16 / CA-17)', () => {
  it('RF-15 / CA-19, RF-16 / CA-17: a cidade gravada de dado antigo aparece como está, sem aviso de cidade fora da lista, mesmo que a marca venha junto', () => {
    const { container } = render(<DadosDaOportunidade oportunidade={oportunidade({ cidade: 'Recif', cidadeForaDaLista: true })} />);

    expect(screen.getByText('Recif, PE')).toBeInTheDocument();
    expect(container.textContent).not.toMatch(/fora da lista|IBGE/);
  });
});

// Fase 7 (RF-15 / CA-6 revisto, F7-26; classes.md, DadosDaOportunidade): no cartão e no detalhe, "Prazo para se inscrever" vem antes de
// "Início", para quem lê de cima para baixo não tomar o início pelo prazo
describe('DadosDaOportunidade, ordem do prazo (Fase 7)', () => {
  it.each([
    ['no detalhe', {}],
    ['no cartão', { publicoPorUltimo: true }],
  ])('RF-15 / CA-6: o prazo para se inscrever aparece antes do início (%s)', (_caso, props) => {
    render(<DadosDaOportunidade oportunidade={oportunidade()} {...props} />);

    const prazo = screen.getByText('Prazo para se inscrever');
    const inicio = screen.getByText('Início');
    expect(Boolean(prazo.compareDocumentPosition(inicio) & Node.DOCUMENT_POSITION_FOLLOWING)).toBe(true);
  });
});
