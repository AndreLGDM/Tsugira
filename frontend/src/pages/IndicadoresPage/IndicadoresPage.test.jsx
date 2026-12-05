import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';

const indicadorService = vi.hoisted(() => ({ consultar: vi.fn() }));
vi.mock('../../services/indicadorService', () => ({ default: indicadorService, ...indicadorService }));

import IndicadoresPage from './IndicadoresPage';

const CARREGAR_FALHOU = 'Não foi possível carregar. Verifique sua conexão e tente de novo.';
const SEM_OPORTUNIDADES = 'Ainda não há oportunidades publicadas.';
const LEGENDA_CATEGORIA = 'Oportunidades abertas por categoria';
const LEGENDA_PUBLICO = 'Oportunidades abertas por público prioritário';
const ZEROS_CATEGORIA = 'Sem oportunidades no momento: Emprego e renda, Orientação jurídica e Qualificação profissional.';
const ZEROS_PUBLICO = 'Sem oportunidades no momento: Pessoas migrantes, Pessoas desempregadas, Pessoas de baixa renda e Pessoas moradoras de periferia.';

const erroApi = (status, mensagem) => Object.assign(new Error(mensagem), { status, mensagem });
const contagem = (nome, total) => ({ nome, total });
// RF-26 / CA-1: as oportunidades O1 a O5 de RF-15. A API devolve todas as categorias (por nome) e os sete públicos, com zero
const CA_1 = {
  porCategoria: [
    contagem('Documentação e cidadania', 1),
    contagem('Empreendedorismo', 1),
    contagem('Emprego e renda', 0),
    contagem('Inclusão digital', 1),
    contagem('Orientação jurídica', 0),
    contagem('Qualificação profissional', 0),
  ],
  porPublicoPrioritario: [
    contagem('GERAL', 1),
    contagem('MULHERES', 1),
    contagem('PESSOAS_50_MAIS', 1),
    contagem('MIGRANTES', 0),
    contagem('DESEMPREGADOS', 0),
    contagem('BAIXA_RENDA', 0),
    contagem('MORADORES_DE_PERIFERIA', 0),
  ],
};
const zerado = (indicadores) => ({
  porCategoria: indicadores.porCategoria.map(({ nome }) => contagem(nome, 0)),
  porPublicoPrioritario: indicadores.porPublicoPrioritario.map(({ nome }) => contagem(nome, 0)),
});

const textoDe = (elemento) => elemento.textContent.replace(/\s+/g, ' ').trim();
const linhasDe = (tabela) =>
  within(tabela)
    .getAllByRole('row')
    .slice(1)
    .map((linha) => within(linha).getAllByRole('cell').map(textoDe));
const depois = (a, b) => Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);

function renderizar() {
  return render(
    <MemoryRouter initialEntries={['/indicadores']}>
      <IndicadoresPage />
    </MemoryRouter>,
  );
}

beforeEach(() => vi.resetAllMocks());

describe('IndicadoresPage', () => {
  it('UC-12: ao abrir, chama indicadorService.consultar() uma vez', async () => {
    indicadorService.consultar.mockResolvedValue(CA_1);
    renderizar();

    await screen.findByRole('table', { name: LEGENDA_CATEGORIA });
    expect(indicadorService.consultar).toHaveBeenCalledOnce();
  });

  it('RF-26 / CA-3, RNF-10 / CA-8: enquanto a API não responde, mostra "Carregando..." numa região role="status"', async () => {
    indicadorService.consultar.mockReturnValue(new Promise(() => {}));
    renderizar();

    const carregando = await screen.findByText('Carregando...');
    expect(carregando.closest('[role="status"]')).not.toBeNull();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });

  it.each([
    ['falha de rede', 0],
    ['resposta 500', 500],
  ])('RF-26 / CA-3, RNF-10 / CA-16: com %s, mostra a mensagem e "Tentar de novo", que refaz a chamada e mostra os indicadores', async (_caso, status) => {
    indicadorService.consultar.mockRejectedValueOnce(erroApi(status, 'Falhou.')).mockResolvedValueOnce(CA_1);
    const user = userEvent.setup();
    renderizar();

    expect(await screen.findByText(CARREGAR_FALHOU)).toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Tentar de novo' }));

    expect(await screen.findByRole('table', { name: LEGENDA_CATEGORIA })).toBeInTheDocument();
    expect(indicadorService.consultar).toHaveBeenCalledTimes(2);
    expect(screen.queryByText(CARREGAR_FALHOU)).not.toBeInTheDocument();
  });

  it('RF-26 / CA-1, CA-4: a tabela de categorias tem a legenda, os cabeçalhos "Categoria" e "Oportunidades" e as categorias na ordem do filtro', async () => {
    indicadorService.consultar.mockResolvedValue(CA_1);
    renderizar();

    const tabela = await screen.findByRole('table', { name: LEGENDA_CATEGORIA });
    expect(within(tabela).getAllByRole('columnheader').map(textoDe)).toEqual(['Categoria', 'Oportunidades']);
    // CA-5: só as linhas com contagem maior que 0
    expect(linhasDe(tabela)).toEqual([
      ['Documentação e cidadania', '1'],
      ['Empreendedorismo', '1'],
      ['Inclusão digital', '1'],
    ]);
  });

  it('RF-26 / CA-1, CA-4, RNF-10 / CA-6: a tabela de público mostra os textos do filtro da busca, nunca os códigos', async () => {
    indicadorService.consultar.mockResolvedValue(CA_1);
    const { container } = renderizar();

    const tabela = await screen.findByRole('table', { name: LEGENDA_PUBLICO });
    expect(within(tabela).getAllByRole('columnheader').map(textoDe)).toEqual(['Público prioritário', 'Oportunidades']);
    expect(linhasDe(tabela)).toEqual([
      ['Público geral', '1'],
      ['Mulheres', '1'],
      ['Pessoas com 50 anos ou mais', '1'],
    ]);
    expect(container.textContent).not.toMatch(/PESSOAS_50_MAIS|MORADORES_DE_PERIFERIA|GERAL\b/);
  });

  it('RF-26 / CA-5: logo abaixo de cada tabela, uma única linha reúne as contagens zero', async () => {
    indicadorService.consultar.mockResolvedValue(CA_1);
    renderizar();

    const categorias = await screen.findByRole('table', { name: LEGENDA_CATEGORIA });
    const publico = screen.getByRole('table', { name: LEGENDA_PUBLICO });
    const zerosCategoria = screen.getByText(ZEROS_CATEGORIA);
    const zerosPublico = screen.getByText(ZEROS_PUBLICO);
    expect(categorias).not.toContainElement(zerosCategoria);
    expect(depois(categorias, zerosCategoria)).toBe(true);
    expect(depois(zerosCategoria, publico)).toBe(true);
    expect(depois(publico, zerosPublico)).toBe(true);
    expect(screen.getAllByText(/^Sem oportunidades no momento:/)).toHaveLength(2);
  });

  it('RF-26 / CA-5: sem nenhum zero, a linha "Sem oportunidades no momento" não aparece', async () => {
    indicadorService.consultar.mockResolvedValue({
      porCategoria: CA_1.porCategoria.map(({ nome }) => contagem(nome, 2)),
      porPublicoPrioritario: CA_1.porPublicoPrioritario.map(({ nome }) => contagem(nome, 3)),
    });
    renderizar();

    const tabela = await screen.findByRole('table', { name: LEGENDA_CATEGORIA });
    expect(linhasDe(tabela)).toHaveLength(6);
    expect(linhasDe(screen.getByRole('table', { name: LEGENDA_PUBLICO }))).toHaveLength(7);
    expect(screen.queryByText(/Sem oportunidades no momento/)).not.toBeInTheDocument();
  });

  it('RF-26 / CA-2: com todas as contagens zero, mostra só "Ainda não há oportunidades publicadas.", sem as tabelas nem a linha de zeros', async () => {
    indicadorService.consultar.mockResolvedValue(zerado(CA_1));
    renderizar();

    expect(await screen.findByText(SEM_OPORTUNIDADES)).toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
    expect(screen.queryByText(/Sem oportunidades no momento/)).not.toBeInTheDocument();
  });
});
