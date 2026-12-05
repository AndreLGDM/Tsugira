import { act, cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RouterProvider, createMemoryRouter, useParams } from 'react-router';

const oportunidadeService = vi.hoisted(() => ({
  buscar: vi.fn(),
  sugerirCidades: vi.fn(),
  detalhar: vi.fn(),
  criar: vi.fn(),
  atualizar: vi.fn(),
  remover: vi.fn(),
}));
vi.mock('../../services/oportunidadeService', () => ({ default: oportunidadeService, ...oportunidadeService }));
const categoriaService = vi.hoisted(() => ({ listar: vi.fn(), criar: vi.fn(), atualizar: vi.fn(), remover: vi.fn() }));
vi.mock('../../services/categoriaService', () => ({ default: categoriaService, ...categoriaService }));
// a busca é pública: o visitante sem sessão
const sessao = vi.hoisted(() => ({ usuario: null, carregando: false }));
vi.mock('../../SessaoProvider', () => ({ default: ({ children }) => children, useSessao: () => sessao }));

import BuscaPage from './BuscaPage';

// textos de docs/02-requisitos.md (RF-15, RF-17, RNF-10) e de UC-10, "Na tela"
const VAZIA = 'Nenhuma oportunidade encontrada. Tente mudar os filtros.';
// RF-15 / CA-5 (/gate da fatia 4): a busca sem filtro e sem resultado não manda mudar filtros que a pessoa não aplicou
const SEM_OPORTUNIDADES = 'Ainda não há oportunidades abertas. Volte mais tarde.';
const CARREGAR_FALHOU = 'Não foi possível carregar. Verifique sua conexão e tente de novo.';
const MSG_REDE = 'Não foi possível conectar. Verifique sua internet e tente de novo.';
const CIDADE_CURTA = 'A cidade precisa ter pelo menos 2 letras. Digite mais letras ou apague o campo.';

const erroApi = (status, mensagem) => Object.assign(new Error(mensagem), { status, mensagem });
// RNF-10 / CA-12 (fatia 5): o título da lista é um título (h1 a h6) com tabIndex="-1"
const focoNoTituloDaLista = () => {
  const ativo = document.activeElement;
  return Boolean(ativo && ativo.matches('h1, h2, h3, h4, h5, h6, [role="heading"]') && ativo.getAttribute('tabindex') === '-1');
};
const contem = (texto) => new RegExp(texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
// RF-15 / CA-14 e CA-15: a mesma mensagem na API e na tela
const TEXTO_INVALIDO = 'O texto da busca deve ter de 2 a 80 caracteres.';
// a mensagem de lista vazia que se vê (a região role="status" também a anuncia)
const mensagemDaListaVazia = () => screen.getAllByText(VAZIA).find((elemento) => !elemento.closest('[role="status"]')) ?? screen.getAllByText(VAZIA)[0];

// dados fictícios: as oportunidades O1 a O3 de RF-15, todas de organizações aprovadas
const INCLUSAO = { id: 4, nome: 'Inclusão digital' };
const EMPREENDEDORISMO = { id: 5, nome: 'Empreendedorismo' };
const DOCUMENTACAO = { id: 1, nome: 'Documentação e cidadania' };
const CATEGORIAS = [DOCUMENTACAO, EMPREENDEDORISMO, INCLUSAO];
const oportunidade = (id, extra = {}) => ({
  id,
  titulo: `Oportunidade ${id}`,
  organizacaoNome: 'Coletivo Travessia',
  categoriaNome: 'Inclusão digital',
  publicoPrioritario: 'GERAL',
  modalidade: 'PRESENCIAL',
  cidade: 'Recife',
  uf: 'PE',
  local: 'Rua da Aurora, 100 — Boa Vista',
  inicio: '2027-01-05T14:00:00',
  prazo: '2026-12-31',
  vagas: 30,
  aberta: true,
  ...extra,
});
const O1 = oportunidade(1, { titulo: 'Mutirão de emissão de documentos', categoriaNome: 'Documentação e cidadania', cidade: 'São Paulo', uf: 'SP', prazo: '2026-12-10' });
const O3 = oportunidade(3, { titulo: 'Curso gratuito de informática básica', publicoPrioritario: 'PESSOAS_50_MAIS', prazo: '2026-12-15' });
const O2 = oportunidade(2, {
  titulo: 'Oficina de empreendedorismo para mulheres',
  categoriaNome: 'Empreendedorismo',
  publicoPrioritario: 'MULHERES',
  modalidade: 'ONLINE',
  local: null,
  prazo: '2026-12-20',
  vagas: 1,
});
const pagina = (conteudo, { numero = 0, totalPaginas = conteudo.length ? 1 : 0, totalElementos = conteudo.length } = {}) => ({
  conteudo,
  pagina: numero,
  tamanho: 20,
  totalElementos,
  totalPaginas,
});
// 22 oportunidades em duas páginas de 20 (RNF-10 / CA-12)
const VINTE_E_DUAS = Array.from({ length: 22 }, (_, i) => oportunidade(i + 1));
const paginada = async ({ page = 0 } = {}) => pagina(VINTE_E_DUAS.slice(page * 20, page * 20 + 20), { numero: page, totalPaginas: 2, totalElementos: 22 });

const campoTexto = () => screen.getByRole('textbox', { name: /^O que você procura\?/ });
const cidade = () => screen.getByRole('combobox', { name: /^Cidade/ });
const categoria = () => screen.getByRole('combobox', { name: /^Categoria/ });
const publico = () => screen.getByRole('combobox', { name: /^Público/ });
const buscarBotao = () => screen.getByRole('button', { name: 'Buscar' });
const endereco = () => new URLSearchParams(roteador.state.location.search);
const ultimaBusca = () => oportunidadeService.buscar.mock.calls.at(-1)?.[0] ?? {};
const paginaDaBusca = (parametros) => parametros?.page ?? 0;

function DetalheFalso() {
  const { id } = useParams();
  return <h1>Detalhe da oportunidade {id}</h1>;
}

let roteador;
function renderizar(entrada = '/oportunidades') {
  roteador = createMemoryRouter(
    [
      { path: '/oportunidades', element: <BuscaPage /> },
      { path: '/oportunidades/:id', element: <DetalheFalso /> },
    ],
    { initialEntries: [entrada] },
  );
  return render(<RouterProvider router={roteador} />);
}

async function aberta(conteudo = [O1, O3, O2], entrada) {
  oportunidadeService.buscar.mockResolvedValue(pagina(conteudo));
  renderizar(entrada);
  if (conteudo.length) await screen.findByText(conteudo[0].titulo);
  else await screen.findAllByText(entrada ? VAZIA : SEM_OPORTUNIDADES);
}

function pendente() {
  let resolver;
  let rejeitar;
  const promessa = new Promise((res, rej) => {
    resolver = res;
    rejeitar = rej;
  });
  return { promessa, resolver, rejeitar };
}

beforeEach(() => {
  vi.resetAllMocks();
  categoriaService.listar.mockResolvedValue(CATEGORIAS);
  oportunidadeService.sugerirCidades.mockResolvedValue([]);
});

describe('BuscaPage, estados da lista (RNF-10 / CA-8)', () => {
  it('RNF-10 / CA-8: enquanto a API não responde, mostra "Carregando..." numa região role="status"', async () => {
    oportunidadeService.buscar.mockReturnValue(new Promise(() => {}));
    renderizar();

    const carregando = await screen.findByText('Carregando...');
    expect(carregando.closest('[role="status"]')).not.toBeNull();
  });

  it('RNF-10 / CA-8: com erro de rede, mostra a mensagem e "Tentar de novo", que refaz a busca e mostra a lista', async () => {
    oportunidadeService.buscar.mockRejectedValueOnce(erroApi(0, MSG_REDE)).mockResolvedValueOnce(pagina([O1]));
    const user = userEvent.setup();
    renderizar();

    expect(await screen.findByText(CARREGAR_FALHOU)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Tentar de novo' }));

    expect(await screen.findByText(O1.titulo)).toBeInTheDocument();
    expect(oportunidadeService.buscar).toHaveBeenCalledTimes(2);
    expect(screen.queryByText(CARREGAR_FALHOU)).not.toBeInTheDocument();
  });

  it('RF-15 / CA-5, CA-9, CA-12: sem filtro e sem resultado, a região role="status" anuncia "Ainda não há oportunidades abertas. Volte mais tarde.", sem "Tente mudar os filtros." e sem "Limpar filtros"', async () => {
    await aberta([]);

    const mensagens = screen.getAllByText(SEM_OPORTUNIDADES);
    expect(mensagens.some((elemento) => elemento.closest('[role="status"]'))).toBe(true);
    expect(screen.queryByText(contem('Tente mudar os filtros.'))).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Limpar filtros' })).not.toBeInTheDocument();
  });

  // revisto em 2026-12-05 (UC-10, "Lista vazia com filtro"): antes, os dois botões apareciam; agora o do formulário sai e fica só o de baixo da mensagem
  it('RF-15 / CA-5, CA-9: com a lista vazia e filtro aplicado, há exatamente um "Limpar filtros", depois da mensagem', async () => {
    await aberta([], '/oportunidades?cidade=Manaus');

    expect(screen.getAllByRole('button', { name: 'Limpar filtros' })).toHaveLength(1);
    expect(Boolean(mensagemDaListaVazia().compareDocumentPosition(screen.getByRole('button', { name: 'Limpar filtros' })) & Node.DOCUMENT_POSITION_FOLLOWING)).toBe(true);
  });

  it('RF-15 / CA-12: com a lista vazia, a região role="status" anuncia a mensagem de lista vazia', async () => {
    await aberta([], '/oportunidades?cidade=Manaus');

    expect(screen.getAllByText(VAZIA).some((elemento) => elemento.closest('[role="status"]'))).toBe(true);
  });
});

describe('BuscaPage, cartões (RF-15 / CA-6, RF-17)', () => {
  it('RF-15 / CA-6, RNF-10 / CA-5, CA-6: o cartão mostra título, organização, categoria, público, modalidade, cidade e UF, local, início, prazo e vagas', async () => {
    await aberta([O3]);

    expect(screen.getByText(O3.titulo)).toBeInTheDocument();
    expect(screen.getByText(contem('Coletivo Travessia'))).toBeInTheDocument();
    expect(screen.getAllByText(contem('Inclusão digital')).some((elemento) => elemento.tagName !== 'OPTION')).toBe(true);
    // o seletor "Público prioritário" também tem esse texto numa <option>: confere dentro do cartão
    const cartao = screen.getByText(O3.titulo).closest('li, article');
    expect(within(cartao).getByText(contem('Pessoas com 50 anos ou mais'))).toBeInTheDocument();
    expect(screen.queryByText(contem('PESSOAS_50_MAIS'))).not.toBeInTheDocument();
    expect(screen.getByText(contem('Presencial'))).toBeInTheDocument();
    expect(screen.getAllByText(contem('Recife')).length).toBeGreaterThan(0);
    expect(screen.getAllByText(contem('PE')).length).toBeGreaterThan(0);
    expect(screen.getByText(contem('Rua da Aurora, 100 — Boa Vista'))).toBeInTheDocument();
    expect(screen.getByText(contem('05/01/2027 às 14:00'))).toBeInTheDocument();
    expect(screen.getByText(contem('15/12/2026'))).toBeInTheDocument();
    expect(screen.getByText(contem('30 vagas no total'))).toBeInTheDocument();
    expect(document.body.textContent).not.toMatch(/\d{4}-\d{2}-\d{2}/);
  });

  it('RF-11 / CA-7, RF-15 / CA-6: na oportunidade ONLINE, o cartão mostra "Online" no lugar do endereço, e 1 vaga aparece como "1 vaga no total"', async () => {
    await aberta([O2]);

    expect(screen.getAllByText(contem('Online')).length).toBeGreaterThan(0);
    expect(screen.queryByText(contem('Rua da Aurora'))).not.toBeInTheDocument();
    expect(screen.getByText(contem('1 vaga no total'))).toBeInTheDocument();
  });

  it('RF-17 / CA-1, CA-3: só a oportunidade para mulheres tem o selo "Para mulheres", em texto', async () => {
    await aberta([O1, O2]);

    expect(screen.getAllByText('Para mulheres')).toHaveLength(1);
  });

  it('RF-16: o título do cartão leva ao detalhe da oportunidade', async () => {
    const user = userEvent.setup();
    await aberta([O3]);

    const link = screen.getByRole('link', { name: contem(O3.titulo) });
    expect(link).toHaveAttribute('href', '/oportunidades/3');
    await user.click(link);

    expect(await screen.findByRole('heading', { name: 'Detalhe da oportunidade 3' })).toBeInTheDocument();
  });

  it('RS-20: título, organização e local com marcação HTML aparecem como texto', async () => {
    const titulo = '<img src=x onerror=alert(1)>Curso';
    await aberta([oportunidade(9, { titulo, organizacaoNome: '<b>Coletivo</b>', local: '<i>Rua</i> 1' })]);

    expect(screen.getByText(titulo)).toBeInTheDocument();
    expect(screen.getByText(contem('<b>Coletivo</b>'))).toBeInTheDocument();
    expect(screen.getByText(contem('<i>Rua</i> 1'))).toBeInTheDocument();
    expect(document.body.querySelector('img[src="x"], b, i')).toBeNull();
  });

  it('RNF-10 / CA-6: o seletor de público mostra os textos de tela, nunca os códigos', async () => {
    await aberta([O1]);

    const opcoes = within(publico()).getAllByRole('option').map((opcao) => opcao.textContent);
    expect(opcoes).toEqual(
      expect.arrayContaining([
        'Público geral',
        'Mulheres',
        'Pessoas com 50 anos ou mais',
        'Pessoas migrantes',
        'Pessoas desempregadas',
        'Pessoas de baixa renda',
        'Pessoas moradoras de periferia',
      ]),
    );
    expect(opcoes.join(' ')).not.toMatch(/PESSOAS_50_MAIS|MULHERES/);
  });

  it('RF-15 / CA-6: o seletor de categoria mostra as categorias de categoriaService.listar()', async () => {
    await aberta([O1]);

    await waitFor(() => expect(within(categoria()).getAllByRole('option').map((opcao) => opcao.textContent)).toEqual(expect.arrayContaining(CATEGORIAS.map((c) => c.nome))));
    expect(categoriaService.listar).toHaveBeenCalledOnce();
  });
});

describe('BuscaPage, anúncio do total (RF-15 / CA-12)', () => {
  it.each([
    ['2 oportunidades encontradas.', [O1, O3]],
    ['1 oportunidade encontrada.', [O1]],
  ])('RF-15 / CA-12: logo acima da lista, numa região role="status", anuncia "%s"', async (texto, conteudo) => {
    await aberta(conteudo);

    const anuncio = await screen.findByText(texto);
    expect(anuncio.closest('[role="status"]')).not.toBeNull();
    expect(Boolean(anuncio.compareDocumentPosition(screen.getByText(conteudo[0].titulo)) & Node.DOCUMENT_POSITION_FOLLOWING)).toBe(true);
  });

  it('RF-15 / CA-12: com 22 em duas páginas, anuncia o total da busca, não o da página', async () => {
    oportunidadeService.buscar.mockImplementation(paginada);
    renderizar();

    expect(await screen.findByText('22 oportunidades encontradas.')).toBeInTheDocument();
  });
});

describe('BuscaPage, aplicar a cidade (RF-15 / CA-11)', () => {
  it('RF-15 / CA-11: digitar "Recife" letra a letra não busca, não muda o endereço nem cria entrada no histórico', async () => {
    const user = userEvent.setup();
    await aberta();
    expect(oportunidadeService.buscar).toHaveBeenCalledOnce();

    await user.type(cidade(), 'Recife');
    await new Promise((r) => setTimeout(r, 50));

    expect(oportunidadeService.buscar).toHaveBeenCalledOnce();
    expect(roteador.state.location.search).toBe('');
    expect(roteador.state.historyAction).toBe('POP');
  });

  it('RF-15 / CA-2, CA-10, CA-11: "Buscar" aplica a cidade: vai para o endereço e a busca é feita com ela, na página 1', async () => {
    const user = userEvent.setup();
    await aberta();

    await user.type(cidade(), 'Recife');
    await user.click(buscarBotao());

    await waitFor(() => expect(ultimaBusca().cidade).toBe('Recife'));
    expect(paginaDaBusca(ultimaBusca())).toBe(0);
    expect(endereco().get('cidade')).toBe('Recife');
    expect(endereco().get('pagina')).toBeNull();
  });

  it('RF-15 / CA-11: Enter no campo de cidade aplica a cidade', async () => {
    const user = userEvent.setup();
    await aberta();

    await user.type(cidade(), 'Recife{Enter}');

    await waitFor(() => expect(ultimaBusca().cidade).toBe('Recife'));
    expect(endereco().get('cidade')).toBe('Recife');
  });

  it('RF-15 / CA-11: ao aplicar, os espaços das pontas saem: " Recife " busca "Recife"', async () => {
    const user = userEvent.setup();
    await aberta();

    await user.type(cidade(), ' Recife ');
    await user.click(buscarBotao());

    await waitFor(() => expect(ultimaBusca().cidade).toBe('Recife'));
    expect(endereco().get('cidade')).toBe('Recife');
  });

  it.each(['R', ' R '])('RF-15 / CA-11: "%s" ao aplicar mostra a mensagem junto ao campo, sem chamar a API nem mudar o endereço; voltar a digitar a tira', async (texto) => {
    const user = userEvent.setup();
    await aberta();

    await user.type(cidade(), texto);
    await user.click(buscarBotao());

    await waitFor(() => expect(cidade()).toHaveAccessibleDescription(contem(CIDADE_CURTA)));
    expect(oportunidadeService.buscar).toHaveBeenCalledOnce();
    expect(roteador.state.location.search).toBe('');

    await user.type(cidade(), 'e');

    await waitFor(() => expect(screen.queryByText(CIDADE_CURTA)).not.toBeInTheDocument());
  });

  it('RF-15 / CA-11: escolher uma categoria aplica junto o texto atual do campo de cidade', async () => {
    const user = userEvent.setup();
    await aberta();
    await waitFor(() => expect(within(categoria()).getAllByRole('option').length).toBeGreaterThan(1));

    await user.type(cidade(), 'Recife');
    await user.selectOptions(categoria(), 'Empreendedorismo');

    await waitFor(() => expect(String(ultimaBusca().categoriaId)).toBe('5'));
    expect(ultimaBusca().cidade).toBe('Recife');
    expect(endereco().get('cidade')).toBe('Recife');
    expect(endereco().get('categoriaId')).toBe('5');
  });

  it('RF-15 / CA-11: com "R" no campo, escolher um público mostra a mensagem, não busca, mantém o público marcado e leva o foco ao campo de cidade', async () => {
    const user = userEvent.setup();
    await aberta();

    await user.type(cidade(), 'R');
    await user.selectOptions(publico(), 'Mulheres');

    await waitFor(() => expect(cidade()).toHaveAccessibleDescription(contem(CIDADE_CURTA)));
    expect(oportunidadeService.buscar).toHaveBeenCalledOnce();
    expect(roteador.state.location.search).toBe('');
    expect(publico()).toHaveDisplayValue('Mulheres');
    await waitFor(() => expect(cidade()).toHaveFocus());

    await user.type(cidade(), 'ecife');
    await user.click(buscarBotao());

    await waitFor(() => expect(ultimaBusca()).toEqual(expect.objectContaining({ cidade: 'Recife', publicoPrioritario: 'MULHERES' })));
  });

  it('RF-15 / CA-11: com a cidade aplicada, apagar o campo e escolher "Buscar" tira a cidade do endereço e busca sem ela', async () => {
    const user = userEvent.setup();
    await aberta([O3], '/oportunidades?cidade=Recife');
    expect(cidade()).toHaveValue('Recife');

    await user.clear(cidade());
    await user.click(buscarBotao());

    await waitFor(() => expect(oportunidadeService.buscar).toHaveBeenCalledTimes(2));
    expect(ultimaBusca().cidade).toBeFalsy();
    expect(endereco().get('cidade')).toBeNull();
  });

  it('RF-15 / CA-11: com vários pedidos em andamento, a lista mostra só a resposta do último, mesmo que a do primeiro chegue depois', async () => {
    const deInclusao = pendente();
    const deEmpreendedorismo = pendente();
    oportunidadeService.buscar.mockImplementation(async (parametros = {}) => {
      if (String(parametros.categoriaId) === '4') return deInclusao.promessa;
      if (String(parametros.categoriaId) === '5') return deEmpreendedorismo.promessa;
      return pagina([O1]);
    });
    const user = userEvent.setup();
    renderizar();
    await screen.findByText(O1.titulo);
    await waitFor(() => expect(within(categoria()).getAllByRole('option').length).toBeGreaterThan(1));

    await user.selectOptions(categoria(), 'Inclusão digital');
    await user.selectOptions(categoria(), 'Empreendedorismo');
    await act(async () => deEmpreendedorismo.resolver(pagina([O2])));
    await act(async () => deInclusao.resolver(pagina([O3])));

    expect(await screen.findByText(O2.titulo)).toBeInTheDocument();
    expect(screen.queryByText(O3.titulo)).not.toBeInTheDocument();
  });
});

describe('BuscaPage, sugestões de cidade (RF-15 / CA-8)', () => {
  it('RNF-10 / CA-9, RF-15 / CA-8: o campo de cidade tem autocomplete="off"', async () => {
    await aberta();

    expect(cidade()).toHaveAttribute('autocomplete', 'off');
  });

  it('RF-15 / CA-8: com um só caractere, não pede sugestões nem mostra lista', async () => {
    const user = userEvent.setup();
    await aberta();

    await user.type(cidade(), 'r');
    await new Promise((r) => setTimeout(r, 400));

    expect(oportunidadeService.sugerirCidades).not.toHaveBeenCalled();
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('RF-15 / CA-8: a lista de sugestões segue o padrão de caixa de combinação', async () => {
    oportunidadeService.sugerirCidades.mockResolvedValue(['Recife', 'Recreio']);
    const user = userEvent.setup();
    await aberta();
    expect(cidade()).toHaveAttribute('aria-expanded', 'false');

    await user.type(cidade(), 'rec');

    const lista = await screen.findByRole('listbox');
    await waitFor(() => expect(oportunidadeService.sugerirCidades).toHaveBeenLastCalledWith('rec'));
    expect(within(lista).getAllByRole('option').map((opcao) => opcao.textContent)).toEqual(['Recife', 'Recreio']);
    expect(cidade()).toHaveAttribute('aria-expanded', 'true');
    expect(cidade()).toHaveAttribute('aria-controls', lista.id);
    const anuncio = await screen.findByText('2 sugestões.');
    expect(anuncio.closest('[role="status"]')).not.toBeNull();

    await user.keyboard('{ArrowDown}');

    const destacada = within(lista).getAllByRole('option')[0];
    expect(cidade()).toHaveAttribute('aria-activedescendant', destacada.id);
    expect(cidade()).toHaveFocus();
  });

  it('RF-15 / CA-8: "1 sugestão." quando há uma só', async () => {
    oportunidadeService.sugerirCidades.mockResolvedValue(['São Paulo']);
    const user = userEvent.setup();
    await aberta();

    await user.type(cidade(), 'sao');

    expect(await screen.findByText('1 sugestão.')).toBeInTheDocument();
    expect(within(screen.getByRole('listbox')).getByRole('option', { name: 'São Paulo' })).toBeInTheDocument();
  });

  it('RF-15 / CA-8, CA-11: com a sugestão destacada pelas setas, Enter a escolhe, preenche o campo e faz a busca', async () => {
    oportunidadeService.sugerirCidades.mockResolvedValue(['Recife']);
    const user = userEvent.setup();
    await aberta();

    await user.type(cidade(), 'rec');
    await screen.findByRole('listbox');
    await user.keyboard('{ArrowDown}{Enter}');

    expect(cidade()).toHaveValue('Recife');
    await waitFor(() => expect(ultimaBusca().cidade).toBe('Recife'));
    expect(endereco().get('cidade')).toBe('Recife');
    await waitFor(() => expect(cidade()).toHaveAttribute('aria-expanded', 'false'));
  });

  it('RF-15 / CA-8: clicar numa sugestão a escolhe e faz a busca', async () => {
    oportunidadeService.sugerirCidades.mockResolvedValue(['Recife']);
    const user = userEvent.setup();
    await aberta();

    await user.type(cidade(), 'rec');
    await user.click(await screen.findByRole('option', { name: 'Recife' }));

    expect(cidade()).toHaveValue('Recife');
    await waitFor(() => expect(ultimaBusca().cidade).toBe('Recife'));
  });

  it('RF-15 / CA-8: Esc fecha a lista sem apagar o que foi digitado', async () => {
    oportunidadeService.sugerirCidades.mockResolvedValue(['Recife']);
    const user = userEvent.setup();
    await aberta();

    await user.type(cidade(), 'rec');
    await screen.findByRole('listbox');
    await user.keyboard('{Escape}');

    await waitFor(() => expect(screen.queryByRole('listbox')).not.toBeInTheDocument());
    expect(cidade()).toHaveAttribute('aria-expanded', 'false');
    expect(cidade()).toHaveValue('rec');
    expect(oportunidadeService.buscar).toHaveBeenCalledOnce();
  });

  it('RS-20: a sugestão com marcação HTML aparece como texto', async () => {
    oportunidadeService.sugerirCidades.mockResolvedValue(['<b>Recife</b>']);
    const user = userEvent.setup();
    await aberta();

    await user.type(cidade(), 're');

    expect(await screen.findByRole('option', { name: '<b>Recife</b>' })).toBeInTheDocument();
    expect(screen.getByRole('listbox').querySelector('b')).toBeNull();
  });
});

describe('BuscaPage, filtros e página no endereço (RF-15 / CA-9, CA-10, CA-13; RNF-10 / CA-12)', () => {
  it('RF-15 / CA-10: o endereço com filtros e página preenche o formulário e busca com eles, com page = pagina - 1', async () => {
    await aberta([O2], '/oportunidades?cidade=Recife&categoriaId=5&publicoPrioritario=MULHERES&pagina=2');

    expect(cidade()).toHaveValue('Recife');
    await waitFor(() => expect(categoria()).toHaveDisplayValue('Empreendedorismo'));
    expect(publico()).toHaveDisplayValue('Mulheres');
    const parametros = oportunidadeService.buscar.mock.calls[0][0];
    expect(parametros).toEqual(expect.objectContaining({ cidade: 'Recife', publicoPrioritario: 'MULHERES', page: 1 }));
    expect(String(parametros.categoriaId)).toBe('5');
    expect(parametros).not.toHaveProperty('size');
  });

  it('RF-17 / CA-2: o endereço com publicoPrioritario=MULHERES aplica o filtro de público', async () => {
    await aberta([O2], '/oportunidades?publicoPrioritario=MULHERES');

    expect(publico()).toHaveDisplayValue('Mulheres');
    expect(oportunidadeService.buscar.mock.calls[0][0]).toEqual(expect.objectContaining({ publicoPrioritario: 'MULHERES' }));
  });

  it('RF-15 / CA-13: cidade de 1 letra, público fora da lista, categoria que não é número e página inválida no endereço são ignorados, sem mensagem de erro', async () => {
    await aberta([O1, O3, O2], '/oportunidades?cidade=R&publicoPrioritario=XYZ&categoriaId=abc&pagina=abc');

    const parametros = oportunidadeService.buscar.mock.calls[0][0] ?? {};
    expect(parametros.cidade).toBeFalsy();
    expect(parametros.publicoPrioritario).toBeFalsy();
    expect(parametros.categoriaId).toBeFalsy();
    expect(paginaDaBusca(parametros)).toBe(0);
    expect(oportunidadeService.buscar).toHaveBeenCalledOnce();
    expect(cidade()).toHaveValue('');
    expect(publico()).toHaveValue('');
    expect(screen.queryByText(CIDADE_CURTA)).not.toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('RF-15 / CA-13: cidade de 81 caracteres é ignorada, e o filtro válido do mesmo endereço é aplicado', async () => {
    await aberta([O2], `/oportunidades?cidade=${'a'.repeat(81)}&publicoPrioritario=MULHERES`);

    const parametros = oportunidadeService.buscar.mock.calls[0][0];
    expect(parametros.cidade).toBeFalsy();
    expect(parametros.publicoPrioritario).toBe('MULHERES');
    expect(cidade()).toHaveValue('');
  });

  it('RNF-10 / CA-12: com 22 resultados, mostra 20, "Página 1 de 2", "Anterior" desabilitado; "Próxima" leva à página 2 e põe pagina=2 no endereço', async () => {
    oportunidadeService.buscar.mockImplementation(paginada);
    const user = userEvent.setup();
    renderizar();

    expect(await screen.findByText('Página 1 de 2')).toBeInTheDocument();
    expect(screen.getByText('Oportunidade 20')).toBeInTheDocument();
    expect(screen.queryByText('Oportunidade 21')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Anterior' })).toBeDisabled();

    await user.click(screen.getByRole('button', { name: 'Próxima' }));

    expect(await screen.findByText('Oportunidade 21')).toBeInTheDocument();
    expect(endereco().get('pagina')).toBe('2');
    expect(paginaDaBusca(ultimaBusca())).toBe(1);
    expect(screen.getByRole('button', { name: 'Próxima' })).toBeDisabled();
  });

  // RNF-10 / CA-12 revisto em 2026-12-04 (1º item da fatia 5): o foco vai para o título da lista, que anuncia "Página N de M"
  it('RNF-10 / CA-12: o título da lista anuncia "Página 2 de 2" e recebe o foco depois de trocar de página', async () => {
    oportunidadeService.buscar.mockImplementation(paginada);
    const user = userEvent.setup();
    renderizar();
    const navegacao = await screen.findByRole('navigation', { name: 'Paginação' });

    await user.click(within(navegacao).getByRole('button', { name: 'Próxima' }));

    expect(await screen.findByText('Oportunidade 21')).toBeInTheDocument();
    await waitFor(() => expect(focoNoTituloDaLista()).toBe(true));
    expect(document.activeElement.textContent.replace(/\s+/g, ' ')).toContain('Página 2 de 2');
    expect(screen.getByRole('navigation', { name: 'Paginação' })).not.toContainElement(document.activeElement);
    expect(Boolean(document.activeElement.compareDocumentPosition(screen.getByText('Oportunidade 21')) & Node.DOCUMENT_POSITION_FOLLOWING)).toBe(true);
  });

  it('RF-15 / CA-10, RNF-10 / CA-12: na página 2, aplicar a cidade volta à página 1, tirando pagina do endereço', async () => {
    oportunidadeService.buscar.mockImplementation(paginada);
    const user = userEvent.setup();
    renderizar('/oportunidades?pagina=2');
    expect(await screen.findByText('Página 2 de 2')).toBeInTheDocument();

    await user.type(cidade(), 'Recife');
    await user.click(buscarBotao());

    await waitFor(() => expect(ultimaBusca().cidade).toBe('Recife'));
    expect(paginaDaBusca(ultimaBusca())).toBe(0);
    expect(endereco().get('pagina')).toBeNull();
    expect(await screen.findByText('Página 1 de 2')).toBeInTheDocument();
  });

  it('RF-15 / CA-10, RNF-10 / CA-12: trocar de página mantém os filtros', async () => {
    oportunidadeService.buscar.mockImplementation(paginada);
    const user = userEvent.setup();
    renderizar('/oportunidades?cidade=Recife&publicoPrioritario=MULHERES');
    await screen.findByText('Página 1 de 2');

    await user.click(screen.getByRole('button', { name: 'Próxima' }));

    await waitFor(() => expect(paginaDaBusca(ultimaBusca())).toBe(1));
    expect(ultimaBusca()).toEqual(expect.objectContaining({ cidade: 'Recife', publicoPrioritario: 'MULHERES' }));
    expect(endereco().get('cidade')).toBe('Recife');
    expect(endereco().get('publicoPrioritario')).toBe('MULHERES');
  });

  it('RNF-10 / CA-12: o endereço com pagina=9 e 2 páginas mostra a última, trocando a entrada do histórico, com exatamente 2 chamadas à API', async () => {
    oportunidadeService.buscar.mockImplementation(paginada);
    renderizar('/oportunidades?pagina=9');

    expect(await screen.findByText('Oportunidade 21')).toBeInTheDocument();
    expect(screen.getByText('Página 2 de 2')).toBeInTheDocument();
    expect(endereco().get('pagina')).toBe('2');
    expect(roteador.state.historyAction).toBe('REPLACE');
    expect(oportunidadeService.buscar.mock.calls.map(([parametros]) => paginaDaBusca(parametros))).toEqual([8, 1]);
  });

  it('RNF-10 / CA-12: pagina=9 sem nenhum resultado mostra a lista vazia, sem segunda chamada', async () => {
    oportunidadeService.buscar.mockResolvedValue(pagina([], { numero: 8, totalPaginas: 0, totalElementos: 0 }));
    renderizar('/oportunidades?pagina=9');

    expect((await screen.findAllByText(SEM_OPORTUNIDADES)).length).toBeGreaterThan(0);
    await new Promise((r) => setTimeout(r, 50));
    expect(oportunidadeService.buscar).toHaveBeenCalledOnce();
  });

  it('RNF-10 / CA-12: com 20 resultados ou menos, a paginação não aparece', async () => {
    await aberta(Array.from({ length: 20 }, (_, i) => oportunidade(i + 1)));

    expect(screen.queryByText(/^Página \d+ de \d+$/)).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Próxima' })).not.toBeInTheDocument();
  });

  it('RF-15 / CA-9, CA-10: "Limpar filtros" esvazia cidade, categoria e público, tira filtros e página do endereço e busca sem parâmetros', async () => {
    oportunidadeService.buscar.mockResolvedValue(pagina([O2]));
    const user = userEvent.setup();
    renderizar('/oportunidades?cidade=Recife&categoriaId=5&publicoPrioritario=MULHERES&pagina=2');
    await screen.findByText(O2.titulo);
    await waitFor(() => expect(categoria()).toHaveDisplayValue('Empreendedorismo'));

    await user.click(screen.getAllByRole('button', { name: 'Limpar filtros' })[0]);

    await waitFor(() => expect(oportunidadeService.buscar).toHaveBeenCalledTimes(2));
    const parametros = ultimaBusca();
    expect(parametros.cidade).toBeFalsy();
    expect(parametros.categoriaId).toBeFalsy();
    expect(parametros.publicoPrioritario).toBeFalsy();
    expect(paginaDaBusca(parametros)).toBe(0);
    expect(roteador.state.location.search).toBe('');
    expect(cidade()).toHaveValue('');
    expect(categoria()).toHaveValue('');
    expect(publico()).toHaveValue('');
    await waitFor(() => expect(screen.queryByRole('button', { name: 'Limpar filtros' })).not.toBeInTheDocument());
  });

  it('RF-15 / CA-10: voltar do detalhe pelo navegador mostra a mesma busca, com a cidade no campo e a mesma página', async () => {
    oportunidadeService.buscar.mockImplementation(paginada);
    const user = userEvent.setup();
    renderizar('/oportunidades?cidade=Recife&pagina=2');
    await screen.findByText('Oportunidade 21');

    await user.click(screen.getByRole('link', { name: contem('Oportunidade 21') }));
    await screen.findByRole('heading', { name: 'Detalhe da oportunidade 21' });
    await act(async () => roteador.navigate(-1));

    expect(await screen.findByText('Página 2 de 2')).toBeInTheDocument();
    expect(cidade()).toHaveValue('Recife');
    expect(screen.getByText('Oportunidade 22')).toBeInTheDocument();
  });
});

// /gate da fatia 4, rodada 1 (B2 a B4): a lista não pisca durante a carga, a rolagem espera a resposta e o foco nunca cai no body
describe('BuscaPage, carga, rolagem e foco (RF-15 / CA-9, CA-10; RNF-10 / CA-4, CA-8, CA-12)', () => {
  let rolagens; // cada chamada a scrollIntoView: o elemento e o que estava na tela naquele momento
  const original = Element.prototype.scrollIntoView;
  beforeEach(() => {
    rolagens = [];
    Element.prototype.scrollIntoView = vi.fn(function rolar() {
      rolagens.push({ alvo: this, texto: this.textContent, comNovaLista: Boolean(screen.queryByText('Oportunidade 21')) });
    });
  });
  afterEach(() => {
    Element.prototype.scrollIntoView = original;
    vi.unstubAllGlobals();
  });

  // a página 1 responde na hora; a 2 espera o teste
  function comSegundaPaginaPendente() {
    const segunda = pendente();
    oportunidadeService.buscar.mockImplementation(({ page = 0 } = {}) => (page === 1 ? segunda.promessa : paginada({ page })));
    return segunda;
  }

  it('RNF-10 / CA-12: enquanto a página 2 carrega, a lista da página 1 continua na tela; com a resposta, dá lugar à nova', async () => {
    const segunda = comSegundaPaginaPendente();
    const user = userEvent.setup();
    renderizar();
    await screen.findByText('Oportunidade 1');

    await user.click(screen.getByRole('button', { name: 'Próxima' }));
    await waitFor(() => expect(oportunidadeService.buscar).toHaveBeenCalledTimes(2));

    expect(screen.getByText('Oportunidade 1')).toBeInTheDocument();
    expect(screen.getByText('Oportunidade 20')).toBeInTheDocument();
    await act(async () => segunda.resolver(await paginada({ page: 1 })));
    expect(await screen.findByText('Oportunidade 21')).toBeInTheDocument();
    expect(screen.queryByText('Oportunidade 1')).not.toBeInTheDocument();
  });

  it('RF-15 / CA-10, CA-11: enquanto uma nova busca carrega, a lista anterior continua na tela', async () => {
    const nova = pendente();
    oportunidadeService.buscar.mockResolvedValueOnce(pagina([O1, O3])).mockReturnValueOnce(nova.promessa);
    const user = userEvent.setup();
    renderizar();
    await screen.findByText(O1.titulo);

    await user.type(cidade(), 'Recife');
    await user.click(buscarBotao());
    await waitFor(() => expect(oportunidadeService.buscar).toHaveBeenCalledTimes(2));

    expect(screen.getByText(O1.titulo)).toBeInTheDocument();
    expect(screen.getByText(O3.titulo)).toBeInTheDocument();
    await act(async () => nova.resolver(pagina([O3])));
    await waitFor(() => expect(screen.queryByText(O1.titulo)).not.toBeInTheDocument());
  });

  // RNF-10 / CA-12 revisto em 2026-12-04: a rolagem vai ao título da lista, levada pela paginação (por scrollIntoView ou pelo próprio foco)
  it('RNF-10 / CA-12: depois de "Próxima", a tela só rola quando a nova página chega, e o foco termina no título da lista, com "Página 2 de 2"', async () => {
    const segunda = comSegundaPaginaPendente();
    const user = userEvent.setup();
    renderizar();
    await screen.findByText('Oportunidade 1');

    await user.click(screen.getByRole('button', { name: 'Próxima' }));
    await waitFor(() => expect(oportunidadeService.buscar).toHaveBeenCalledTimes(2));
    expect(rolagens).toHaveLength(0);

    await act(async () => segunda.resolver(await paginada({ page: 1 })));
    await screen.findByText('Oportunidade 21');

    await waitFor(() => expect(focoNoTituloDaLista()).toBe(true));
    expect(document.activeElement.textContent.replace(/\s+/g, ' ')).toContain('Página 2 de 2');
    expect(rolagens.every(({ comNovaLista }) => comNovaLista)).toBe(true);
  });

  it('RF-15 / CA-11: abaixo de 768 px, "Buscar" só rola até a linha do total quando a resposta chega', async () => {
    vi.stubGlobal(
      'matchMedia',
      vi.fn((consulta) => ({ matches: consulta.includes('max-width: 767px'), media: consulta, addEventListener: vi.fn(), removeEventListener: vi.fn(), addListener: vi.fn(), removeListener: vi.fn() })),
    );
    const nova = pendente();
    oportunidadeService.buscar.mockResolvedValueOnce(pagina([O1, O3])).mockReturnValueOnce(nova.promessa);
    const user = userEvent.setup();
    renderizar();
    await screen.findByText(O1.titulo);

    await user.type(cidade(), 'Recife');
    await user.click(buscarBotao());
    await waitFor(() => expect(oportunidadeService.buscar).toHaveBeenCalledTimes(2));
    expect(rolagens).toHaveLength(0);

    await act(async () => nova.resolver(pagina([O3])));

    await waitFor(() => expect(rolagens.some(({ alvo, texto }) => alvo.getAttribute('role') === 'status' && texto === '1 oportunidade encontrada.')).toBe(true));
  });

  // revisto em 2026-12-05 (decisão de apresentação do usuário): o foco vai ao primeiro campo do formulário, "O que você procura?" (antes, à cidade);
  // o total da nova busca já é anunciado pela região role="status" (RF-15 / CA-12). Com a lista vazia, só existe o botão de baixo da mensagem.
  it.each([
    ['ao lado de "Buscar"', [O2], O2.titulo],
    ['abaixo da lista vazia', [], VAZIA],
  ])('RF-15 / CA-9, RNF-10 / CA-4: "Limpar filtros" %s leva o foco ao campo "O que você procura?", nunca ao body', async (_lugar, primeira, esperado) => {
    oportunidadeService.buscar.mockResolvedValueOnce(pagina(primeira)).mockResolvedValue(pagina([O1]));
    const user = userEvent.setup();
    renderizar('/oportunidades?cidade=Manaus');
    await screen.findAllByText(esperado);

    await user.click(screen.getByRole('button', { name: 'Limpar filtros' }));

    await screen.findByText(O1.titulo);
    await waitFor(() => expect(campoTexto()).toHaveFocus());
    expect(document.activeElement).not.toBe(document.body);
  });

  it('RNF-10 / CA-4, CA-8: "Tentar de novo" com sucesso leva o foco ao botão "Buscar", não ao body', async () => {
    oportunidadeService.buscar.mockRejectedValueOnce(erroApi(0, MSG_REDE)).mockResolvedValueOnce(pagina([O1]));
    const user = userEvent.setup();
    renderizar();
    await screen.findByText(CARREGAR_FALHOU);

    await user.click(screen.getByRole('button', { name: 'Tentar de novo' }));

    await screen.findByText(O1.titulo);
    await waitFor(() => expect(buscarBotao()).toHaveFocus());
  });
});

// /gate da fatia 4, rodada 2 (B2): no App, o <ScrollRestoration> leva a página ao topo a cada navegação sem `preventScrollReset`; a busca
// muda só o endereço da mesma tela, e a pessoa perdia o lugar. Confere-se no estado do roteador de dados, que guarda a opção da última navegação.
describe('BuscaPage, a página não volta ao topo ao buscar, filtrar ou trocar de página (RNF-10 / CA-12; RF-15 / CA-10)', () => {
  const semVoltarAoTopo = () => expect(roteador.state.preventScrollReset).toBe(true);

  it('RNF-10 / CA-12, RF-15 / CA-10: "Buscar" com a cidade muda o endereço com preventScrollReset', async () => {
    const user = userEvent.setup();
    await aberta();

    await user.type(cidade(), 'Recife');
    await user.click(buscarBotao());

    await waitFor(() => expect(endereco().get('cidade')).toBe('Recife'));
    semVoltarAoTopo();
  });

  it.each([
    ['categoria', () => categoria(), 'Empreendedorismo', 'categoriaId', '5'],
    ['público', () => publico(), 'Mulheres', 'publicoPrioritario', 'MULHERES'],
  ])('RNF-10 / CA-12, RF-15 / CA-10: trocar o filtro de %s muda o endereço com preventScrollReset', async (_nome, campo, opcao, chave, valor) => {
    const user = userEvent.setup();
    await aberta();
    await screen.findByRole('option', { name: 'Empreendedorismo' });

    await user.selectOptions(campo(), opcao);

    await waitFor(() => expect(endereco().get(chave)).toBe(valor));
    semVoltarAoTopo();
  });

  it('RNF-10 / CA-12, RF-15 / CA-10: "Limpar filtros" muda o endereço com preventScrollReset', async () => {
    const user = userEvent.setup();
    await aberta([O2], '/oportunidades?publicoPrioritario=MULHERES');

    await user.click(screen.getAllByRole('button', { name: 'Limpar filtros' })[0]);

    await waitFor(() => expect(endereco().get('publicoPrioritario')).toBeNull());
    semVoltarAoTopo();
  });

  it('RNF-10 / CA-12: "Próxima" leva à página 2 com preventScrollReset', async () => {
    oportunidadeService.buscar.mockImplementation(paginada);
    const user = userEvent.setup();
    renderizar();
    await screen.findByText('Página 1 de 2');

    await user.click(screen.getByRole('button', { name: /Próxima/ }));

    await waitFor(() => expect(endereco().get('pagina')).toBe('2'));
    semVoltarAoTopo();
  });

  it('RNF-10 / CA-12: pagina=9 com 2 páginas vai à última com preventScrollReset', async () => {
    oportunidadeService.buscar.mockImplementation(paginada);
    renderizar('/oportunidades?pagina=9');

    await waitFor(() => expect(endereco().get('pagina')).toBe('2'));
    semVoltarAoTopo();
  });
});

describe('BuscaPage, lote de correções do /gate da fatia 5', () => {
  it('NBR 17225, RNF-02: o título de cada cartão é um h3 sob o h2 "Resultados" do título da lista', async () => {
    await aberta([O1, O3]);

    const h2 = screen.getByRole('heading', { level: 2, name: 'Resultados' });
    const h3 = screen.getByRole('heading', { level: 3, name: O1.titulo });
    expect(Boolean(h2.compareDocumentPosition(h3) & Node.DOCUMENT_POSITION_FOLLOWING)).toBe(true);
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(2);
  });
});

// Pedido do usuário em 2026-12-05 (publicação de teste): o filtro "O que você procura?". UC-10, tabela "Na tela" (linhas "Campo "O que você
// procura?"", "Aplicar o texto", "Endereço da busca", "Limpar filtros", "Lista vazia com filtro" e "Valor inválido no endereço").
describe('BuscaPage, busca por texto (RF-15 / CA-5, CA-9, CA-15)', () => {
  const ordem = (antes, depois) => Boolean(antes.compareDocumentPosition(depois) & Node.DOCUMENT_POSITION_FOLLOWING);
  const semTexto = () => expect(ultimaBusca().texto).toBeFalsy();

  it('RF-15 / CA-15: "O que você procura?" é o primeiro campo, antes de cidade, categoria e público, com rótulo visível e sem maxLength', async () => {
    await aberta();

    const campo = campoTexto();
    const controles = [...campo.form.elements].filter((elemento) => ['INPUT', 'SELECT', 'TEXTAREA'].includes(elemento.tagName));
    expect(controles[0]).toBe(campo);
    expect(ordem(campo, cidade())).toBe(true);
    expect(ordem(cidade(), categoria())).toBe(true);
    expect(ordem(categoria(), publico())).toBe(true);
    expect(document.querySelector(`label[for="${campo.id}"]`)).toHaveTextContent('O que você procura?');
    expect(campo).not.toHaveAttribute('maxlength');
  });

  it('RF-15 / CA-15: digitar no campo de texto não busca nem muda o endereço', async () => {
    const user = userEvent.setup();
    await aberta();

    await user.type(campoTexto(), 'oficina');
    await new Promise((r) => setTimeout(r, 50));

    expect(oportunidadeService.buscar).toHaveBeenCalledOnce();
    expect(roteador.state.location.search).toBe('');
    expect(roteador.state.historyAction).toBe('POP');
  });

  it.each([
    ['"Buscar"', async (user) => {
      await user.type(campoTexto(), ' oficina ');
      await user.click(buscarBotao());
    }],
    ['Enter', async (user) => user.type(campoTexto(), ' oficina {Enter}')],
  ])('RF-15 / CA-15: %s aplica o texto sem as pontas, põe texto no endereço, volta à página 1 e chama a API com texto', async (_como, aplicar) => {
    oportunidadeService.buscar.mockImplementation(paginada);
    const user = userEvent.setup();
    renderizar('/oportunidades?pagina=2');
    await screen.findByText('Página 2 de 2');

    await aplicar(user);

    await waitFor(() => expect(ultimaBusca().texto).toBe('oficina'));
    expect(paginaDaBusca(ultimaBusca())).toBe(0);
    expect(endereco().get('texto')).toBe('oficina');
    expect(endereco().get('pagina')).toBeNull();
    expect(campoTexto()).toHaveValue('oficina');
  });

  it.each([
    ['uma sugestão de cidade', { cidade: 'Recife' }, async (user) => {
      await user.type(cidade(), 'rec');
      await user.click(await screen.findByRole('option', { name: 'Recife' }));
    }],
    ['uma categoria', { categoriaId: '5' }, async (user) => user.selectOptions(categoria(), 'Empreendedorismo')],
    ['um público', { publicoPrioritario: 'MULHERES' }, async (user) => user.selectOptions(publico(), 'Mulheres')],
  ])('RF-15 / CA-15: escolher %s leva junto o texto atual do campo', async (_escolha, filtro, escolher) => {
    oportunidadeService.sugerirCidades.mockResolvedValue(['Recife']);
    const user = userEvent.setup();
    await aberta();
    await screen.findByRole('option', { name: 'Empreendedorismo' });

    await user.type(campoTexto(), ' oficina ');
    await escolher(user);

    await waitFor(() => expect(ultimaBusca().texto).toBe('oficina'));
    const [chave, valor] = Object.entries(filtro)[0];
    expect(String(ultimaBusca()[chave])).toBe(valor);
    expect(endereco().get('texto')).toBe('oficina');
    expect(endereco().get(chave)).toBe(valor);
  });

  it.each([
    ['"a"', 'a'],
    ['" a "', ' a '],
    ['81 caracteres', 'a'.repeat(81)],
  ])('RF-15 / CA-15, RS-17: com %s, aplicar mostra a mensagem junto do campo, leva o foco a ele e não chama a API nem muda o endereço', async (_caso, valor) => {
    const user = userEvent.setup();
    await aberta();

    await user.click(campoTexto());
    await user.paste(valor);
    expect(campoTexto()).toHaveValue(valor); // sem maxLength: o que passa de 80 vira o erro do campo
    await user.click(buscarBotao());

    await waitFor(() => expect(campoTexto()).toHaveAccessibleDescription(contem(TEXTO_INVALIDO)));
    expect(campoTexto()).toHaveFocus();
    expect(oportunidadeService.buscar).toHaveBeenCalledOnce();
    expect(roteador.state.location.search).toBe('');
  });

  it('RF-15 / CA-15: a mensagem do texto some quando a pessoa volta a digitar no campo', async () => {
    const user = userEvent.setup();
    await aberta();

    await user.type(campoTexto(), 'a');
    await user.click(buscarBotao());
    await screen.findByText(TEXTO_INVALIDO);

    await user.type(campoTexto(), 'b');

    await waitFor(() => expect(screen.queryByText(TEXTO_INVALIDO)).not.toBeInTheDocument());
    expect(oportunidadeService.buscar).toHaveBeenCalledOnce();
  });

  it('RF-15 / CA-15, CA-11: com texto e cidade inválidos, cada campo mostra a sua mensagem e o foco vai para o de texto', async () => {
    const user = userEvent.setup();
    await aberta();

    await user.type(campoTexto(), 'a');
    await user.type(cidade(), 'R');
    await user.click(buscarBotao());

    await waitFor(() => expect(campoTexto()).toHaveAccessibleDescription(contem(TEXTO_INVALIDO)));
    expect(cidade()).toHaveAccessibleDescription(contem(CIDADE_CURTA));
    expect(campoTexto()).not.toHaveAccessibleDescription(contem(CIDADE_CURTA));
    expect(cidade()).not.toHaveAccessibleDescription(contem(TEXTO_INVALIDO));
    await waitFor(() => expect(campoTexto()).toHaveFocus());
    expect(oportunidadeService.buscar).toHaveBeenCalledOnce();
    expect(roteador.state.location.search).toBe('');
  });

  it('RF-15 / CA-15: com o campo de texto apagado ou só com espaços, aplicar tira texto do endereço e busca sem ele', async () => {
    const user = userEvent.setup();
    await aberta([O2], '/oportunidades?texto=oficina&cidade=Recife');

    // só com espaços
    await user.clear(campoTexto());
    await user.type(campoTexto(), '   ');
    await user.click(buscarBotao());

    await waitFor(() => expect(endereco().get('texto')).toBeNull());
    await waitFor(() => expect(oportunidadeService.buscar).toHaveBeenCalledTimes(2));
    semTexto();
    expect(ultimaBusca().cidade).toBe('Recife');
    expect(screen.queryByText(TEXTO_INVALIDO)).not.toBeInTheDocument();

    // apagado, depois de aplicar de novo
    await user.clear(campoTexto());
    await user.type(campoTexto(), 'oficina');
    await user.click(buscarBotao());
    await waitFor(() => expect(endereco().get('texto')).toBe('oficina'));
    await user.clear(campoTexto());
    await user.click(buscarBotao());

    await waitFor(() => expect(endereco().get('texto')).toBeNull());
    await waitFor(() => expect(oportunidadeService.buscar).toHaveBeenCalledTimes(4));
    semTexto();
    expect(screen.queryByText(TEXTO_INVALIDO)).not.toBeInTheDocument();
  });

  it('RF-15 / CA-15, CA-10: o texto do endereço volta ao campo ao abrir a tela e ao voltar do detalhe pelo navegador, com a mesma busca', async () => {
    const user = userEvent.setup();
    await aberta([O2], '/oportunidades?texto=oficina');

    expect(campoTexto()).toHaveValue('oficina');
    expect(oportunidadeService.buscar.mock.calls[0][0]).toEqual(expect.objectContaining({ texto: 'oficina' }));

    await user.click(screen.getByRole('link', { name: contem(O2.titulo) }));
    await screen.findByRole('heading', { name: 'Detalhe da oportunidade 2' });
    await act(async () => roteador.navigate(-1));

    expect(await screen.findByText(O2.titulo)).toBeInTheDocument();
    expect(campoTexto()).toHaveValue('oficina');
    expect(ultimaBusca().texto).toBe('oficina');
  });

  it('RF-15 / CA-15, CA-13: texto com 1 caractere ou com 81 no endereço é ignorado, sem mensagem, e a busca é feita sem ele', async () => {
    for (const valor of ['a', ' a ', 'a'.repeat(81)]) {
      vi.clearAllMocks();
      oportunidadeService.buscar.mockResolvedValue(pagina([O2]));
      renderizar(`/oportunidades?texto=${encodeURIComponent(valor)}&publicoPrioritario=MULHERES`);
      await screen.findByText(O2.titulo);

      expect(oportunidadeService.buscar).toHaveBeenCalledOnce();
      expect(oportunidadeService.buscar.mock.calls[0][0].texto).toBeFalsy();
      expect(oportunidadeService.buscar.mock.calls[0][0].publicoPrioritario).toBe('MULHERES');
      expect(campoTexto()).toHaveValue('');
      expect(screen.queryByText(TEXTO_INVALIDO)).not.toBeInTheDocument();
      expect(screen.queryByRole('alert')).not.toBeInTheDocument();
      cleanup();
    }
  });

  it('RF-15 / CA-9, CA-15: "Limpar filtros" esvazia também o campo de texto e tira texto do endereço', async () => {
    oportunidadeService.buscar.mockResolvedValue(pagina([O2]));
    const user = userEvent.setup();
    renderizar('/oportunidades?texto=oficina&cidade=Recife');
    await screen.findByText(O2.titulo);
    expect(campoTexto()).toHaveValue('oficina');

    await user.click(screen.getByRole('button', { name: 'Limpar filtros' }));

    await waitFor(() => expect(oportunidadeService.buscar).toHaveBeenCalledTimes(2));
    semTexto();
    expect(ultimaBusca().cidade).toBeFalsy();
    expect(roteador.state.location.search).toBe('');
    expect(campoTexto()).toHaveValue('');
    expect(cidade()).toHaveValue('');
  });

  it('RF-15 / CA-5: a lista vazia só com o texto aplicado mostra a mensagem dos filtros e "Limpar filtros"', async () => {
    await aberta([], '/oportunidades?texto=oficina');

    expect(screen.queryByText(SEM_OPORTUNIDADES)).not.toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: 'Limpar filtros' })).toHaveLength(1);
    expect(ordem(mensagemDaListaVazia(), screen.getByRole('button', { name: 'Limpar filtros' }))).toBe(true);
  });

  it('RF-15 / CA-5, CA-9: com filtros e resultados, há um só "Limpar filtros", no formulário', async () => {
    await aberta([O2], '/oportunidades?texto=oficina');

    expect(screen.getAllByRole('button', { name: 'Limpar filtros' })).toHaveLength(1);
    expect(campoTexto().form).toContainElement(screen.getByRole('button', { name: 'Limpar filtros' }));
  });
});
