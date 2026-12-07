import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RouterProvider, createMemoryRouter } from 'react-router';

const categoriaService = vi.hoisted(() => ({ listar: vi.fn(), criar: vi.fn(), atualizar: vi.fn(), remover: vi.fn() }));
vi.mock('../../services/categoriaService', () => ({ default: categoriaService, ...categoriaService }));
// a sessão do ADMIN, como na AdminOrganizacoesPage; a página pode ler o useSessao (rascunho, formulário alterado)
const sessao = vi.hoisted(() => ({
  usuario: { id: 9, nome: 'Carla Mendes', email: 'carla@tsugira.exemplo', dataNascimento: null, perfil: 'ADMIN' },
  carregando: false,
  temRascunho: false,
  guardarRascunho: vi.fn(),
  retomarRascunho: vi.fn(() => null),
  formularioAlterado: false,
  marcarFormularioAlterado: vi.fn(),
}));
vi.mock('../../SessaoProvider', () => ({ default: ({ children }) => children, useSessao: () => sessao }));

import AdminCategoriasPage from './AdminCategoriasPage';

// textos de docs/02-requisitos.md (RF-09, RF-10 / CA-3), dos diagramas UC-09, UC-28 a UC-30 e de docs/cenarios/fatia-3.md
const TITULO = 'Categorias';
const VAZIA = "Nenhuma categoria cadastrada. Use 'Nova categoria' para criar a primeira.";
const CARREGAR_FALHOU = 'Não foi possível carregar. Verifique sua conexão e tente de novo.';
const AVISO_EDITAL = 'Não crie categorias de saúde, esporte ou religião: o edital não permite.';
const AVISO_NOME_NOVO = 'As oportunidades desta categoria vão mostrar o nome novo.';
const DICA_MOTIVO = 'De 10 a 500 caracteres. Fica no histórico das categorias.';
// CA-2, CA-19: o 409 de nome repetido traz o nome da categoria que já existe; a tela mostra o texto da API (critério 14)
const NOME_REPETIDO = 'Já existe a categoria "Inclusão digital".';
const NOME_IGUAL = 'O nome é igual ao atual. Mude o nome ou escolha Cancelar.';
const TEXTO_REMOVER = 'A categoria deixará de aparecer na lista e no filtro da busca. Esta ação não pode ser desfeita.';
const INFORME_NOME = 'Informe o nome da categoria.';
const TAMANHO_NOME = 'O nome deve ter de 3 a 60 caracteres.';
const SEM_LETRA = 'Escreva o nome com pelo menos uma letra.';
const INFORME_MOTIVO = 'Informe o motivo.';
const TAMANHO_MOTIVO = 'O motivo deve ter de 10 a 500 caracteres.';
const EM_USO = 'Esta categoria tem ou já teve oportunidades vinculadas e não pode ser removida. Se o nome não serve mais, edite a categoria.';
// nomes entre aspas duplas (RF-09 / CA-2, CA-6, CA-17; decisão do usuário em 2026-12-03)
const SUMIU = (nome) => `A categoria "${nome}" não existe mais. Ela pode ter sido removida há pouco.`;
const CRIADA = (nome) => `Categoria "${nome}" criada.`;
const ALTERADA = (nome) => `Nome alterado para "${nome}".`;
const REMOVIDA = (nome) => `Categoria "${nome}" removida.`;
const TITULO_EDITAR = (nome) => `Editar a categoria "${nome}"`;
const TITULO_REMOVER = (nome) => `Remover a categoria "${nome}"?`;
const NAO_REMOVEU = (nome) => `Não foi possível remover a categoria "${nome}"`;
const NAO_ALTEROU = (nome) => `Não foi possível alterar a categoria "${nome}"`;
const SEM_CONFIRMACAO = {
  criar: 'Não foi possível confirmar se a categoria foi criada. Feche esta janela e confira na lista antes de tentar de novo.',
  editar: 'Não foi possível confirmar se a categoria foi alterada. Feche esta janela e confira na lista antes de tentar de novo.',
  remover: 'Não foi possível confirmar se a categoria foi removida. Feche esta janela e confira na lista antes de tentar de novo.',
};
const MSG_REDE = 'Não foi possível conectar. Verifique sua internet e tente de novo.';
const MOTIVO_RENOMEAR = 'Nome mais claro para quem procura.';
const MOTIVO_REMOVER = 'Tema já coberto por Empreendedorismo.';

const erroApi = (status, mensagem, campos) => Object.assign(new Error(mensagem), { status, mensagem, campos });
const contem = (texto) => new RegExp(texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
const segue = (a, b) => Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);

// dados fictícios: as categorias iniciais do RF-10 / CA-1, em ordem alfabética, como a API devolve (UC-09)
const EMPREENDEDORISMO = { id: 5, nome: 'Empreendedorismo' };
const EMPREGO = { id: 6, nome: 'Emprego e renda' };
const INCLUSAO = { id: 4, nome: 'Inclusão digital' };
const JURIDICA = { id: 2, nome: 'Orientação jurídica' };
const EDUCACAO = { id: 7, nome: 'Educação financeira' };
const TRES = [EMPREENDEDORISMO, INCLUSAO, JURIDICA];

// abaixo de 768 px, cartões; a partir daí, tabela: o jsdom não aplica CSS, e a página pode ter as duas marcações no documento.
// Por isso os testes pegam o primeiro elemento de cada categoria e nunca contam por linha (padrão da AdminOrganizacoesPage).
const primeiro = (lista) => lista[0];
// o nome acessível de cada ação traz o nome da categoria (cenários da fatia 3, item 10)
const botoes = (rotulo, nome) => screen.queryAllByRole('button', { name: `${rotulo} ${nome}` });
const titulo = () => screen.getByRole('heading', { level: 1, name: TITULO });
const campoNome = (janela) => within(janela).getByRole('textbox', { name: /^Nome/ });
const campoMotivo = (janela) => within(janela).getByRole('textbox', { name: /^Motivo/ });
const salvar = (user, janela) => user.click(within(janela).getByRole('button', { name: 'Salvar' }));
const botaoRemover = (janela) => within(janela).getByRole('button', { name: 'Remover categoria' });
const confirmarRemocao = (user, janela) => user.click(botaoRemover(janela));
const contador = (janela, texto) => within(janela).getByText(texto);
const aviso = async (texto) => primeiro(await screen.findAllByText(texto));

function renderizar() {
  const roteador = createMemoryRouter([{ path: '/admin/categorias', element: <AdminCategoriasPage /> }], {
    initialEntries: ['/admin/categorias'],
  });
  return render(<RouterProvider router={roteador} />);
}

async function carregada(lista = TRES) {
  categoriaService.listar.mockResolvedValue(lista);
  renderizar();
  if (lista.length) await screen.findAllByText(lista[0].nome);
}

async function abrirNova(user) {
  await user.click(screen.getByRole('button', { name: 'Nova categoria' }));
  return screen.findByRole('dialog', { name: 'Nova categoria' });
}
async function abrirEdicao(user, nome) {
  await user.click(primeiro(botoes('Editar', nome)));
  return screen.findByRole('dialog', { name: TITULO_EDITAR(nome) });
}
async function abrirRemocao(user, nome) {
  await user.click(primeiro(botoes('Remover', nome)));
  return screen.findByRole('dialog', { name: TITULO_REMOVER(nome) });
}
async function criarCom(user, nome) {
  const janela = await abrirNova(user);
  if (nome) await user.type(campoNome(janela), nome);
  await salvar(user, janela);
  return janela;
}
async function editarCom(user, nomeAtual, { nome = 'Trabalho e renda', motivo = MOTIVO_RENOMEAR } = {}) {
  const janela = await abrirEdicao(user, nomeAtual);
  await user.clear(campoNome(janela));
  if (nome) await user.type(campoNome(janela), nome);
  if (motivo) await user.type(campoMotivo(janela), motivo);
  await salvar(user, janela);
  return janela;
}
async function removerCom(user, nome, motivo = MOTIVO_REMOVER) {
  const janela = await abrirRemocao(user, nome);
  if (motivo) await user.type(campoMotivo(janela), motivo);
  await confirmarRemocao(user, janela);
  return janela;
}

// promessa segurada à mão: o teste decide quando a resposta chega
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
  sessao.retomarRascunho.mockReturnValue(null);
});

describe('AdminCategoriasPage, lista (UC-09)', () => {
  it('RNF-10 / CA-14: o título da aba é "Categorias · Tsugira"', async () => {
    await carregada();

    expect(titulo()).toBeInTheDocument();
    await waitFor(() => expect(document.title).toBe('Categorias · Tsugira'));
  });

  it('RNF-10 / CA-8: enquanto a API não responde, mostra "Carregando..." numa região role="status", que depois anuncia "3 categorias."', async () => {
    const lista = pendente();
    categoriaService.listar.mockReturnValue(lista.promessa);
    renderizar();

    const regiao = (await screen.findByText('Carregando...')).closest('[role="status"]');
    expect(regiao).not.toBeNull();

    await act(async () => lista.resolver(TRES));
    await screen.findAllByText('Inclusão digital');

    expect(regiao).toBeInTheDocument();
    await waitFor(() => expect(regiao).toHaveTextContent('3 categorias.'));
  });

  it('RF-09 / CA-4: mostra as categorias que a API devolve, numa tabela com as colunas Nome e Ações', async () => {
    await carregada();

    TRES.forEach(({ nome }) => expect(primeiro(screen.getAllByText(nome))).toBeInTheDocument());
    const tabela = screen.getByRole('table');
    expect(within(tabela).getByRole('columnheader', { name: 'Nome' })).toBeInTheDocument();
    expect(within(tabela).getByRole('columnheader', { name: 'Ações' })).toBeInTheDocument();
    expect(categoriaService.listar).toHaveBeenCalledOnce();
  });

  it('RF-09 / CA-4, NBR 17225: cada categoria tem "Editar" e "Remover" com o nome dela no nome acessível', async () => {
    await carregada();

    TRES.forEach(({ nome }) => {
      expect(botoes('Editar', nome).length).toBeGreaterThan(0);
      expect(botoes('Remover', nome).length).toBeGreaterThan(0);
    });
    expect(screen.getByRole('button', { name: 'Nova categoria' })).toBeInTheDocument();
  });

  it('RNF-10 / CA-8: sem categorias, mostra a orientação da lista vazia', async () => {
    await carregada([]);

    expect(await screen.findByText(VAZIA)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Nova categoria' })).toBeInTheDocument();
  });

  it('RNF-10 / CA-8: com erro ao carregar, mostra a mensagem e "Tentar de novo", que refaz a chamada e mostra a lista', async () => {
    categoriaService.listar.mockRejectedValueOnce(erroApi(0, MSG_REDE)).mockResolvedValueOnce(TRES);
    const user = userEvent.setup();
    renderizar();

    expect(await screen.findByText(CARREGAR_FALHOU)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Tentar de novo' }));

    expect(primeiro(await screen.findAllByText('Inclusão digital'))).toBeInTheDocument();
    expect(categoriaService.listar).toHaveBeenCalledTimes(2);
    expect(screen.queryByText(CARREGAR_FALHOU)).not.toBeInTheDocument();
  });

  it('RS-20: nome com marcação HTML aparece como texto, na lista e no título da janela, nunca como HTML', async () => {
    const MARCACAO = '<img src=x onerror=alert(1)><b>Negrito</b>';
    await carregada([{ id: 8, nome: MARCACAO }]);
    const user = userEvent.setup();

    expect(primeiro(screen.getAllByText(MARCACAO))).toBeInTheDocument();
    expect(document.querySelector('img, b')).toBeNull();

    const janela = await abrirEdicao(user, MARCACAO);

    expect(within(janela).getByRole('heading', { name: TITULO_EDITAR(MARCACAO) })).toBeInTheDocument();
    expect(document.querySelector('img, b')).toBeNull();
  });

  it('RS-20, RF-09 / CA-6: nome com marcação HTML aparece como texto no título da janela de remover e no aviso de removida', async () => {
    const MARCACAO = '<img src=x onerror=alert(1)><b>Negrito</b>';
    const CATEGORIA = { id: 8, nome: MARCACAO };
    categoriaService.listar.mockResolvedValueOnce([CATEGORIA, INCLUSAO]).mockResolvedValue([INCLUSAO]);
    categoriaService.remover.mockResolvedValue(undefined);
    const user = userEvent.setup();
    renderizar();
    await screen.findAllByText(MARCACAO);

    const janela = await abrirRemocao(user, MARCACAO);
    expect(within(janela).getByRole('heading', { name: TITULO_REMOVER(MARCACAO) })).toBeInTheDocument();
    expect(document.querySelector('img, b')).toBeNull();

    await user.type(campoMotivo(janela), MOTIVO_REMOVER);
    await confirmarRemocao(user, janela);

    expect(await aviso(REMOVIDA(MARCACAO))).toBeInTheDocument();
    expect(document.querySelector('img, b')).toBeNull();
  });
});

describe('AdminCategoriasPage, criar (UC-28)', () => {
  it('RF-09 / CA-13, RF-10 / CA-3: "Nova categoria" abre a janela com o aviso do edital e o campo Nome, sem o campo Motivo', async () => {
    await carregada();
    const user = userEvent.setup();

    const janela = await abrirNova(user);

    expect(within(janela).getByText(AVISO_EDITAL)).toBeInTheDocument();
    expect(campoNome(janela)).toBeRequired();
    expect(campoNome(janela)).toHaveValue('');
    expect(within(janela).queryByRole('textbox', { name: /^Motivo/ })).not.toBeInTheDocument();
    expect(within(janela).queryByText(AVISO_NOME_NOVO)).not.toBeInTheDocument();
  });

  it('RF-09 / CA-13, RNF-02: ao abrir "Nova categoria", o foco vai ao campo Nome, que tem autocapitalize="sentences"', async () => {
    await carregada();
    const user = userEvent.setup();

    const janela = await abrirNova(user);

    await waitFor(() => expect(campoNome(janela)).toHaveFocus());
    expect(campoNome(janela)).toHaveAttribute('autocapitalize', 'sentences');
  });

  it('RS-17, RF-09 / CA-14: envia o nome como foi digitado, com espaços e caracteres invisíveis; quem normaliza é o servidor', async () => {
    await carregada();
    categoriaService.criar.mockResolvedValue(INCLUSAO);
    const user = userEvent.setup();
    const DIGITADO = '  Inclusão​   digital ';
    const janela = await abrirNova(user);

    await user.click(campoNome(janela));
    await user.paste(DIGITADO);
    await salvar(user, janela);

    await waitFor(() => expect(categoriaService.criar).toHaveBeenCalledOnce());
    expect(categoriaService.criar).toHaveBeenCalledWith({ nome: DIGITADO });
  });

  it('RS-17, RF-09 / CA-15: a tela não confere o teto de 200 do valor bruto: 201 espaços antes de "Ana" vão para a API sem erro de tamanho', async () => {
    await carregada();
    categoriaService.criar.mockResolvedValue({ id: 9, nome: 'Ana' });
    const user = userEvent.setup();
    const DIGITADO = `${' '.repeat(201)}Ana`;
    const janela = await abrirNova(user);

    await user.click(campoNome(janela));
    await user.paste(DIGITADO);
    await salvar(user, janela);

    await waitFor(() => expect(categoriaService.criar).toHaveBeenCalledWith({ nome: DIGITADO }));
    expect(screen.queryByText(TAMANHO_NOME)).not.toBeInTheDocument();
  });

  // o servidor conta pontos de código: "𝐀" (U+1D400) é um caractere, embora ocupe duas unidades no JavaScript
  it.each([
    ['60 pontos de código, com uma letra fora do plano básico, é aceito', `\u{1D400}${'a'.repeat(59)}`, true],
    ['61 pontos de código, com uma letra fora do plano básico, é recusado', `\u{1D400}${'a'.repeat(60)}`, false],
  ])('RS-17, RF-09 / CA-15: nome com %s pela tela', async (_caso, nome, aceito) => {
    await carregada();
    categoriaService.criar.mockResolvedValue(EDUCACAO);
    const user = userEvent.setup();
    const janela = await abrirNova(user);

    await user.click(campoNome(janela));
    await user.paste(nome);
    await salvar(user, janela);

    if (aceito) {
      await waitFor(() => expect(categoriaService.criar).toHaveBeenCalledWith({ nome }));
      expect(screen.queryByText(TAMANHO_NOME)).not.toBeInTheDocument();
    } else {
      await waitFor(() => expect(campoNome(janela)).toHaveAccessibleDescription(contem(TAMANHO_NOME)));
      expect(categoriaService.criar).not.toHaveBeenCalled();
    }
  });

  it.each([
    ['conta o nome aparado e com os espaços seguidos reduzidos', '  Inclusão   digital  ', '16 de 60 caracteres (mínimo 3)'],
    ['conta em pontos de código', `\u{1D400}${'a'.repeat(59)}`, '60 de 60 caracteres (mínimo 3)'],
  ])('RF-09 / CA-15: o contador do Nome %s', async (_caso, nome, texto) => {
    await carregada();
    const user = userEvent.setup();
    const janela = await abrirNova(user);

    await user.click(campoNome(janela));
    await user.paste(nome);

    expect(contador(janela, texto)).toBeInTheDocument();
  });

  it('RF-09 / CA-1, RNF-10 / CA-4, CA-8: criada, mas a lista não recarrega: o aviso de criada aparece abaixo de "Nova categoria", junto do erro de carga, e o foco vai a "Tentar de novo"', async () => {
    categoriaService.listar.mockResolvedValueOnce(TRES).mockRejectedValue(erroApi(0, MSG_REDE));
    categoriaService.criar.mockResolvedValue(EDUCACAO);
    const user = userEvent.setup();
    renderizar();
    await screen.findAllByText('Inclusão digital');

    await criarCom(user, 'Educação financeira');

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    const mensagem = await aviso(CRIADA('Educação financeira'));
    expect(await screen.findByText(CARREGAR_FALHOU)).toBeInTheDocument();
    const tentar = screen.getByRole('button', { name: 'Tentar de novo' });
    expect(segue(screen.getByRole('button', { name: 'Nova categoria' }), mensagem)).toBe(true);
    expect(segue(mensagem, tentar)).toBe(true);
    await waitFor(() => expect(tentar).toHaveFocus());
  });

  it.each(['Editar', 'Remover'])('RNF-10 / CA-15, critério 2: ao abrir "%s" de outra categoria, o aviso da criação anterior some', async (acao) => {
    categoriaService.listar.mockResolvedValueOnce(TRES).mockResolvedValue([EDUCACAO, ...TRES]);
    categoriaService.criar.mockResolvedValue(EDUCACAO);
    const user = userEvent.setup();
    renderizar();
    await screen.findAllByText('Inclusão digital');
    await criarCom(user, 'Educação financeira');
    await aviso(CRIADA('Educação financeira'));

    await user.click(primeiro(botoes(acao, 'Inclusão digital')));

    expect(await screen.findByRole('dialog')).toBeInTheDocument();
    expect(screen.queryAllByText(CRIADA('Educação financeira'))).toHaveLength(0);
  });

  it('RF-09 / CA-1: salvar envia { nome }, pede a lista de novo, fecha a janela e mostra a categoria nova', async () => {
    categoriaService.listar.mockResolvedValueOnce(TRES).mockResolvedValue([EDUCACAO, ...TRES]);
    categoriaService.criar.mockResolvedValue(EDUCACAO);
    const user = userEvent.setup();
    renderizar();
    await screen.findAllByText('Inclusão digital');

    await criarCom(user, 'Educação financeira');

    await waitFor(() => expect(categoriaService.criar).toHaveBeenCalledOnce());
    expect(categoriaService.criar).toHaveBeenCalledWith({ nome: 'Educação financeira' });
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    await waitFor(() => expect(categoriaService.listar).toHaveBeenCalledTimes(2));
    expect(primeiro(await screen.findAllByText('Educação financeira'))).toBeInTheDocument();
  });

  it('RF-09 / CA-1, RNF-10 / CA-15: depois do 201, \'Categoria "X" criada.\' aparece num aviso passageiro junto da linha nova, com o foco no "Editar" dela', async () => {
    categoriaService.listar.mockResolvedValueOnce(TRES).mockResolvedValue([EDUCACAO, ...TRES]);
    categoriaService.criar.mockResolvedValue(EDUCACAO);
    const user = userEvent.setup();
    renderizar();
    await screen.findAllByText('Inclusão digital');

    await criarCom(user, 'Educação financeira');

    const mensagem = await aviso(CRIADA('Educação financeira'));
    const regiao = mensagem.closest('[role="status"]');
    expect(regiao).toHaveAttribute('aria-live', 'polite');
    expect(primeiro(screen.getAllByRole('button', { name: 'Fechar aviso' }))).toBeInTheDocument();
    await waitFor(() => expect(botoes('Editar', 'Educação financeira')).toContain(document.activeElement));
    // junto da linha nova: depois de um elemento dela e antes da categoria seguinte
    expect(botoes('Editar', 'Educação financeira').some((botao) => segue(botao, mensagem))).toBe(true);
    expect(botoes('Editar', 'Empreendedorismo').some((botao) => segue(mensagem, botao))).toBe(true);
  });

  it('RF-09 / CA-2, CA-19: o 409 mostra o texto da API, com o nome que já existe, junto ao campo Nome, com o foco nele, e a janela continua aberta', async () => {
    await carregada();
    categoriaService.criar.mockRejectedValue(erroApi(409, NOME_REPETIDO));
    const user = userEvent.setup();

    const janela = await criarCom(user, 'inclusão digital');

    await waitFor(() => expect(campoNome(janela)).toHaveAccessibleDescription(contem(NOME_REPETIDO)));
    expect(campoNome(janela)).toHaveAttribute('aria-invalid', 'true');
    await waitFor(() => expect(campoNome(janela)).toHaveFocus());
    expect(campoNome(janela)).toHaveValue('inclusão digital');
    expect(screen.getByRole('dialog')).toBe(janela);
    expect(categoriaService.listar).toHaveBeenCalledOnce();
  });

  it('RF-09 / CA-3, CA-15: o 400 da API em campos.nome aparece junto ao campo Nome, com o foco nele', async () => {
    await carregada();
    categoriaService.criar.mockRejectedValue(erroApi(400, 'Um ou mais campos estão inválidos.', { nome: INFORME_NOME }));
    const user = userEvent.setup();

    // um nome que a tela aceita e o servidor recusa (só caracteres invisíveis, por exemplo)
    const janela = await criarCom(user, 'Educação financeira');

    await waitFor(() => expect(campoNome(janela)).toHaveAccessibleDescription(contem(INFORME_NOME)));
    await waitFor(() => expect(campoNome(janela)).toHaveFocus());
    expect(screen.getByRole('dialog')).toBe(janela);
  });

  it.each([
    ['vazio', '', INFORME_NOME],
    ['só espaços', '   ', INFORME_NOME],
    ['com 2 caracteres', 'Ab', TAMANHO_NOME],
    ['com 2 caracteres depois de aparar', '  Ab  ', TAMANHO_NOME],
    ['com 61 caracteres', `Categoria ${'a'.repeat(51)}`, TAMANHO_NOME],
    ['só com números', '123', SEM_LETRA],
    ['só com pontuação', '---', SEM_LETRA],
  ])('RS-17, RF-09 / CA-3, CA-15: nome %s mostra o erro no campo e não chama a API', async (_caso, nome, mensagem) => {
    await carregada();
    const user = userEvent.setup();

    const janela = await criarCom(user, nome);

    await waitFor(() => expect(campoNome(janela)).toHaveAccessibleDescription(contem(mensagem)));
    await waitFor(() => expect(campoNome(janela)).toHaveFocus());
    expect(categoriaService.criar).not.toHaveBeenCalled();
  });

  it.each([
    ['"Ana", com 3 caracteres', 'Ana'],
    ['com 60 caracteres', `Categoria ${'a'.repeat(50)}`],
    ['com espaços a mais, que contam depois de aparar e reduzir', `  Educação${' '.repeat(50)}financeira  `],
    ['com letra acentuada', 'Ção'],
  ])('RS-17, RF-09 / CA-14, CA-15: nome %s passa pela tela e vai para a API', async (_caso, nome) => {
    await carregada();
    categoriaService.criar.mockResolvedValue(EDUCACAO);
    const user = userEvent.setup();

    await criarCom(user, nome);

    await waitFor(() => expect(categoriaService.criar).toHaveBeenCalledOnce());
  });

  it('RNF-10 / CA-14: nome recusado pela tela mostra o erro no campo e o título da aba fica "Categorias · Tsugira", sem o prefixo Erro:', async () => {
    await carregada();
    const user = userEvent.setup();

    const janela = await criarCom(user, '');

    await waitFor(() => expect(campoNome(janela)).toHaveAccessibleDescription(/Erro:/));
    expect(document.title).toBe('Categorias · Tsugira');
  });

  it('critério 3, RNF-10 / CA-13: passar pelo Nome sem digitar não acusa erro; "Ab" acusa ao sair do campo; ficando válido, o erro some', async () => {
    await carregada();
    const user = userEvent.setup();
    const janela = await abrirNova(user);

    await user.click(campoNome(janela));
    await user.tab();
    expect(campoNome(janela)).not.toHaveAttribute('aria-invalid');

    await user.type(campoNome(janela), 'Ab');
    await user.tab();
    await waitFor(() => expect(campoNome(janela)).toHaveAccessibleDescription(contem(TAMANHO_NOME)));
    expect(campoNome(janela)).toHaveAttribute('aria-invalid', 'true');

    await user.type(campoNome(janela), 'c');
    await waitFor(() => expect(campoNome(janela)).not.toHaveAttribute('aria-invalid'));
    expect(categoriaService.criar).not.toHaveBeenCalled();
  });

  it('critério 3, RS-17: o 409 do servidor continua junto ao Nome depois de focar o campo e sair dele sem mudar', async () => {
    await carregada();
    categoriaService.criar.mockRejectedValue(erroApi(409, NOME_REPETIDO));
    const user = userEvent.setup();
    const janela = await criarCom(user, 'Inclusão digital');
    await waitFor(() => expect(campoNome(janela)).toHaveAccessibleDescription(contem(NOME_REPETIDO)));

    await user.click(campoNome(janela));
    await user.tab();

    expect(campoNome(janela)).toHaveAccessibleDescription(contem(NOME_REPETIDO));
    expect(campoNome(janela)).toHaveAttribute('aria-invalid', 'true');
  });

  it('RNF-10 / CA-7: "Cancelar" e Esc fecham a janela sem chamar a API e devolvem o foco a "Nova categoria"', async () => {
    await carregada();
    const user = userEvent.setup();

    let janela = await abrirNova(user);
    await user.type(campoNome(janela), 'Educação financeira');
    await user.click(within(janela).getByRole('button', { name: 'Cancelar' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    await waitFor(() => expect(screen.getByRole('button', { name: 'Nova categoria' })).toHaveFocus());

    janela = await abrirNova(user);
    expect(campoNome(janela)).toHaveValue('');
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());

    expect(categoriaService.criar).not.toHaveBeenCalled();
  });

  it('RNF-09 / CA-2: enquanto o envio não termina, "Salvar" fica carregando, e o clique duplo faz uma chamada só', async () => {
    const envio = pendente();
    await carregada();
    categoriaService.criar.mockReturnValue(envio.promessa);
    const user = userEvent.setup();
    const janela = await abrirNova(user);
    await user.type(campoNome(janela), 'Educação financeira');

    await user.dblClick(within(janela).getByRole('button', { name: 'Salvar' }));

    await waitFor(() => expect(within(janela).getByRole('button', { name: 'Salvar' })).toHaveAttribute('aria-busy', 'true'));
    // Fase 7 (RNF-09, F7-17): o Button no carregando continua focável: aria-disabled no lugar do atributo disabled
    expect(within(janela).getByRole('button', { name: 'Salvar' })).toHaveAttribute('aria-disabled', 'true');
    expect(within(janela).getByRole('button', { name: 'Salvar' })).not.toHaveAttribute('disabled');
    await user.click(within(janela).getByRole('button', { name: 'Salvar' }));
    expect(categoriaService.criar).toHaveBeenCalledOnce();
    await act(async () => envio.resolver(EDUCACAO));
  });

  it('RF-09 / CA-16: durante o envio, "Cancelar" e Esc não fecham a janela', async () => {
    const envio = pendente();
    await carregada();
    categoriaService.criar.mockReturnValue(envio.promessa);
    const user = userEvent.setup();
    const janela = await criarCom(user, 'Educação financeira');
    await waitFor(() => expect(categoriaService.criar).toHaveBeenCalledOnce());

    await user.click(within(janela).getByRole('button', { name: 'Cancelar' }));
    expect(screen.getByRole('dialog')).toBe(janela);
    await user.click(campoNome(janela));
    await user.keyboard('{Escape}');
    expect(screen.getByRole('dialog')).toBe(janela);

    await act(async () => envio.rejeitar(erroApi(0, MSG_REDE)));
    expect(campoNome(janela)).toHaveValue('Educação financeira');
  });

  it.each([
    ['falha de rede', erroApi(0, MSG_REDE)],
    ['erro 500', erroApi(500, 'Ocorreu um erro inesperado. Tente de novo mais tarde.')],
  ])('RF-09 / CA-16, RNF-10 / CA-16: sem confirmação (%s), a janela diz para conferir na lista e a lista é pedida de novo', async (_caso, erro) => {
    await carregada();
    categoriaService.criar.mockRejectedValue(erro);
    const user = userEvent.setup();

    const janela = await criarCom(user, 'Educação financeira');

    expect(await within(janela).findByText(SEM_CONFIRMACAO.criar)).toBeInTheDocument();
    await waitFor(() => expect(categoriaService.listar).toHaveBeenCalledTimes(2));
    expect(screen.getByRole('dialog')).toBe(janela);
    expect(screen.queryByText(CRIADA('Educação financeira'))).not.toBeInTheDocument();
  });
});

describe('AdminCategoriasPage, editar (UC-29)', () => {
  it('RF-09 / CA-13, RF-10 / CA-3: a janela \'Editar a categoria "X"\' tem o aviso do edital, o Nome preenchido, o aviso do nome novo e o Motivo obrigatório com a dica', async () => {
    await carregada([EMPREGO, INCLUSAO]);
    const user = userEvent.setup();

    const janela = await abrirEdicao(user, 'Emprego e renda');

    expect(within(janela).getByText(AVISO_EDITAL)).toBeInTheDocument();
    expect(within(janela).getByText(AVISO_NOME_NOVO)).toBeInTheDocument();
    expect(campoNome(janela)).toHaveValue('Emprego e renda');
    expect(campoNome(janela)).toBeRequired();
    expect(campoMotivo(janela)).toBeRequired();
    expect(campoMotivo(janela)).toHaveAccessibleDescription(contem(DICA_MOTIVO));
    expect(campoMotivo(janela)).toHaveValue('');
  });

  it('RF-09 / CA-13, RNF-02: ao abrir "Editar", o foco vai ao campo Nome; Nome e Motivo têm autocapitalize="sentences"', async () => {
    await carregada([EMPREGO, INCLUSAO]);
    const user = userEvent.setup();

    const janela = await abrirEdicao(user, 'Emprego e renda');

    await waitFor(() => expect(campoNome(janela)).toHaveFocus());
    expect(campoNome(janela)).toHaveAttribute('autocapitalize', 'sentences');
    expect(campoMotivo(janela)).toHaveAttribute('autocapitalize', 'sentences');
  });

  it('RS-17, RF-09 / CA-14: envia o nome como foi digitado, com espaços e caracteres invisíveis, junto do motivo', async () => {
    await carregada([EMPREGO, INCLUSAO]);
    categoriaService.atualizar.mockResolvedValue({ ...EMPREGO, nome: 'Trabalho e renda' });
    const user = userEvent.setup();
    const DIGITADO = '  Trabalho​   e renda ';
    const janela = await abrirEdicao(user, 'Emprego e renda');

    await user.clear(campoNome(janela));
    await user.paste(DIGITADO);
    await user.type(campoMotivo(janela), MOTIVO_RENOMEAR);
    await salvar(user, janela);

    await waitFor(() => expect(categoriaService.atualizar).toHaveBeenCalledOnce());
    expect(categoriaService.atualizar).toHaveBeenCalledWith(6, { nome: DIGITADO, motivo: MOTIVO_RENOMEAR });
  });

  it.each([
    ['idêntico', 'Emprego e renda'],
    ['igual depois de aparar e reduzir os espaços', ' Emprego   e renda '],
  ])('RF-09 / CA-18: nome %s ao atual mostra junto ao Nome que ele é igual e não chama a API', async (_caso, nome) => {
    await carregada([EMPREGO, INCLUSAO]);
    const user = userEvent.setup();

    const janela = await editarCom(user, 'Emprego e renda', { nome });

    await waitFor(() => expect(campoNome(janela)).toHaveAccessibleDescription(contem(NOME_IGUAL)));
    expect(campoNome(janela)).toHaveAttribute('aria-invalid', 'true');
    expect(categoriaService.atualizar).not.toHaveBeenCalled();
    expect(screen.getByRole('dialog')).toBe(janela);
  });

  it('RF-09 / CA-18: nome que muda só nas maiúsculas é renomeação e vai para a API', async () => {
    await carregada([EMPREGO, INCLUSAO]);
    categoriaService.atualizar.mockResolvedValue({ ...EMPREGO, nome: 'emprego e renda' });
    const user = userEvent.setup();

    await editarCom(user, 'Emprego e renda', { nome: 'emprego e renda' });

    await waitFor(() => expect(categoriaService.atualizar).toHaveBeenCalledWith(6, { nome: 'emprego e renda', motivo: MOTIVO_RENOMEAR }));
  });

  it('RF-09 / CA-11: o contador do Motivo conta o valor bruto, com os espaços do fim ("Mudança   " são 10)', async () => {
    await carregada([EMPREGO, INCLUSAO]);
    const user = userEvent.setup();
    const janela = await abrirEdicao(user, 'Emprego e renda');

    await user.type(campoMotivo(janela), 'Mudança   ');

    expect(contador(janela, '10 de 500 caracteres (mínimo 10)')).toBeInTheDocument();
  });

  it('RF-09 / CA-5, RNF-10 / CA-4, CA-8: alterada, mas a lista não recarrega: o aviso aparece abaixo de "Nova categoria", junto do erro de carga, e o foco vai a "Tentar de novo"', async () => {
    categoriaService.listar.mockResolvedValueOnce([EMPREGO, INCLUSAO]).mockRejectedValue(erroApi(0, MSG_REDE));
    categoriaService.atualizar.mockResolvedValue({ ...EMPREGO, nome: 'Trabalho e renda' });
    const user = userEvent.setup();
    renderizar();
    await screen.findAllByText('Emprego e renda');

    await editarCom(user, 'Emprego e renda');

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    const mensagem = await aviso(ALTERADA('Trabalho e renda'));
    expect(await screen.findByText(CARREGAR_FALHOU)).toBeInTheDocument();
    const tentar = screen.getByRole('button', { name: 'Tentar de novo' });
    expect(segue(screen.getByRole('button', { name: 'Nova categoria' }), mensagem)).toBe(true);
    expect(segue(mensagem, tentar)).toBe(true);
    await waitFor(() => expect(tentar).toHaveFocus());
  });

  it('RF-09 / CA-5, CA-11: salvar envia { nome, motivo } para a categoria escolhida e pede a lista de novo', async () => {
    categoriaService.listar.mockResolvedValueOnce([EMPREGO, INCLUSAO]).mockResolvedValue([INCLUSAO, { ...EMPREGO, nome: 'Trabalho e renda' }]);
    categoriaService.atualizar.mockResolvedValue({ ...EMPREGO, nome: 'Trabalho e renda' });
    const user = userEvent.setup();
    renderizar();
    await screen.findAllByText('Emprego e renda');

    await editarCom(user, 'Emprego e renda');

    await waitFor(() => expect(categoriaService.atualizar).toHaveBeenCalledOnce());
    expect(categoriaService.atualizar).toHaveBeenCalledWith(6, { nome: 'Trabalho e renda', motivo: MOTIVO_RENOMEAR });
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    await waitFor(() => expect(categoriaService.listar).toHaveBeenCalledTimes(2));
    expect(primeiro(await screen.findAllByText('Trabalho e renda'))).toBeInTheDocument();
    expect(screen.queryAllByText('Emprego e renda')).toHaveLength(0);
  });

  it('RF-09 / CA-5, RNF-10 / CA-15: depois do 200, \'Nome alterado para "X".\' aparece junto da linha, com o foco no "Editar" dela', async () => {
    const TRABALHO = { ...EMPREGO, nome: 'Trabalho e renda' };
    categoriaService.listar.mockResolvedValueOnce([EMPREGO, INCLUSAO, JURIDICA]).mockResolvedValue([INCLUSAO, JURIDICA, TRABALHO]);
    categoriaService.atualizar.mockResolvedValue(TRABALHO);
    const user = userEvent.setup();
    renderizar();
    await screen.findAllByText('Emprego e renda');

    await editarCom(user, 'Emprego e renda');

    const mensagem = await aviso(ALTERADA('Trabalho e renda'));
    expect(mensagem.closest('[role="status"]')).toHaveAttribute('aria-live', 'polite');
    await waitFor(() => expect(botoes('Editar', 'Trabalho e renda')).toContain(document.activeElement));
    // a linha mudou de lugar na ordem alfabética: o aviso vai com ela
    expect(botoes('Editar', 'Trabalho e renda').some((botao) => segue(botao, mensagem))).toBe(true);
    expect(botoes('Editar', 'Orientação jurídica').some((botao) => segue(botao, mensagem))).toBe(true);
  });

  it('RF-09 / CA-2, CA-14, CA-19: o 409 mostra o texto da API junto ao Nome, com o foco nele', async () => {
    await carregada([EMPREGO, INCLUSAO]);
    categoriaService.atualizar.mockRejectedValue(erroApi(409, NOME_REPETIDO));
    const user = userEvent.setup();

    const janela = await editarCom(user, 'Emprego e renda', { nome: 'Inclusão digital' });

    await waitFor(() => expect(campoNome(janela)).toHaveAccessibleDescription(contem(NOME_REPETIDO)));
    await waitFor(() => expect(campoNome(janela)).toHaveFocus());
    expect(campoMotivo(janela)).toHaveValue(MOTIVO_RENOMEAR);
    expect(screen.getByRole('dialog')).toBe(janela);
  });

  it('RF-09 / CA-11: o 400 da API em campos.motivo aparece junto ao Motivo, com o foco nele', async () => {
    await carregada([EMPREGO, INCLUSAO]);
    categoriaService.atualizar.mockRejectedValue(erroApi(400, 'Um ou mais campos estão inválidos.', { motivo: TAMANHO_MOTIVO }));
    const user = userEvent.setup();

    const janela = await editarCom(user, 'Emprego e renda');

    await waitFor(() => expect(campoMotivo(janela)).toHaveAccessibleDescription(contem(TAMANHO_MOTIVO)));
    await waitFor(() => expect(campoMotivo(janela)).toHaveFocus());
    expect(campoNome(janela)).not.toHaveAttribute('aria-invalid');
  });

  it.each([
    ['vazio', '', INFORME_NOME],
    ['com 2 caracteres', 'Ab', TAMANHO_NOME],
    ['só com números', '123', SEM_LETRA],
  ])('RS-17, RF-09 / CA-15: na janela de renomear, nome %s mostra o erro no campo e não chama a API', async (_caso, nome, mensagem) => {
    await carregada([EMPREGO, INCLUSAO]);
    const user = userEvent.setup();

    const janela = await editarCom(user, 'Emprego e renda', { nome });

    await waitFor(() => expect(campoNome(janela)).toHaveAccessibleDescription(contem(mensagem)));
    expect(categoriaService.atualizar).not.toHaveBeenCalled();
  });

  it.each([
    ['vazio', '', INFORME_MOTIVO],
    ['só com espaços', '   ', INFORME_MOTIVO],
    ['"Mudança", com 7 caracteres', 'Mudança', TAMANHO_MOTIVO],
    ['com 501 caracteres', 'm'.repeat(501), TAMANHO_MOTIVO],
  ])('RS-17, RF-09 / CA-11: na janela de renomear, motivo %s mostra o erro no campo e não chama a API', async (_caso, motivo, mensagem) => {
    await carregada([EMPREGO, INCLUSAO]);
    const user = userEvent.setup();
    const janela = await abrirEdicao(user, 'Emprego e renda');
    await user.clear(campoNome(janela));
    await user.type(campoNome(janela), 'Trabalho e renda');
    await user.click(campoMotivo(janela));
    // colar no Motivo é permitido (critério 9 só proíbe no "Confirmar senha"); 501 teclas deixariam o teste lento
    if (motivo) await user.paste(motivo);

    await salvar(user, janela);

    await waitFor(() => expect(campoMotivo(janela)).toHaveAccessibleDescription(contem(mensagem)));
    await waitFor(() => expect(campoMotivo(janela)).toHaveFocus());
    expect(categoriaService.atualizar).not.toHaveBeenCalled();
  });

  it('RS-17, RF-09 / CA-11: motivo com 10 caracteres passa pela tela e vai para a API', async () => {
    await carregada([EMPREGO, INCLUSAO]);
    categoriaService.atualizar.mockResolvedValue({ ...EMPREGO, nome: 'Trabalho e renda' });
    const user = userEvent.setup();

    await editarCom(user, 'Emprego e renda', { motivo: 'Nome claro' });

    await waitFor(() => expect(categoriaService.atualizar).toHaveBeenCalledWith(6, { nome: 'Trabalho e renda', motivo: 'Nome claro' }));
  });

  it('critério 3, RNF-10 / CA-13: passar pelo Motivo sem digitar não acusa erro; "curto" acusa ao sair do campo', async () => {
    await carregada([EMPREGO, INCLUSAO]);
    const user = userEvent.setup();
    const janela = await abrirEdicao(user, 'Emprego e renda');

    await user.click(campoMotivo(janela));
    await user.tab();
    expect(campoMotivo(janela)).not.toHaveAttribute('aria-invalid');

    await user.type(campoMotivo(janela), 'curto');
    await user.tab();

    await waitFor(() => expect(campoMotivo(janela)).toHaveAccessibleDescription(contem(TAMANHO_MOTIVO)));
    expect(campoMotivo(janela)).toHaveAttribute('aria-invalid', 'true');
    expect(categoriaService.atualizar).not.toHaveBeenCalled();
  });

  it('RF-09 / CA-17: o 404 mostra \'A categoria "X" não existe mais...\' num aviso com o foco e só "Fechar"; ao fechar, a lista é pedida de novo e o foco vai ao título', async () => {
    categoriaService.listar.mockResolvedValueOnce([EDUCACAO, INCLUSAO]).mockResolvedValue([INCLUSAO]);
    categoriaService.atualizar.mockRejectedValue(erroApi(404, 'Categoria não encontrada.'));
    const user = userEvent.setup();
    renderizar();
    await screen.findAllByText('Educação financeira');

    const janela = await editarCom(user, 'Educação financeira', { nome: 'Finanças pessoais' });

    const alerta = await within(janela).findByRole('alert');
    expect(alerta).toHaveTextContent(SUMIU('Educação financeira'));
    expect(janela).toHaveAccessibleName(NAO_ALTEROU('Educação financeira'));
    await waitFor(() => expect(alerta).toHaveFocus());
    expect(within(janela).getAllByRole('button')).toHaveLength(1);

    await user.click(within(janela).getByRole('button', { name: 'Fechar' }));

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    await waitFor(() => expect(categoriaService.listar).toHaveBeenCalledTimes(2));
    await waitFor(() => expect(screen.queryAllByText('Educação financeira')).toHaveLength(0));
    await waitFor(() => expect(titulo()).toHaveFocus());
  });

  it.each([
    ['falha de rede', erroApi(0, MSG_REDE)],
    ['erro 500', erroApi(500, 'Ocorreu um erro inesperado. Tente de novo mais tarde.')],
  ])('RF-09 / CA-16, RNF-10 / CA-16: sem confirmação (%s), a janela diz para conferir na lista e a lista é pedida de novo', async (_caso, erro) => {
    await carregada([EMPREGO, INCLUSAO]);
    categoriaService.atualizar.mockRejectedValue(erro);
    const user = userEvent.setup();

    const janela = await editarCom(user, 'Emprego e renda');

    expect(await within(janela).findByText(SEM_CONFIRMACAO.editar)).toBeInTheDocument();
    await waitFor(() => expect(categoriaService.listar).toHaveBeenCalledTimes(2));
    expect(screen.getByRole('dialog')).toBe(janela);
  });

  it('RNF-09 / CA-2, RF-09 / CA-16: durante o envio, "Salvar" fica carregando e "Cancelar" e Esc não fecham a janela', async () => {
    const envio = pendente();
    await carregada([EMPREGO, INCLUSAO]);
    categoriaService.atualizar.mockReturnValue(envio.promessa);
    const user = userEvent.setup();
    const janela = await editarCom(user, 'Emprego e renda');
    await waitFor(() => expect(categoriaService.atualizar).toHaveBeenCalledOnce());

    expect(within(janela).getByRole('button', { name: 'Salvar' })).toHaveAttribute('aria-busy', 'true');
    await user.click(within(janela).getByRole('button', { name: 'Cancelar' }));
    await user.keyboard('{Escape}');

    expect(screen.getByRole('dialog')).toBe(janela);
    await act(async () => envio.resolver({ ...EMPREGO, nome: 'Trabalho e renda' }));
  });
});

describe('AdminCategoriasPage, remover (UC-30)', () => {
  it('RF-09 / CA-6, CA-13: "Remover" abre a janela \'Remover a categoria "X"?\' com o Motivo obrigatório e a dica', async () => {
    await carregada();
    const user = userEvent.setup();

    const janela = await abrirRemocao(user, 'Inclusão digital');

    expect(campoMotivo(janela)).toBeRequired();
    expect(campoMotivo(janela)).toHaveAccessibleDescription(contem(DICA_MOTIVO));
    expect(within(janela).getByRole('button', { name: 'Cancelar' })).toBeInTheDocument();
  });

  it('RF-09 / CA-6, react-components regra 6, critério 13: a janela é a própria confirmação, com a pergunta, a consequência e "Remover categoria" no estilo destrutivo', async () => {
    await carregada([EDUCACAO, INCLUSAO]);
    const user = userEvent.setup();

    const janela = await abrirRemocao(user, 'Educação financeira');

    expect(janela).toHaveAccessibleName('Remover a categoria "Educação financeira"?');
    expect(within(janela).getByText(TEXTO_REMOVER)).toBeInTheDocument();
    expect(botaoRemover(janela)).toHaveAttribute('type', 'submit');
    expect(botaoRemover(janela).className).toMatch(/danger/);
    expect(within(janela).queryByRole('button', { name: /^(Confirmar|OK|Sim|Remover)$/ })).not.toBeInTheDocument();
    expect(within(janela).getByRole('button', { name: 'Cancelar' })).toBeInTheDocument();
    expect(screen.getAllByRole('dialog')).toHaveLength(1);
  });

  it('RF-09 / CA-6, CA-13, critério 13: ao abrir, o foco vai ao Motivo, nunca a "Remover categoria"; o Motivo tem autocapitalize="sentences"', async () => {
    await carregada();
    const user = userEvent.setup();

    const janela = await abrirRemocao(user, 'Inclusão digital');

    await waitFor(() => expect(campoMotivo(janela)).toHaveFocus());
    expect(botaoRemover(janela)).not.toHaveFocus();
    expect(campoMotivo(janela)).toHaveAttribute('autocapitalize', 'sentences');
  });

  it('RF-09 / CA-6, RNF-10 / CA-4, CA-8: removida, mas a lista não recarrega: o aviso aparece abaixo de "Nova categoria", junto do erro de carga, e o foco vai a "Tentar de novo"', async () => {
    categoriaService.listar.mockResolvedValueOnce(TRES).mockRejectedValue(erroApi(0, MSG_REDE));
    categoriaService.remover.mockResolvedValue(undefined);
    const user = userEvent.setup();
    renderizar();
    await screen.findAllByText('Inclusão digital');

    await removerCom(user, 'Inclusão digital');

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    const mensagem = await aviso(REMOVIDA('Inclusão digital'));
    expect(await screen.findByText(CARREGAR_FALHOU)).toBeInTheDocument();
    const tentar = screen.getByRole('button', { name: 'Tentar de novo' });
    expect(segue(screen.getByRole('button', { name: 'Nova categoria' }), mensagem)).toBe(true);
    expect(segue(mensagem, tentar)).toBe(true);
    await waitFor(() => expect(tentar).toHaveFocus());
  });

  it('RF-09 / CA-8: "Cancelar" e Esc fecham a janela sem nenhuma requisição de remoção, e a categoria continua na lista', async () => {
    await carregada();
    const user = userEvent.setup();

    let janela = await abrirRemocao(user, 'Inclusão digital');
    await user.type(campoMotivo(janela), MOTIVO_REMOVER);
    await user.click(within(janela).getByRole('button', { name: 'Cancelar' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    await waitFor(() => expect(botoes('Remover', 'Inclusão digital')).toContain(document.activeElement));

    janela = await abrirRemocao(user, 'Inclusão digital');
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());

    expect(categoriaService.remover).not.toHaveBeenCalled();
    expect(primeiro(screen.getAllByText('Inclusão digital'))).toBeInTheDocument();
    expect(categoriaService.listar).toHaveBeenCalledOnce();
  });

  it('RF-09 / CA-6: confirmar envia { motivo } para a categoria escolhida, pede a lista de novo e ela some', async () => {
    categoriaService.listar.mockResolvedValueOnce(TRES).mockResolvedValue([EMPREENDEDORISMO, JURIDICA]);
    categoriaService.remover.mockResolvedValue(undefined);
    const user = userEvent.setup();
    renderizar();
    await screen.findAllByText('Inclusão digital');

    await removerCom(user, 'Inclusão digital');

    await waitFor(() => expect(categoriaService.remover).toHaveBeenCalledOnce());
    expect(categoriaService.remover).toHaveBeenCalledWith(4, { motivo: MOTIVO_REMOVER });
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    await waitFor(() => expect(categoriaService.listar).toHaveBeenCalledTimes(2));
    await waitFor(() => expect(screen.queryAllByText('Inclusão digital')).toHaveLength(0));
  });

  it('RF-09 / CA-6, RNF-10 / CA-15: depois do 204, \'Categoria "X" removida.\' aparece no lugar da linha, com o foco no "Editar" do item seguinte', async () => {
    categoriaService.listar.mockResolvedValueOnce(TRES).mockResolvedValue([EMPREENDEDORISMO, JURIDICA]);
    categoriaService.remover.mockResolvedValue(undefined);
    const user = userEvent.setup();
    renderizar();
    await screen.findAllByText('Inclusão digital');

    await removerCom(user, 'Inclusão digital');

    const mensagem = await aviso(REMOVIDA('Inclusão digital'));
    expect(mensagem.closest('[role="status"]')).toHaveAttribute('aria-live', 'polite');
    await waitFor(() => expect(botoes('Editar', 'Orientação jurídica')).toContain(document.activeElement));
    expect(botoes('Editar', 'Empreendedorismo').some((botao) => segue(botao, mensagem))).toBe(true);
    expect(botoes('Editar', 'Orientação jurídica').some((botao) => segue(mensagem, botao))).toBe(true);
  });

  it('RF-09 / CA-6, RNF-10 / CA-4: removida a última da lista, o foco vai ao "Editar" da anterior', async () => {
    categoriaService.listar.mockResolvedValueOnce(TRES).mockResolvedValue([EMPREENDEDORISMO, INCLUSAO]);
    categoriaService.remover.mockResolvedValue(undefined);
    const user = userEvent.setup();
    renderizar();
    await screen.findAllByText('Orientação jurídica');

    await removerCom(user, 'Orientação jurídica');

    await aviso(REMOVIDA('Orientação jurídica'));
    await waitFor(() => expect(botoes('Editar', 'Inclusão digital')).toContain(document.activeElement));
  });

  it('RF-09 / CA-6, RNF-10 / CA-4: removida a única categoria, aparece a lista vazia e o foco vai a "Nova categoria"', async () => {
    categoriaService.listar.mockResolvedValueOnce([INCLUSAO]).mockResolvedValue([]);
    categoriaService.remover.mockResolvedValue(undefined);
    const user = userEvent.setup();
    renderizar();
    await screen.findAllByText('Inclusão digital');

    await removerCom(user, 'Inclusão digital');

    expect(await screen.findByText(VAZIA)).toBeInTheDocument();
    expect(await aviso(REMOVIDA('Inclusão digital'))).toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole('button', { name: 'Nova categoria' })).toHaveFocus());
  });

  it('RF-09 / CA-7: o 409 mostra o texto da categoria em uso num aviso com o foco e só "Fechar"; a categoria continua', async () => {
    await carregada();
    categoriaService.remover.mockRejectedValue(erroApi(409, EM_USO));
    const user = userEvent.setup();

    const janela = await removerCom(user, 'Inclusão digital');

    const alerta = await within(janela).findByRole('alert');
    expect(alerta).toHaveTextContent(EM_USO);
    expect(janela).toHaveAccessibleName(NAO_REMOVEU('Inclusão digital'));
    await waitFor(() => expect(alerta).toHaveFocus());
    expect(within(janela).getAllByRole('button')).toHaveLength(1);

    await user.click(within(janela).getByRole('button', { name: 'Fechar' }));

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(primeiro(screen.getAllByText('Inclusão digital'))).toBeInTheDocument();
    expect(categoriaService.remover).toHaveBeenCalledOnce();
    expect(screen.queryByText(REMOVIDA('Inclusão digital'))).not.toBeInTheDocument();
  });

  it('RF-09 / CA-9, CA-17: o 404 mostra \'A categoria "X" não existe mais...\' com o foco e só "Fechar"; ao fechar, a lista é pedida de novo e o foco vai ao título', async () => {
    categoriaService.listar.mockResolvedValueOnce([EDUCACAO, INCLUSAO]).mockResolvedValue([INCLUSAO]);
    categoriaService.remover.mockRejectedValue(erroApi(404, 'Categoria não encontrada.'));
    const user = userEvent.setup();
    renderizar();
    await screen.findAllByText('Educação financeira');

    const janela = await removerCom(user, 'Educação financeira');

    const alerta = await within(janela).findByRole('alert');
    expect(alerta).toHaveTextContent(SUMIU('Educação financeira'));
    expect(janela).toHaveAccessibleName(NAO_REMOVEU('Educação financeira'));
    await waitFor(() => expect(alerta).toHaveFocus());
    expect(within(janela).getAllByRole('button')).toHaveLength(1);

    await user.click(within(janela).getByRole('button', { name: 'Fechar' }));

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    await waitFor(() => expect(categoriaService.listar).toHaveBeenCalledTimes(2));
    await waitFor(() => expect(screen.queryAllByText('Educação financeira')).toHaveLength(0));
    await waitFor(() => expect(titulo()).toHaveFocus());
  });

  it('RF-09 / CA-11: o 400 da API em campos.motivo aparece junto ao Motivo, com o foco nele', async () => {
    await carregada();
    categoriaService.remover.mockRejectedValue(erroApi(400, 'Um ou mais campos estão inválidos.', { motivo: INFORME_MOTIVO }));
    const user = userEvent.setup();

    const janela = await removerCom(user, 'Inclusão digital');

    await waitFor(() => expect(campoMotivo(janela)).toHaveAccessibleDescription(contem(INFORME_MOTIVO)));
    await waitFor(() => expect(campoMotivo(janela)).toHaveFocus());
    expect(screen.getByRole('dialog')).toBe(janela);
  });

  it.each([
    ['vazio', '', INFORME_MOTIVO],
    ['só com espaços', '   ', INFORME_MOTIVO],
    ['"Mudança", com 7 caracteres', 'Mudança', TAMANHO_MOTIVO],
    ['com 501 caracteres', 'm'.repeat(501), TAMANHO_MOTIVO],
  ])('RS-17, RF-09 / CA-11: na janela de remover, motivo %s mostra o erro no campo e não chama a API', async (_caso, motivo, mensagem) => {
    await carregada();
    const user = userEvent.setup();
    const janela = await abrirRemocao(user, 'Inclusão digital');
    await user.click(campoMotivo(janela));
    if (motivo) await user.paste(motivo);

    await confirmarRemocao(user, janela);

    await waitFor(() => expect(campoMotivo(janela)).toHaveAccessibleDescription(contem(mensagem)));
    await waitFor(() => expect(campoMotivo(janela)).toHaveFocus());
    expect(categoriaService.remover).not.toHaveBeenCalled();
  });

  it('RNF-09 / CA-2: enquanto a remoção não termina, "Remover categoria" fica carregando, o clique duplo faz uma chamada só, e "Cancelar" e Esc não fecham a janela', async () => {
    const envio = pendente();
    await carregada();
    categoriaService.remover.mockReturnValue(envio.promessa);
    const user = userEvent.setup();
    const janela = await abrirRemocao(user, 'Inclusão digital');
    await user.type(campoMotivo(janela), MOTIVO_REMOVER);

    await user.dblClick(botaoRemover(janela));

    await waitFor(() => expect(botaoRemover(janela)).toHaveAttribute('aria-busy', 'true'));
    expect(categoriaService.remover).toHaveBeenCalledOnce();
    await user.click(within(janela).getByRole('button', { name: 'Cancelar' }));
    await user.keyboard('{Escape}');
    expect(screen.getByRole('dialog')).toBe(janela);
    await act(async () => envio.resolver(undefined));
  });

  it.each([
    ['falha de rede', erroApi(0, MSG_REDE)],
    ['erro 500', erroApi(500, 'Ocorreu um erro inesperado. Tente de novo mais tarde.')],
  ])('RNF-10 / CA-16: sem confirmação da remoção (%s), a janela diz para conferir na lista e a lista é pedida de novo', async (_caso, erro) => {
    await carregada();
    categoriaService.remover.mockRejectedValue(erro);
    const user = userEvent.setup();

    const janela = await removerCom(user, 'Inclusão digital');

    expect(await within(janela).findByText(SEM_CONFIRMACAO.remover)).toBeInTheDocument();
    await waitFor(() => expect(categoriaService.listar).toHaveBeenCalledTimes(2));
    expect(screen.getByRole('dialog')).toBe(janela);
    expect(screen.queryByText(REMOVIDA('Inclusão digital'))).not.toBeInTheDocument();
  });
});

describe('AdminCategoriasPage, envio sem confirmação com a lista que não recarrega', () => {
  it.each([
    ['editar', 'atualizar', (user) => editarCom(user, 'Inclusão digital')],
    ['remover', 'remover', (user) => removerCom(user, 'Inclusão digital')],
  ])('RF-09 / CA-16, RNF-10 / CA-4, CA-8: ao %s sem confirmação (falha de rede) e a lista não recarrega, fechar com "Cancelar" leva o foco a "Tentar de novo"', async (modo, metodo, enviar) => {
    categoriaService.listar.mockResolvedValueOnce(TRES).mockRejectedValue(erroApi(0, MSG_REDE));
    categoriaService[metodo].mockRejectedValue(erroApi(0, MSG_REDE));
    const user = userEvent.setup();
    renderizar();
    await screen.findAllByText('Inclusão digital');

    const janela = await enviar(user);

    expect(await within(janela).findByText(SEM_CONFIRMACAO[modo])).toBeInTheDocument();
    expect(await screen.findByText(CARREGAR_FALHOU)).toBeInTheDocument();
    await user.click(within(janela).getByRole('button', { name: 'Cancelar' }));

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    await waitFor(() => expect(screen.getByRole('button', { name: 'Tentar de novo' })).toHaveFocus());
  });
});
