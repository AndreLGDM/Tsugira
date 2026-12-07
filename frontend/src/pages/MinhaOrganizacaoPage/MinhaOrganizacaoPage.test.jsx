import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Link, Outlet, RouterProvider, createMemoryRouter } from 'react-router';

const usuarioService = vi.hoisted(() => ({ buscarEu: vi.fn(), cadastrarCidadao: vi.fn() }));
const authService = vi.hoisted(() => ({ entrar: vi.fn(), sair: vi.fn() }));
const organizacaoService = vi.hoisted(() => ({ buscarMinha: vi.fn(), atualizarMinha: vi.fn() }));
const apiClient = vi.hoisted(() => ({ aoReceber401: vi.fn(), get: vi.fn(), post: vi.fn(), put: vi.fn(), delete: vi.fn() }));
vi.mock('../../services/usuarioService', () => ({ default: usuarioService, ...usuarioService }));
vi.mock('../../services/authService', () => ({ default: authService, ...authService }));
vi.mock('../../services/organizacaoService', () => ({ default: organizacaoService, ...organizacaoService }));
vi.mock('../../services/apiClient', () => ({ default: apiClient, ...apiClient }));
// cidade pela lista do IBGE (UC-14): o CampoDeCidade pede a lista da UF a municipioService.listarPorUf; aqui, recortes das listas
const municipioService = vi.hoisted(() => ({ listarPorUf: vi.fn() }));
vi.mock('../../services/municipioService', () => ({ default: municipioService, ...municipioService }));
const MUNICIPIOS = {
  PE: [
    { codigo: 2611606, nome: 'Recife' },
    { codigo: 2609600, nome: 'Olinda' },
  ],
  SP: [{ codigo: 3550308, nome: 'São Paulo' }],
};

import SessaoProvider from '../../SessaoProvider';
import MinhaOrganizacaoPage from './MinhaOrganizacaoPage';

const TITULO = 'Minha organização';
const EM_ANALISE =
  'Sua organização está em análise. Você poderá publicar oportunidades depois que ela for aprovada. Acompanhe o resultado nesta página: não enviamos aviso por e-mail.';
const NAO_APROVADA =
  'Sua organização não foi aprovada. Veja o motivo abaixo, corrija os dados e salve para pedir uma nova análise. Se discordar do motivo, fale com a equipe pela página Ajuda.';
const MOTIVO = 'Descrição insuficiente para a análise.';
const NOME_BLOQUEADO = 'O nome não pode ser alterado depois da aprovação.';
// RF-07 / CA-3 (ajuste do /gate da fatia 2): o aviso fixo da nova análise diz também o que vem depois
const NOVA_ANALISE = 'Dados enviados para nova análise. Você poderá publicar oportunidades depois da aprovação.';
const ATUALIZADOS = 'Dados atualizados.';
const CARREGAR_FALHOU = 'Não foi possível carregar. Verifique sua conexão e tente de novo.';
const MANTIVEMOS = 'Mantivemos o que você tinha preenchido. Confira e envie de novo.';
const MSG_HTTP = 'Endereços com http:// não são aceitos. Use um que comece com https://.';
const MSG_LINK_INVALIDO = 'Digite um endereço válido, como https://exemplo.org.';

const erroApi = (status, mensagem, campos) => Object.assign(new Error(mensagem), { status, mensagem, campos });
const contem = (texto) => new RegExp(texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
// o texto pode estar dividido em mais de um elemento (o link "Ajuda" no meio): compara o texto do menor elemento que o contém
const textoCompleto = (texto) => (_conteudo, elemento) =>
  elemento.textContent.replace(/\s+/g, ' ').trim() === texto &&
  ![...elemento.children].some((filho) => filho.textContent.replace(/\s+/g, ' ').trim() === texto);
const depois = (a, b) => Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);

const RESPONSAVEL = { id: 5, nome: 'Maria Souza', email: 'maria@exemplo.com', dataNascimento: '1990-05-10', perfil: 'ORGANIZACAO', ativo: true };
const organizacao = (status, extra = {}) => ({
  id: 7,
  nome: 'Coletivo Travessia',
  descricao: 'Oficinas gratuitas de documentação e renda.',
  cidade: 'Recife',
  uf: 'PE',
  link: 'https://exemplo.org',
  status,
  motivoRejeicao: status === 'REJEITADA' ? MOTIVO : null,
  criadoEm: '2026-12-01T10:00:00',
  ...extra,
});

// rótulos iguais aos do cadastro de organização (UC-02, UC-14)
const campo = {
  nome: () => screen.getByLabelText(/^Nome da organização/),
  descricao: () => screen.getByLabelText(/^Descrição/),
  // cidade pela lista do IBGE (RF-07 / CA-8): a cidade é um combobox, e a UF, o select "Estado (UF)"
  cidade: () => screen.getByRole('combobox', { name: /^Cidade/ }),
  uf: () => screen.getByRole('combobox', { name: /^Estado \(UF\)/ }),
  link: () => screen.getByLabelText(/^Link/),
  salvar: () => screen.getByRole('button', { name: 'Salvar' }),
};

// a página é de formulário (AvisoDeSaida com useBlocker): roteador de dados, com uma outra tela para sair e voltar
let roteador;
function renderizar() {
  roteador = createMemoryRouter(
    [
      {
        element: (
          <SessaoProvider>
            <Outlet />
          </SessaoProvider>
        ),
        children: [
          { path: '/minha-organizacao', element: <MinhaOrganizacaoPage /> },
          { path: '/outra', element: <Link to="/minha-organizacao">Voltar para Minha organização</Link> },
          { path: '/ajuda', element: <h1>Ajuda</h1> },
        ],
      },
    ],
    { initialEntries: ['/minha-organizacao'] },
  );
  return render(<RouterProvider router={roteador} />);
}

// cidade pela lista do IBGE: um texto fora da lista carregada barra o envio na tela; para mudar a organização, outra cidade da lista
async function trocarCidade(user, nome) {
  await user.clear(campo.cidade());
  await user.type(campo.cidade(), nome);
}

async function aberta(status, extra) {
  organizacaoService.buscarMinha.mockResolvedValue(organizacao(status, extra));
  renderizar();
  await screen.findByDisplayValue('Coletivo Travessia');
}

beforeEach(() => {
  vi.resetAllMocks();
  usuarioService.buscarEu.mockResolvedValue(RESPONSAVEL);
  municipioService.listarPorUf.mockImplementation(async (uf) => {
    if (!MUNICIPIOS[uf]) throw erroApi(404, 'Ocorreu um erro inesperado. Tente de novo mais tarde.');
    return MUNICIPIOS[uf];
  });
});

describe('MinhaOrganizacaoPage', () => {
  it('RNF-10 / CA-8: enquanto a API não responde, mostra "Carregando..."', async () => {
    organizacaoService.buscarMinha.mockReturnValue(new Promise(() => {}));
    renderizar();

    expect(await screen.findByText('Carregando...')).toBeInTheDocument();
    expect(screen.queryByLabelText(/^Nome da organização/)).not.toBeInTheDocument();
  });

  it('RNF-10 / CA-8: com erro de rede, mostra a mensagem e "Tentar de novo", que refaz a chamada e mostra os dados', async () => {
    organizacaoService.buscarMinha.mockRejectedValueOnce(erroApi(0, 'Não foi possível conectar.')).mockResolvedValueOnce(organizacao('PENDENTE'));
    const user = userEvent.setup();
    renderizar();

    expect(await screen.findByText(CARREGAR_FALHOU)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Tentar de novo' }));

    expect(await screen.findByDisplayValue('Coletivo Travessia')).toBeInTheDocument();
    expect(organizacaoService.buscarMinha).toHaveBeenCalledTimes(2);
    expect(screen.queryByText(CARREGAR_FALHOU)).not.toBeInTheDocument();
  });

  it('RNF-10 / CA-14: o título da aba é "Minha organização · Tsugira"', async () => {
    await aberta('APROVADA');

    expect(screen.getByRole('heading', { level: 1, name: TITULO })).toBeInTheDocument();
    await waitFor(() => expect(document.title).toBe('Minha organização · Tsugira'));
    expect(document.querySelectorAll('title')).toHaveLength(1);
  });

  it('RF-07 / CA-1, RF-08 / CA-4, RF-11 / CA-9: rejeitada, mostra os dados, o status "Rejeitada", o aviso com o link "Ajuda" e o motivo logo abaixo', async () => {
    await aberta('REJEITADA');

    expect(campo.nome()).toHaveValue('Coletivo Travessia');
    expect(campo.descricao()).toHaveValue('Oficinas gratuitas de documentação e renda.');
    expect(campo.cidade()).toHaveValue('Recife');
    expect(campo.uf()).toHaveValue('PE');
    expect(campo.link()).toHaveValue('https://exemplo.org');
    expect(screen.getByText(/Rejeitada/)).toBeInTheDocument();

    const aviso = screen.getByText(textoCompleto(NAO_APROVADA));
    expect(within(aviso).getByRole('link', { name: 'Ajuda' })).toHaveAttribute('href', '/ajuda');
    const motivo = screen.getByText(contem(MOTIVO));
    expect(depois(aviso, motivo)).toBe(true);
    expect(screen.queryByText(EM_ANALISE)).not.toBeInTheDocument();
  });

  it('RF-11 / CA-9: pendente, mostra "Sua organização está em análise..." e o status "Pendente"', async () => {
    await aberta('PENDENTE');

    expect(screen.getByText(textoCompleto(EM_ANALISE))).toBeInTheDocument();
    expect(screen.getByText(/Pendente/)).toBeInTheDocument();
    expect(screen.queryByText(textoCompleto(NAO_APROVADA))).not.toBeInTheDocument();
  });

  it('RF-11 / CA-9: aprovada, não mostra aviso de organização não aprovada', async () => {
    await aberta('APROVADA');

    expect(screen.getByText(/Aprovada/)).toBeInTheDocument();
    expect(screen.queryByText(textoCompleto(EM_ANALISE))).not.toBeInTheDocument();
    expect(screen.queryByText(textoCompleto(NAO_APROVADA))).not.toBeInTheDocument();
  });

  it('RF-07 / CA-6, RS-35: aprovada, o campo do nome aparece bloqueado, com a explicação ligada a ele', async () => {
    await aberta('APROVADA');

    expect(campo.nome().disabled || campo.nome().readOnly).toBe(true);
    expect(campo.nome()).toHaveAccessibleDescription(contem(NOME_BLOQUEADO));
    // os demais campos continuam editáveis
    expect(campo.descricao()).toBeEnabled();
    expect(campo.descricao()).not.toHaveAttribute('readonly');
  });

  it.each(['PENDENTE', 'REJEITADA'])('RF-07 / CA-6: com a organização %s, o nome é editável', async (status) => {
    await aberta(status);

    expect(campo.nome()).toBeEnabled();
    expect(campo.nome()).not.toHaveAttribute('readonly');
    expect(screen.queryByText(NOME_BLOQUEADO)).not.toBeInTheDocument();
  });

  it('RF-07 / CA-2, RS-35: aprovada, alterar a descrição envia o mesmo nome e mostra "Dados atualizados."', async () => {
    organizacaoService.atualizarMinha.mockResolvedValue(organizacao('APROVADA', { descricao: 'Oficinas gratuitas de documentação, orientação e renda.' }));
    const user = userEvent.setup();
    await aberta('APROVADA');

    await user.clear(campo.descricao());
    await user.type(campo.descricao(), 'Oficinas gratuitas de documentação, orientação e renda.');
    await user.click(campo.salvar());

    expect(await screen.findByText(ATUALIZADOS)).toBeInTheDocument();
    expect(organizacaoService.atualizarMinha).toHaveBeenCalledOnce();
    expect(organizacaoService.atualizarMinha.mock.calls[0][0]).toEqual(
      expect.objectContaining({ nome: 'Coletivo Travessia', descricao: 'Oficinas gratuitas de documentação, orientação e renda.', cidade: 'Recife', uf: 'PE' }),
    );
  });

  it('RF-07 / CA-3, RS-15: rejeitada, salvar os dados corrigidos mostra "Dados enviados para nova análise. Você poderá publicar oportunidades depois da aprovação." e o status "Pendente"', async () => {
    organizacaoService.atualizarMinha.mockResolvedValue(organizacao('PENDENTE', { descricao: 'Oficinas gratuitas de documentos e de renda para adultos.' }));
    const user = userEvent.setup();
    await aberta('REJEITADA');

    await user.clear(campo.descricao());
    await user.type(campo.descricao(), 'Oficinas gratuitas de documentos e de renda para adultos.');
    // cenários da fatia 2 (RF-07 / CA-3): rejeitada, o botão se chama "Salvar e pedir nova análise"
    await user.click(screen.getByRole('button', { name: 'Salvar e pedir nova análise' }));

    expect(await screen.findByText(NOVA_ANALISE)).toBeInTheDocument();
    expect(screen.queryByText(ATUALIZADOS)).not.toBeInTheDocument();
    expect(screen.getByText(/Pendente/)).toBeInTheDocument();
    // o aviso de situação do topo diria a mesma coisa: fica fora enquanto o aviso da nova análise está na tela
    expect(screen.queryByText(textoCompleto(EM_ANALISE))).not.toBeInTheDocument();
  });

  it('RS-12, RF-07 / CA-5: pendente, salvar mostra "Dados atualizados." e o corpo não leva status, id nem dono', async () => {
    organizacaoService.atualizarMinha.mockResolvedValue(organizacao('PENDENTE', { nome: 'Coletivo Travessia Recife' }));
    const user = userEvent.setup();
    await aberta('PENDENTE');

    await user.type(campo.nome(), ' Recife');
    await user.click(campo.salvar());

    expect(await screen.findByText(ATUALIZADOS)).toBeInTheDocument();
    const corpo = organizacaoService.atualizarMinha.mock.calls[0][0];
    expect(corpo.nome).toBe('Coletivo Travessia Recife');
    ['status', 'id', 'usuarioId', 'motivoRejeicao', 'criadoEm'].forEach((chave) => expect(corpo).not.toHaveProperty(chave));
  });

  it('RS-17, RF-07 / CA-4: nome vazio mostra o erro no campo e não chama a API', async () => {
    const user = userEvent.setup();
    await aberta('PENDENTE');

    await user.clear(campo.nome());
    await user.click(campo.salvar());

    await waitFor(() => expect(campo.nome()).toHaveAccessibleDescription(/.+/));
    expect(organizacaoService.atualizarMinha).not.toHaveBeenCalled();
  });

  it('RS-17: o 400 da API em campos aparece junto a cada campo', async () => {
    organizacaoService.atualizarMinha.mockRejectedValue(
      erroApi(400, 'Um ou mais campos estão inválidos.', { descricao: 'Mensagem do servidor sobre a descrição.', cidade: 'Mensagem do servidor sobre a cidade.' }),
    );
    const user = userEvent.setup();
    await aberta('PENDENTE');

    await trocarCidade(user, 'Olinda');
    await user.click(campo.salvar());

    await waitFor(() => expect(campo.descricao()).toHaveAccessibleDescription(contem('Mensagem do servidor sobre a descrição.')));
    expect(campo.cidade()).toHaveAccessibleDescription(contem('Mensagem do servidor sobre a cidade.'));
  });

  it('RF-07 / CA-6, RS-35: o 400 da API em campos.nome mostra "O nome não pode ser alterado depois da aprovação." junto ao nome', async () => {
    organizacaoService.atualizarMinha.mockRejectedValue(erroApi(400, 'Um ou mais campos estão inválidos.', { nome: NOME_BLOQUEADO }));
    const user = userEvent.setup();
    await aberta('PENDENTE');

    await trocarCidade(user, 'Olinda');
    await user.click(campo.salvar());

    await waitFor(() => expect(campo.nome()).toHaveAccessibleDescription(contem(NOME_BLOQUEADO)));
    expect(campo.nome()).toHaveAttribute('aria-invalid', 'true');
  });

  it('RF-11 / CA-5, RS-21: o campo de link completa com https:// o endereço sem protocolo (exemplo.org), e o salvar envia o valor completado', async () => {
    organizacaoService.atualizarMinha.mockResolvedValue(organizacao('PENDENTE'));
    const user = userEvent.setup();
    await aberta('PENDENTE', { link: null });

    await user.type(campo.link(), 'exemplo.org');
    await user.tab();

    expect(campo.link()).toHaveValue('https://exemplo.org');
    await user.click(campo.salvar());

    await waitFor(() => expect(organizacaoService.atualizarMinha).toHaveBeenCalledOnce());
    expect(organizacaoService.atualizarMinha.mock.calls[0][0].link).toBe('https://exemplo.org');
  });

  it.each([
    ['http://exemplo.org', MSG_HTTP],
    ['javascript:alert(1)', MSG_LINK_INVALIDO],
  ])('RS-21, RS-17: o link recusado na tela (%s) não é completado nem enviado', async (digitado, mensagem) => {
    const user = userEvent.setup();
    await aberta('PENDENTE', { link: null });

    await user.type(campo.link(), digitado);
    await user.click(campo.salvar());

    await waitFor(() => expect(campo.link()).toHaveAccessibleDescription(contem(mensagem)));
    expect(campo.link()).toHaveValue(digitado);
    expect(organizacaoService.atualizarMinha).not.toHaveBeenCalled();
  });

  it('RNF-09 / CA-2: "Salvar" acionado duas vezes faz uma só chamada e fica desabilitado com aria-busy', async () => {
    organizacaoService.atualizarMinha.mockReturnValue(new Promise(() => {}));
    const user = userEvent.setup();
    await aberta('PENDENTE');

    await trocarCidade(user, 'Olinda');
    await user.dblClick(campo.salvar());

    await waitFor(() => expect(campo.salvar()).toHaveAttribute('aria-busy', 'true'));
    // Fase 7 (RNF-09, F7-17): o Button no carregando continua focável: aria-disabled no lugar do atributo disabled
    expect(campo.salvar()).toHaveAttribute('aria-disabled', 'true');
    expect(campo.salvar()).not.toHaveAttribute('disabled');
    await user.click(campo.salvar());
    expect(organizacaoService.atualizarMinha).toHaveBeenCalledOnce();
  });

  it('RNF-10 / CA-9: nome com autocomplete organization, cidade e UF com address-level2 e address-level1, link com url e descrição com off', async () => {
    await aberta('PENDENTE');

    expect(campo.nome()).toHaveAttribute('autocomplete', 'organization');
    expect(campo.descricao()).toHaveAttribute('autocomplete', 'off');
    expect(campo.cidade()).toHaveAttribute('autocomplete', 'address-level2');
    expect(campo.uf()).toHaveAttribute('autocomplete', 'address-level1');
    expect(campo.link()).toHaveAttribute('type', 'url');
    expect(campo.link()).toHaveAttribute('inputmode', 'url');
    expect(campo.link()).toHaveAttribute('autocomplete', 'url');
  });

  it('RS-20: nome, descrição e motivo vindos da API aparecem como texto, nunca como HTML', async () => {
    await aberta('REJEITADA', { motivoRejeicao: '<img src=x onerror="alert(1)"> Motivo com marcação.' });

    expect(screen.getByText(contem('<img src=x onerror="alert(1)"> Motivo com marcação.'))).toBeInTheDocument();
    expect(document.querySelector('img[src="x"]')).toBeNull();
  });

  it('RF-06 / CA-8: o 401 ao salvar guarda o que foi preenchido, e de volta à tela com a mesma conta o formulário vem preenchido, sem enviar nada', async () => {
    organizacaoService.atualizarMinha.mockRejectedValue(erroApi(401, 'Sessão inválida.'));
    const user = userEvent.setup();
    await aberta('PENDENTE');

    await user.clear(campo.descricao());
    await user.type(campo.descricao(), 'Descrição alterada antes de a sessão vencer.');
    await user.click(campo.salvar());
    await waitFor(() => expect(organizacaoService.atualizarMinha).toHaveBeenCalledOnce());

    // a ida ao login é do SessaoProvider; aqui a tela sai e volta com a mesma conta
    await act(() => roteador.navigate('/outra'));
    await act(() => roteador.navigate('/minha-organizacao'));

    expect(await screen.findByText(MANTIVEMOS)).toBeInTheDocument();
    await waitFor(() => expect(campo.descricao()).toHaveValue('Descrição alterada antes de a sessão vencer.'));
    expect(organizacaoService.atualizarMinha).toHaveBeenCalledOnce();
  });
});

// RNF-10 / CA-15: o sucesso passageiro vai num aviso que não recebe o foco; o que pede ação continua no Alert, com o foco
describe('MinhaOrganizacaoPage, aviso passageiro (RNF-10 / CA-15)', () => {
  afterEach(() => vi.useRealTimers());

  const avisoCom = (texto) => screen.getByText(texto).closest('[role="status"]');
  // o aviso é o elemento que reúne a mensagem, o botão "Fechar aviso" e a barra (classes.md, Toast)
  const focoForaDoAviso = (texto) => {
    const mensagem = avisoCom(texto);
    expect(mensagem).not.toHaveFocus();
    expect(mensagem.parentElement.contains(document.activeElement)).toBe(false);
  };

  async function salvarDescricao(user, descricao) {
    await user.clear(campo.descricao());
    await user.type(campo.descricao(), descricao);
    await user.click(campo.salvar());
  }

  // cenários da fatia 2: "Dados atualizados." tem 2 palavras e fica 3 s (2 s mais 1 s a cada 6 palavras, no mínimo 3 s)
  it('RNF-10 / CA-15: Dados atualizados. aparece num aviso passageiro, sem tirar o foco do lugar, e some no tempo calculado pelo texto', async () => {
    // o relógio simulado anda junto com o real, para o findBy e o userEvent funcionarem; os saltos são explícitos
    vi.useFakeTimers({ shouldAdvanceTime: true });
    organizacaoService.atualizarMinha.mockResolvedValue(organizacao('APROVADA', { descricao: 'Oficinas gratuitas de documentação, orientação e renda.' }));
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    await aberta('APROVADA');

    await salvarDescricao(user, 'Oficinas gratuitas de documentação, orientação e renda.');

    expect(await screen.findByText(ATUALIZADOS)).toBeInTheDocument();
    expect(avisoCom(ATUALIZADOS)).toHaveAttribute('aria-live', 'polite');
    expect(screen.getByRole('button', { name: 'Fechar aviso' })).toBeInTheDocument();
    focoForaDoAviso(ATUALIZADOS);

    act(() => vi.advanceTimersByTime(2900));
    expect(screen.getByText(ATUALIZADOS)).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(100));

    expect(screen.queryByText(ATUALIZADOS)).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Fechar aviso' })).not.toBeInTheDocument();
  });

  it('RNF-10 / CA-15: Fechar aviso fecha Dados atualizados. na hora e leva o foco ao título principal da tela', async () => {
    organizacaoService.atualizarMinha.mockResolvedValue(organizacao('APROVADA', { descricao: 'Oficinas gratuitas de documentação, orientação e renda.' }));
    const user = userEvent.setup();
    await aberta('APROVADA');
    await salvarDescricao(user, 'Oficinas gratuitas de documentação, orientação e renda.');
    await screen.findByText(ATUALIZADOS);

    await user.click(screen.getByRole('button', { name: 'Fechar aviso' }));

    expect(screen.queryByText(ATUALIZADOS)).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: TITULO })).toHaveFocus();
  });

  it('RNF-10 / CA-15, RF-06 / CA-8: o rascunho retomado e o erro que não é de um campo continuam no Alert, com o foco', async () => {
    organizacaoService.atualizarMinha
      .mockRejectedValueOnce(erroApi(500, 'Não foi possível salvar agora. Tente de novo em alguns minutos.'))
      .mockRejectedValueOnce(erroApi(401, 'Sessão inválida.'));
    const user = userEvent.setup();
    await aberta('PENDENTE');

    // erro que não é de um campo
    await salvarDescricao(user, 'Descrição alterada antes do erro do servidor.');
    const erro = await screen.findByRole('alert');
    expect(erro).toHaveTextContent('Não foi possível salvar agora. Tente de novo em alguns minutos.');
    await waitFor(() => expect(erro).toHaveFocus());
    expect(screen.queryByRole('button', { name: 'Fechar aviso' })).not.toBeInTheDocument();

    // rascunho retomado (RF-06 / CA-8)
    await salvarDescricao(user, 'Descrição alterada antes de a sessão vencer.');
    await waitFor(() => expect(organizacaoService.atualizarMinha).toHaveBeenCalledTimes(2));
    await act(() => roteador.navigate('/outra'));
    await act(() => roteador.navigate('/minha-organizacao'));

    // o texto fica num <span> dentro do Alert (ícone em coluna fixa); o foco vai ao Alert, o elemento com tabindex
    const mantivemos = (await screen.findByText(MANTIVEMOS)).closest('[tabindex="-1"]');
    await waitFor(() => expect(mantivemos).toHaveFocus());
    expect(screen.queryByRole('button', { name: 'Fechar aviso' })).not.toBeInTheDocument();
  });
});

// O jsdom não aplica a "focus fixup rule" do HTML: no navegador, o elemento com foco que fica desabilitado (o "Salvar" com
// aria-busy, RNF-09 / CA-2) perde o foco para o body. O observador reproduz isso, para o teste ver o que a pessoa vê.
function focoComoNoNavegador() {
  const observador = new MutationObserver((registros) => {
    if (registros.some((registro) => registro.oldValue === null && registro.target === document.activeElement)) document.activeElement.blur();
  });
  observador.observe(document.body, { subtree: true, attributeFilter: ['disabled'], attributeOldValue: true });
  return () => observador.disconnect();
}

// Correções do portão de qualidade da fatia 2
describe('MinhaOrganizacaoPage, portão da fatia 2', () => {
  const JANELA = /Sair sem salvar\?\s*O que você preencheu será perdido\./;

  it('RNF-10 / CA-8: "Carregando..." é anunciado por leitor de tela (role="status")', async () => {
    organizacaoService.buscarMinha.mockReturnValue(new Promise(() => {}));
    renderizar();

    const carregando = await screen.findByText('Carregando...');
    expect(carregando.closest('[role="status"]')).not.toBeNull();
  });

  it('RF-07 / CA-6, RS-35: aprovada, o nome é só leitura (readOnly, não desabilitado), sem "(obrigatório)", com a explicação ligada por aria-describedby', async () => {
    await aberta('APROVADA');

    const nome = campo.nome();
    expect(nome).toHaveAttribute('readonly');
    expect(nome).not.toBeDisabled();
    expect(nome.labels[0]).not.toHaveTextContent('(obrigatório)');
    expect(nome).not.toHaveAttribute('aria-required', 'true');
    const ids = (nome.getAttribute('aria-describedby') ?? '').split(' ').filter(Boolean);
    expect(ids.map((id) => document.getElementById(id)?.textContent ?? '').join(' ')).toContain(NOME_BLOQUEADO);
  });

  describe('foco depois de salvar (RNF-10 / CA-4, CA-15)', () => {
    let desligar;
    beforeEach(() => {
      desligar = focoComoNoNavegador();
    });
    afterEach(() => desligar());

    it('RNF-10 / CA-4, CA-15: depois de "Salvar" com sucesso, o foco não cai no body: fica em "Salvar"', async () => {
      organizacaoService.atualizarMinha.mockResolvedValue(organizacao('APROVADA', { descricao: 'Oficinas gratuitas de documentação, orientação e renda.' }));
      const user = userEvent.setup();
      await aberta('APROVADA');

      await user.clear(campo.descricao());
      await user.type(campo.descricao(), 'Oficinas gratuitas de documentação, orientação e renda.');
      await user.click(campo.salvar());

      expect(await screen.findByText(ATUALIZADOS)).toBeInTheDocument();
      await waitFor(() => expect(document.activeElement).not.toBe(document.body));
      expect(campo.salvar()).toHaveFocus();
    });
  });

  describe('validação ao sair do campo (RNF-10 / CA-13)', () => {
    it.each([
      ['nome', 'Nome da organização', 'X', 'a'],
      ['descricao', 'Descrição', 'curta', ' demais para a análise.'],
    ])('RNF-10 / CA-13: "%s" (%s) trocado por "%s" mostra a mensagem ao sair do campo; ficando válido enquanto digita, ela some', async (chave, _rotulo, invalido, complemento) => {
      const user = userEvent.setup();
      await aberta('PENDENTE');
      await user.clear(campo[chave]());
      await user.type(campo[chave](), invalido);

      await user.tab();

      await waitFor(() => expect(campo[chave]()).toHaveAttribute('aria-invalid', 'true'));
      expect(campo[chave]()).toHaveAccessibleDescription(/Erro:/);

      await user.type(campo[chave](), complemento);

      await waitFor(() => expect(campo[chave]()).not.toHaveAttribute('aria-invalid'));
      expect(campo[chave]()).not.toHaveAccessibleDescription(/Erro:/);
      expect(organizacaoService.atualizarMinha).not.toHaveBeenCalled();
    });

    // cidade pela lista do IBGE: a cidade sai da tabela acima, porque agora é conferida com a lista da UF (RF-07 / CA-8, RF-03 / CA-18)
    it('RNF-10 / CA-13, RF-07 / CA-8: "Cidade" trocada por "Reci", fora da lista de PE, mostra "Escolha uma cidade da lista." ao sair do campo; completando "Recife", ela some', async () => {
      const user = userEvent.setup();
      await aberta('PENDENTE');
      await trocarCidade(user, 'Reci');

      await user.tab();

      await waitFor(() => expect(campo.cidade()).toHaveAttribute('aria-invalid', 'true'));
      expect(campo.cidade()).toHaveAccessibleDescription(contem('Escolha uma cidade da lista.'));

      await user.type(campo.cidade(), 'fe');

      await waitFor(() => expect(campo.cidade()).not.toHaveAttribute('aria-invalid'));
      expect(campo.cidade()).not.toHaveAccessibleDescription(contem('Escolha uma cidade da lista.'));
      expect(organizacaoService.atualizarMinha).not.toHaveBeenCalled();
    });

    it('RNF-10 / CA-13: UF deixada vazia mostra a mensagem ao sair do campo; escolhendo um estado, ela some', async () => {
      const user = userEvent.setup();
      await aberta('PENDENTE');
      await user.selectOptions(campo.uf(), '');

      await user.tab();

      await waitFor(() => expect(campo.uf()).toHaveAttribute('aria-invalid', 'true'));
      expect(campo.uf()).toHaveAccessibleDescription(/Erro:/);

      await user.selectOptions(campo.uf(), 'PE');

      await waitFor(() => expect(campo.uf()).not.toHaveAttribute('aria-invalid'));
      expect(campo.uf()).not.toHaveAccessibleDescription(/Erro:/);
    });
  });

  describe('Cancelar (RNF-10 / CA-7)', () => {
    // como no cadastro: "Cancelar" volta à tela anterior do app
    async function abertaDepoisDeOutraTela() {
      organizacaoService.buscarMinha.mockResolvedValue(organizacao('PENDENTE'));
      roteador = createMemoryRouter(
        [
          {
            element: (
              <SessaoProvider>
                <Outlet />
              </SessaoProvider>
            ),
            children: [
              { path: '/', element: <h1>Tela anterior</h1> },
              { path: '/minha-organizacao', element: <MinhaOrganizacaoPage /> },
            ],
          },
        ],
        { initialEntries: ['/', '/minha-organizacao'], initialIndex: 1 },
      );
      render(<RouterProvider router={roteador} />);
      await screen.findByDisplayValue('Coletivo Travessia');
    }

    it('RNF-10 / CA-7: sem alteração, "Cancelar" volta à tela anterior direto', async () => {
      const user = userEvent.setup();
      await abertaDepoisDeOutraTela();

      await user.click(screen.getByRole('button', { name: 'Cancelar' }));

      expect(await screen.findByRole('heading', { name: 'Tela anterior' })).toBeInTheDocument();
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it('RNF-10 / CA-7: com um campo alterado, "Cancelar" abre "Sair sem salvar?"; "Continuar preenchendo" fecha e mantém os valores', async () => {
      const user = userEvent.setup();
      await abertaDepoisDeOutraTela();
      await user.type(campo.cidade(), ' e região');

      await user.click(screen.getByRole('button', { name: 'Cancelar' }));

      const dialogo = await screen.findByRole('dialog');
      expect(dialogo).toHaveTextContent(JANELA);
      await user.click(within(dialogo).getByRole('button', { name: 'Continuar preenchendo' }));

      await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
      expect(campo.cidade()).toHaveValue('Recife e região');
      expect(roteador.state.location.pathname).toBe('/minha-organizacao');
    });

    it('RNF-10 / CA-7: com um campo alterado, "Sair sem salvar" volta à tela anterior sem chamar a API', async () => {
      const user = userEvent.setup();
      await abertaDepoisDeOutraTela();
      await user.type(campo.cidade(), ' e região');

      await user.click(screen.getByRole('button', { name: 'Cancelar' }));
      await user.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Sair sem salvar' }));

      expect(await screen.findByRole('heading', { name: 'Tela anterior' })).toBeInTheDocument();
      expect(organizacaoService.atualizarMinha).not.toHaveBeenCalled();
    });
  });
});

// Terceira rodada do portão da fatia 2
describe('MinhaOrganizacaoPage, portão da fatia 2 (terceira rodada)', () => {
  // W3C ARIA22: o leitor de tela só anuncia mudança numa região viva que já estava na página; uma região que nasce junto com
  // o texto pode ficar muda. Por isso a mesma região role="status" fica no DOM (vazia fora do carregamento) e recebe o texto.
  it('RNF-10 / CA-8 (W3C ARIA22): a região role="status" continua na página depois do erro, vazia, e o mesmo nó recebe "Carregando..." em "Tentar de novo"', async () => {
    let falhar;
    organizacaoService.buscarMinha
      .mockReturnValueOnce(
        new Promise((_resolver, rejeitar) => {
          falhar = rejeitar;
        }),
      )
      .mockReturnValueOnce(new Promise(() => {}));
    const user = userEvent.setup();
    renderizar();

    const regiao = await screen.findByRole('status');
    expect(regiao).toHaveTextContent('Carregando...');
    await act(async () => falhar(erroApi(0, 'Não foi possível conectar.')));
    expect(await screen.findByText(CARREGAR_FALHOU)).toBeInTheDocument();

    expect(regiao).toBeInTheDocument();
    expect(regiao.textContent.trim()).toBe('');
    expect(screen.getByRole('status')).toBe(regiao);

    await user.click(screen.getByRole('button', { name: 'Tentar de novo' }));

    await waitFor(() => expect(regiao).toHaveTextContent('Carregando...'));
    expect(screen.getByText('Carregando...').closest('[role="status"]')).toBe(regiao);
  });

  it('RNF-10 / CA-8 (W3C ARIA22): depois de carregar os dados, a mesma região role="status" continua na página, vazia', async () => {
    let responder;
    organizacaoService.buscarMinha.mockReturnValueOnce(
      new Promise((resolver) => {
        responder = resolver;
      }),
    );
    renderizar();

    const regiao = await screen.findByRole('status');
    expect(regiao).toHaveTextContent('Carregando...');
    await act(async () => responder(organizacao('PENDENTE')));
    await screen.findByDisplayValue('Coletivo Travessia');

    expect(regiao).toBeInTheDocument();
    expect(regiao.textContent.trim()).toBe('');
    expect(screen.getByRole('status')).toBe(regiao);
  });
});

// Quarta rodada do portão da fatia 2
describe('MinhaOrganizacaoPage, portão da fatia 2 (quarta rodada)', () => {
  it('RS-17, RNF-10 / CA-13: o 400 da API em campos.cidade continua junto à Cidade, com aria-invalid, depois de focar o campo e sair dele sem mudar', async () => {
    organizacaoService.atualizarMinha.mockRejectedValue(erroApi(400, 'Um ou mais campos estão inválidos.', { cidade: 'Mensagem do servidor sobre a cidade.' }));
    const user = userEvent.setup();
    await aberta('PENDENTE');
    await trocarCidade(user, 'Olinda');
    await user.click(campo.salvar());
    await waitFor(() => expect(campo.cidade()).toHaveAccessibleDescription(contem('Mensagem do servidor sobre a cidade.')));

    await user.click(campo.cidade());
    await user.tab();

    expect(campo.cidade()).toHaveAccessibleDescription(contem('Mensagem do servidor sobre a cidade.'));
    expect(campo.cidade()).toHaveAttribute('aria-invalid', 'true');
  });

  it('RNF-10 / CA-4, CA-8: depois de "Tentar de novo" e de os dados chegarem, o foco não fica no body: vai ao título principal', async () => {
    organizacaoService.buscarMinha.mockRejectedValueOnce(erroApi(0, 'Não foi possível conectar.')).mockResolvedValueOnce(organizacao('PENDENTE'));
    const user = userEvent.setup();
    renderizar();
    await screen.findByText(CARREGAR_FALHOU);

    await user.click(screen.getByRole('button', { name: 'Tentar de novo' }));

    await screen.findByDisplayValue('Coletivo Travessia');
    await waitFor(() => expect(document.activeElement).not.toBe(document.body));
    expect(screen.getByRole('heading', { level: 1, name: TITULO })).toHaveFocus();
  });
});

// Quinta rodada do portão da fatia 2
describe('MinhaOrganizacaoPage, portão da fatia 2 (quinta rodada)', () => {
  it('RS-17, RNF-10 / CA-13, RS-21: o 400 da API em campos.link continua junto ao Link, com aria-invalid, depois de focar o campo e sair dele sem mudar (link válido para a tela)', async () => {
    organizacaoService.atualizarMinha.mockRejectedValue(erroApi(400, 'Um ou mais campos estão inválidos.', { link: 'Mensagem do servidor sobre o link.' }));
    const user = userEvent.setup();
    await aberta('PENDENTE');
    await user.clear(campo.link());
    await user.type(campo.link(), 'https://exemplo.org/projetos');
    await user.click(campo.salvar());
    await waitFor(() => expect(campo.link()).toHaveAccessibleDescription(contem('Mensagem do servidor sobre o link.')));

    await user.click(campo.link());
    await user.tab();

    expect(campo.link()).toHaveAccessibleDescription(contem('Mensagem do servidor sobre o link.'));
    expect(campo.link()).toHaveAttribute('aria-invalid', 'true');
  });

  it('RNF-10 / CA-4, CA-8: quando "Tentar de novo" falha outra vez, o foco vai ao novo "Tentar de novo", não ao body', async () => {
    organizacaoService.buscarMinha.mockRejectedValue(erroApi(0, 'Não foi possível conectar.'));
    const user = userEvent.setup();
    renderizar();
    await screen.findByText(CARREGAR_FALHOU);

    await user.click(screen.getByRole('button', { name: 'Tentar de novo' }));

    await waitFor(() => expect(organizacaoService.buscarMinha).toHaveBeenCalledTimes(2));
    expect(await screen.findByText(CARREGAR_FALHOU)).toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole('button', { name: 'Tentar de novo' })).toHaveFocus());
  });
});

// Cenários da fatia 2 (decisões do usuário em 2026-12-03; UC-14): o botão da organização rejeitada, a mensagem fixa da nova
// análise, o contador da descrição, a dica do link e o 409 da edição
describe('MinhaOrganizacaoPage, cenários da fatia 2', () => {
  afterEach(() => vi.useRealTimers());

  it('RF-07 / CA-3: com a organização rejeitada, o botão se chama Salvar e pedir nova análise; depois de salvar, Dados enviados para nova análise. Você poderá publicar oportunidades depois da aprovação. fica num aviso fixo logo abaixo do botão, com o foco, sem o aviso de situação do topo, e o botão volta a Salvar', async () => {
    // o relógio simulado anda junto com o real; o salto mostra que o aviso não fecha sozinho
    vi.useFakeTimers({ shouldAdvanceTime: true });
    organizacaoService.atualizarMinha.mockResolvedValue(organizacao('PENDENTE', { descricao: 'Oficinas gratuitas de documentos e de renda para adultos.' }));
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    await aberta('REJEITADA');

    const botao = screen.getByRole('button', { name: 'Salvar e pedir nova análise' });
    expect(screen.queryByRole('button', { name: 'Salvar' })).not.toBeInTheDocument();
    await user.clear(campo.descricao());
    await user.type(campo.descricao(), 'Oficinas gratuitas de documentos e de renda para adultos.');
    await user.click(botao);

    const mensagem = await screen.findByText(NOVA_ANALISE);
    // aviso fixo (Alert): recebe o foco, sem "Fechar aviso" nem fechamento automático
    const aviso = mensagem.closest('[tabindex="-1"]');
    expect(aviso).not.toBeNull();
    await waitFor(() => expect(aviso).toHaveFocus());
    expect(screen.queryByRole('button', { name: 'Fechar aviso' })).not.toBeInTheDocument();
    // o status passou a "Pendente" e o botão voltou a "Salvar"
    const salvar = screen.getByRole('button', { name: 'Salvar' });
    expect(screen.queryByRole('button', { name: 'Salvar e pedir nova análise' })).not.toBeInTheDocument();
    // logo abaixo do botão: no documento, o aviso vem depois dele, sem nenhum campo entre os dois
    expect(depois(salvar, aviso)).toBe(true);
    const camposEntre = [...document.querySelectorAll('input, textarea, select')].filter((elemento) => depois(salvar, elemento) && depois(elemento, aviso));
    expect(camposEntre).toHaveLength(0);
    // uma mensagem só: o aviso de situação do topo diria a mesma coisa
    expect(screen.queryByText(textoCompleto(EM_ANALISE))).not.toBeInTheDocument();
    act(() => vi.advanceTimersByTime(10000));
    expect(screen.getByText(NOVA_ANALISE)).toBeInTheDocument();
    expect(screen.queryByText(textoCompleto(EM_ANALISE))).not.toBeInTheDocument();
  });

  it.each(['PENDENTE', 'APROVADA'])('RF-07 / CA-3: com a organização %s, o botão se chama Salvar', async (status) => {
    await aberta(status);

    expect(screen.getByRole('button', { name: 'Salvar' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Salvar e pedir nova análise' })).not.toBeInTheDocument();
  });

  it('RF-03 / CA-11, CA-12: a edição do perfil mostra o contador da descrição e a dica do link', async () => {
    const user = userEvent.setup();
    await aberta('PENDENTE');
    const descricao = 'Oficinas gratuitas de documentação e renda.';

    expect(campo.descricao()).toHaveAccessibleDescription(contem(`${descricao.length} de 1000 caracteres (mínimo 20)`));
    expect(screen.getByText(contem(`${descricao.length} de 1000 caracteres (mínimo 20)`)).closest('[aria-live]')).toBeNull();

    await user.clear(campo.descricao());
    await user.type(campo.descricao(), 'Coletivo de costura');

    expect(campo.descricao()).toHaveAccessibleDescription(contem('19 de 1000 caracteres (mínimo 20)'));
    expect(campo.link()).toHaveAccessibleDescription(
      contem('Pode ser o site ou a página da organização numa rede social, como instagram.com/suaorganizacao. Se não tiver, deixe em branco.'),
    );
  });

  it('RS-15, RS-23: com o 409 da edição, mostra Os dados da organização mudaram. Confira de novo. e mantém o que foi preenchido', async () => {
    organizacaoService.atualizarMinha.mockRejectedValue(erroApi(409, 'Os dados da organização mudaram. Confira de novo.'));
    const user = userEvent.setup();
    await aberta('PENDENTE');
    await user.clear(campo.cidade());
    await user.type(campo.cidade(), 'Olinda');

    await user.click(campo.salvar());

    const erro = await screen.findByRole('alert');
    expect(erro).toHaveTextContent('Os dados da organização mudaram. Confira de novo.');
    await waitFor(() => expect(erro).toHaveFocus());
    expect(campo.cidade()).toHaveValue('Olinda');
    expect(screen.queryByRole('button', { name: 'Fechar aviso' })).not.toBeInTheDocument();
  });
});


// Fatia 6: CNPJ no perfil da organização (RF-07 / CA-7, RF-03 / CA-14, RS-52; UC-13, UC-14)
describe('MinhaOrganizacaoPage, CNPJ (fatia 6)', () => {
  const DICA_CNPJ = 'Coletivos e grupos sem CNPJ também podem se cadastrar. Se tiver, digite com ou sem pontos, barra e traço.';
  const CNPJ_INVALIDO = 'CNPJ inválido. Confira os números e as letras ou deixe o campo em branco.';
  const campoCnpj = () => screen.getByLabelText(/^CNPJ/);
  const semPontuacao = (valor) => String(valor ?? '').replace(/[\s./-]/g, '').toUpperCase();
  // o texto exato do aviso do selo não está no contrato (UC-14 só descreve o conteúdo): o teste confere que ele cita o selo
  const avisoDoSelo = () => screen.queryByText(/selo/i);

  it('RF-07 / CA-7: o campo "CNPJ (opcional)" mostra o CNPJ gravado formatado, com a dica do cadastro', async () => {
    await aberta('PENDENTE', { cnpj: '11222333000181' });

    expect(screen.getByLabelText(/^CNPJ \(opcional\)/)).toHaveValue('11.222.333/0001-81');
    expect(campoCnpj()).not.toBeRequired();
    expect(campoCnpj()).toHaveAccessibleDescription(expect.stringContaining(DICA_CNPJ));
  });

  it('RF-07 / CA-7: sem CNPJ gravado, o campo aparece vazio', async () => {
    await aberta('PENDENTE', { cnpj: null });

    expect(campoCnpj()).toHaveValue('');
  });

  it.each(['PENDENTE', 'APROVADA', 'REJEITADA'])('RF-07 / CA-7: o campo do CNPJ é editável com a organização %s', async (status) => {
    await aberta(status, { cnpj: '11222333000181' });

    expect(campoCnpj()).toBeEnabled();
    expect(campoCnpj()).not.toHaveAttribute('readonly');
  });

  it('RF-07 / CA-7, RS-52: aprovada, trocar por 12.ABC.345/01DE-35 envia o novo CNPJ e o status continua aprovado', async () => {
    organizacaoService.atualizarMinha.mockResolvedValue(organizacao('APROVADA', { cnpj: '12ABC34501DE35' }));
    const user = userEvent.setup();
    await aberta('APROVADA', { cnpj: '11222333000181' });

    await user.clear(campoCnpj());
    await user.type(campoCnpj(), '12.ABC.345/01DE-35');
    await user.click(campo.salvar());

    expect(await screen.findByText(ATUALIZADOS)).toBeInTheDocument();
    expect(semPontuacao(organizacaoService.atualizarMinha.mock.calls[0][0].cnpj)).toBe('12ABC34501DE35');
  });

  it('RF-07 / CA-7: apagar o campo e salvar envia a organização sem CNPJ', async () => {
    organizacaoService.atualizarMinha.mockResolvedValue(organizacao('PENDENTE', { cnpj: null }));
    const user = userEvent.setup();
    await aberta('PENDENTE', { cnpj: '11222333000181' });

    await user.clear(campoCnpj());
    await user.click(campo.salvar());

    expect(await screen.findByText(ATUALIZADOS)).toBeInTheDocument();
    expect(organizacaoService.atualizarMinha.mock.calls[0][0].cnpj ?? '').toBe('');
  });

  it('RF-07 / CA-7, RF-16 / CA-14: aprovada, mudar o CNPJ mostra junto do campo o aviso de que o selo sai; voltar ao gravado tira o aviso', async () => {
    const user = userEvent.setup();
    await aberta('APROVADA', { cnpj: '11222333000181' });
    expect(avisoDoSelo()).not.toBeInTheDocument();

    await user.clear(campoCnpj());
    await user.type(campoCnpj(), '12.ABC.345/01DE-35');

    const aviso = avisoDoSelo();
    expect(aviso).toBeInTheDocument();
    expect(depois(campoCnpj(), aviso)).toBe(true);
    expect(depois(aviso, campo.salvar())).toBe(true);

    await user.clear(campoCnpj());
    await user.type(campoCnpj(), '11.222.333/0001-81');
    expect(avisoDoSelo()).not.toBeInTheDocument();
  });

  it('RF-07 / CA-7: pendente, mudar o CNPJ não mostra o aviso do selo', async () => {
    const user = userEvent.setup();
    await aberta('PENDENTE', { cnpj: '11222333000181' });

    await user.clear(campoCnpj());
    await user.type(campoCnpj(), '12.ABC.345/01DE-35');

    expect(avisoDoSelo()).not.toBeInTheDocument();
  });

  it('RF-07 / CA-7, RS-17: com 11.222.333/0001-82, ao sair do campo, mostra a mensagem junto dele e salvar não chama a API', async () => {
    const user = userEvent.setup();
    await aberta('PENDENTE', { cnpj: null });

    await user.type(campoCnpj(), '11.222.333/0001-82');
    await user.tab();
    await waitFor(() => expect(campoCnpj()).toHaveAccessibleDescription(expect.stringContaining(CNPJ_INVALIDO)));
    await user.click(campo.salvar());

    expect(organizacaoService.atualizarMinha).not.toHaveBeenCalled();
  });

  it('RF-07 / CA-7, RS-16: o 400 em campos.cnpj aparece junto do campo "CNPJ"', async () => {
    organizacaoService.atualizarMinha.mockRejectedValue(erroApi(400, 'Dados inválidos.', { cnpj: CNPJ_INVALIDO }));
    const user = userEvent.setup();
    await aberta('PENDENTE', { cnpj: null });

    await user.type(campoCnpj(), '11222333000181');
    await user.click(campo.salvar());

    await waitFor(() => expect(campoCnpj()).toHaveAccessibleDescription(expect.stringContaining(CNPJ_INVALIDO)));
    expect(screen.queryByText(ATUALIZADOS)).not.toBeInTheDocument();
  });
});

// cidade pela lista do IBGE (RF-07 / CA-8, CA-9; UC-13, UC-14): a marca cidadeForaDaLista vem pronta do servidor; a tela só avisa
describe('MinhaOrganizacaoPage, cidade pela lista do IBGE (RF-07 / CA-8, CA-9)', () => {
  const ESCOLHA_DA_LISTA = 'Escolha uma cidade da lista.';
  const ALERTA_CIDADE = 'A cidade da sua organização não está na lista de cidades do IBGE. Escolha a cidade na lista e salve.';
  // /gate, rodada 1: junto do campo, só o fato; o que fazer fica no Alert do topo
  const AVISO_CAMPO = 'Cidade fora da lista do IBGE.';
  const NENHUMA =
    'Nenhuma cidade com esse nome nesse estado. Bairros e distritos não aparecem: escolha o município. No Distrito Federal, escolha Brasília.';
  const NAO_E_DE = 'Essa cidade não fica nesse estado. Escolha uma cidade da lista.';
  const SINALIZADA = { cidade: 'Recif', cidadeForaDaLista: true };
  const listaCarregada = () => waitFor(() => expect(municipioService.listarPorUf).toHaveBeenCalledWith('PE'));

  it('RF-07 / CA-8: o perfil abre com "Pernambuco (PE)" e "Recife", com "Estado (UF)" antes de "Cidade", e pede a lista de PE ao abrir', async () => {
    await aberta('APROVADA', { cidadeForaDaLista: false });

    await listaCarregada();
    expect(campo.uf()).toHaveValue('PE');
    expect(campo.uf().selectedOptions[0]).toHaveTextContent('Pernambuco (PE)');
    expect(campo.cidade()).toHaveValue('Recife');
    expect(depois(campo.uf(), campo.cidade())).toBe(true);
  });

  it('RF-07 / CA-8, RS-12: salvar com "Olinda" envia cidade "Olinda" e uf "PE", sem código nem marca no corpo', async () => {
    organizacaoService.atualizarMinha.mockResolvedValue(organizacao('APROVADA', { cidade: 'Olinda', cidadeForaDaLista: false }));
    const user = userEvent.setup();
    await aberta('APROVADA', { cidadeForaDaLista: false });
    await listaCarregada();

    await trocarCidade(user, 'Olinda');
    await user.click(campo.salvar());

    await waitFor(() => expect(organizacaoService.atualizarMinha).toHaveBeenCalledOnce());
    const corpo = organizacaoService.atualizarMinha.mock.calls[0][0];
    expect(corpo).toEqual(expect.objectContaining({ cidade: 'Olinda', uf: 'PE' }));
    for (const campoDeMais of ['codigoIbge', 'codigo_ibge', 'municipio', 'cidadeForaDaLista', 'naLista']) expect(corpo).not.toHaveProperty(campoDeMais);
  });

  // /gate, rodada 1: sem nenhuma sugestão, o erro do envio é a mensagem de bairros e distritos, não "Escolha uma cidade da lista."
  it('RF-07 / CA-8, RS-17: "Ceilândia" com PE, ao salvar, mostra como erro a mensagem de bairros e distritos junto do campo, e a API não é chamada', async () => {
    const user = userEvent.setup();
    await aberta('APROVADA', { cidadeForaDaLista: false });
    await listaCarregada();

    await trocarCidade(user, 'Ceilândia');
    await user.click(campo.salvar());

    await waitFor(() => expect(campo.cidade()).toHaveAccessibleDescription(contem(NENHUMA)));
    expect(campo.cidade()).toHaveAttribute('aria-invalid', 'true');
    expect(organizacaoService.atualizarMinha).not.toHaveBeenCalled();
  });

  it('RF-07 / CA-8, RS-17: com a UF trocada para SP mantendo "Recife", mostra "Essa cidade não fica nesse estado. Escolha uma cidade da lista." e salvar não chama a API', async () => {
    const user = userEvent.setup();
    await aberta('APROVADA', { cidadeForaDaLista: false });
    await listaCarregada();

    await user.selectOptions(campo.uf(), 'SP');

    await waitFor(() => expect(campo.cidade()).toHaveAccessibleDescription(contem(NAO_E_DE)));
    expect(campo.cidade()).toHaveValue('Recife');
    await user.click(campo.salvar());
    await waitFor(() => expect(campo.cidade()).toHaveAccessibleDescription(contem(ESCOLHA_DA_LISTA)));
    expect(organizacaoService.atualizarMinha).not.toHaveBeenCalled();
  });

  it('RF-07 / CA-9: com cidadeForaDaLista, mostra o aviso fixo completo abaixo dos avisos de situação e, junto do campo, só "Cidade fora da lista do IBGE.", com o texto gravado', async () => {
    await aberta('PENDENTE', SINALIZADA);
    await listaCarregada();

    const alerta = screen.getByText(ALERTA_CIDADE);
    expect(alerta.closest('[role="alert"], [role="status"]')).not.toBeNull();
    expect(depois(screen.getByText(contem('Sua organização está em análise.')), alerta)).toBe(true);
    await waitFor(() => expect(campo.cidade()).toHaveAccessibleDescription(contem(AVISO_CAMPO)));
    expect(campo.cidade()).not.toHaveAccessibleDescription(contem(ESCOLHA_DA_LISTA));
    expect(campo.cidade()).not.toHaveAttribute('aria-invalid', 'true');
    expect(campo.cidade()).toHaveValue('Recif');
    expect(campo.uf()).toHaveValue('PE');
  });

  it('RF-07 / CA-8, RS-17: sinalizada, trocar a UF para SP mostra o erro da troca de estado e barra o envio; voltar para PE, o valor carregado, tira o erro do campo', async () => {
    const user = userEvent.setup();
    await aberta('PENDENTE', SINALIZADA);
    await listaCarregada();

    await user.selectOptions(campo.uf(), 'SP');
    await waitFor(() => expect(campo.cidade()).toHaveAccessibleDescription(contem(NAO_E_DE)));
    await user.click(campo.salvar());
    await waitFor(() => expect(campo.cidade()).toHaveAttribute('aria-invalid', 'true'));
    expect(organizacaoService.atualizarMinha).not.toHaveBeenCalled();

    await user.selectOptions(campo.uf(), 'PE');

    await waitFor(() => expect(campo.cidade()).not.toHaveAttribute('aria-invalid', 'true'));
    expect(campo.cidade()).not.toHaveAccessibleDescription(contem(NAO_E_DE));
    expect(campo.cidade()).toHaveAccessibleDescription(contem(AVISO_CAMPO));
    expect(campo.cidade()).toHaveValue('Recif');
  });

  it.each([
    ['sinalizada', SINALIZADA],
    ['com código', { cidadeForaDaLista: false }],
  ])('RF-07 / CA-9: organização %s, sair da tela sem mexer em nada não pergunta "Sair sem salvar?" (a lista que chega não conta como alteração)', async (_caso, extra) => {
    await aberta('PENDENTE', extra);
    await listaCarregada();

    await act(() => roteador.navigate('/outra'));

    expect(await screen.findByRole('link', { name: 'Voltar para Minha organização' })).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('RF-07 / CA-9: depois de salvar com uma cidade da lista, o aviso fixo e o aviso junto do campo somem', async () => {
    organizacaoService.atualizarMinha.mockResolvedValue(organizacao('PENDENTE', { cidade: 'Recife', cidadeForaDaLista: false }));
    const user = userEvent.setup();
    await aberta('PENDENTE', SINALIZADA);
    await listaCarregada();

    await trocarCidade(user, 'Recife');
    await user.click(campo.salvar());

    await waitFor(() => expect(organizacaoService.atualizarMinha).toHaveBeenCalledOnce());
    expect(organizacaoService.atualizarMinha.mock.calls[0][0]).toEqual(expect.objectContaining({ cidade: 'Recife', uf: 'PE' }));
    await waitFor(() => expect(screen.queryByText(ALERTA_CIDADE)).not.toBeInTheDocument());
    expect(campo.cidade()).not.toHaveAccessibleDescription(contem(AVISO_CAMPO));
  });

  it('RF-07 / CA-9: com cidadeForaDaLista falso, nenhum dos dois avisos aparece, e nenhum texto diz que a cidade foi verificada', async () => {
    await aberta('APROVADA', { cidadeForaDaLista: false });
    await listaCarregada();

    expect(screen.queryByText(ALERTA_CIDADE)).not.toBeInTheDocument();
    expect(campo.cidade()).not.toHaveAccessibleDescription(contem(AVISO_CAMPO));
    expect(document.body.textContent).not.toMatch(/cidade[^.]*verificad/i);
  });
});

// decisão A (RF-07 / CA-8): a página só barra pelo naLista falso quando a cidade ou a UF mudaram em relação ao que foi carregado; o dado
// antigo sem mudança é enviado, e quem decide é o servidor
describe('MinhaOrganizacaoPage, dado antigo sem mudança (RF-07 / CA-8, decisão A)', () => {
  const ESCOLHA_DA_LISTA = 'Escolha uma cidade da lista.';
  const SINALIZADA = { cidade: 'Recif', cidadeForaDaLista: true };
  const NOVA_DESCRICAO = 'Oficinas gratuitas de documentação, orientação e renda.';
  const NENHUMA =
    'Nenhuma cidade com esse nome nesse estado. Bairros e distritos não aparecem: escolha o município. No Distrito Federal, escolha Brasília.';

  it('RF-07 / CA-8: sinalizada com "Recif"/PE, salvar só a descrição envia "Recif" e PE, sem "Escolha uma cidade da lista."', async () => {
    organizacaoService.atualizarMinha.mockResolvedValue(organizacao('PENDENTE', { ...SINALIZADA, descricao: NOVA_DESCRICAO }));
    const user = userEvent.setup();
    await aberta('PENDENTE', SINALIZADA);
    await waitFor(() => expect(municipioService.listarPorUf).toHaveBeenCalledWith('PE'));

    await user.clear(campo.descricao());
    await user.type(campo.descricao(), NOVA_DESCRICAO);
    await user.click(campo.salvar());

    await waitFor(() => expect(organizacaoService.atualizarMinha).toHaveBeenCalledOnce());
    expect(organizacaoService.atualizarMinha.mock.calls[0][0]).toEqual(expect.objectContaining({ cidade: 'Recif', uf: 'PE', descricao: NOVA_DESCRICAO }));
    // o aviso do dado antigo (RF-07 / CA-9) continua junto do campo; o que não pode haver é erro, nem pelo atributo nem pelo texto
    expect(campo.cidade()).not.toHaveAttribute('aria-invalid', 'true');
    expect(campo.cidade()).not.toHaveAccessibleDescription(contem(ESCOLHA_DA_LISTA));
  });

  // /gate, rodada 1: "mudou" se compara pela chave (sem acento, maiúscula, espaço nem pontuação), como o servidor (critério 14)
  it.each([
    ['com espaço no fim', 'Recif '],
    ['em maiúsculas', 'RECIF'],
  ])('RF-07 / CA-8: sinalizada com "Recif"/PE, a cidade redigitada %s ("%s") tem a mesma chave: salva sem erro no campo', async (_caso, texto) => {
    organizacaoService.atualizarMinha.mockResolvedValue(organizacao('PENDENTE', SINALIZADA));
    const user = userEvent.setup();
    await aberta('PENDENTE', SINALIZADA);
    await waitFor(() => expect(municipioService.listarPorUf).toHaveBeenCalledWith('PE'));

    await user.clear(campo.cidade());
    await user.type(campo.cidade(), texto);
    await user.click(campo.salvar());

    await waitFor(() => expect(organizacaoService.atualizarMinha).toHaveBeenCalledOnce());
    expect(organizacaoService.atualizarMinha.mock.calls[0][0]).toEqual(expect.objectContaining({ uf: 'PE' }));
    expect(campo.cidade()).not.toHaveAttribute('aria-invalid', 'true');
    expect(campo.cidade()).not.toHaveAccessibleDescription(contem(ESCOLHA_DA_LISTA));
  });

  it('RF-07 / CA-8, RS-17: sinalizada, mudar a cidade para "Ceilândia" continua barrado com a mensagem de bairros e distritos como erro, sem chamar a API', async () => {
    const user = userEvent.setup();
    await aberta('PENDENTE', SINALIZADA);
    await waitFor(() => expect(municipioService.listarPorUf).toHaveBeenCalledWith('PE'));

    await trocarCidade(user, 'Ceilândia');
    await user.click(campo.salvar());

    await waitFor(() => expect(campo.cidade()).toHaveAccessibleDescription(contem(NENHUMA)));
    expect(campo.cidade()).toHaveAttribute('aria-invalid', 'true');
    expect(organizacaoService.atualizarMinha).not.toHaveBeenCalled();
  });
});

// etapa acesso-e-ajuda (P3 do PR #39 e item 8): o que é informação ou dado antigo, junto do campo, é dica neutra (RNF-10 / CA-20): a do selo que
// sai ao trocar o CNPJ (RF-07 / CA-7) e a da cidade fora da lista (RF-07 / CA-9). No Vitest o CSS Module vira "_nome_hash": as classes de alerta do
// FormField são as de erro, aviso e balão.
describe('MinhaOrganizacaoPage, dica neutra (RNF-10 / CA-20)', () => {
  const SELO = 'Se você trocar o CNPJ, o selo "CNPJ verificado" sai das suas oportunidades até a equipe conferir de novo.';
  const FORA_DA_LISTA = 'Cidade fora da lista do IBGE.';
  const campoCnpj = () => screen.getByLabelText(/^CNPJ/);
  const temClasseDeAlerta = (elemento) => elemento.className.split(/\s+/).some((classe) => /^_(erro|aviso|balao)_/.test(classe));
  // o elemento da descrição do campo (aria-describedby) que tem o texto
  const descricaoCom = (elemento, texto) =>
    (elemento.getAttribute('aria-describedby') ?? '')
      .split(' ')
      .map((id) => document.getElementById(id))
      .find((parte) => parte?.textContent.includes(texto));
  function esperarDicaNeutra(elemento, texto) {
    const dica = descricaoCom(elemento, texto);
    expect(dica, `"${texto}" não está na descrição do campo`).toBeTruthy();
    expect(dica.querySelector('svg')).toBeNull();
    expect(temClasseDeAlerta(dica)).toBe(false);
    expect(dica).not.toHaveTextContent('Erro:');
    expect(elemento).not.toHaveAttribute('aria-invalid', 'true');
  }

  it('RNF-10 / CA-20, RF-07 / CA-7: aprovada, trocar o CNPJ mostra junto do campo a dica do selo, neutra: sem o ícone de alerta, sem a classe de alerta e sem aria-invalid', async () => {
    const user = userEvent.setup();
    await aberta('APROVADA', { cnpj: '11222333000181' });

    await user.clear(campoCnpj());
    await user.type(campoCnpj(), '12.ABC.345/01DE-35');

    await waitFor(() => expect(campoCnpj()).toHaveAccessibleDescription(contem(SELO)));
    esperarDicaNeutra(campoCnpj(), SELO);
  });

  it('RNF-10 / CA-20, RF-07 / CA-9: com a cidade fora da lista, "Cidade fora da lista do IBGE." junto do campo é dica neutra', async () => {
    await aberta('PENDENTE', { cidade: 'Recif', cidadeForaDaLista: true });
    await waitFor(() => expect(municipioService.listarPorUf).toHaveBeenCalledWith('PE'));

    await waitFor(() => expect(campo.cidade()).toHaveAccessibleDescription(contem(FORA_DA_LISTA)));
    esperarDicaNeutra(campo.cidade(), FORA_DA_LISTA);
  });
});

// /gate da etapa acesso-e-ajuda, rodada 1 (WCAG 4.1.3; NBR 17225): a dica do selo aparece com a troca do CNPJ e continua anunciada, numa região
// viva que já estava na página antes da troca (W3C ARIA22), e numa só
describe('MinhaOrganizacaoPage, dica do selo anunciada (RNF-10 / CA-20, RF-07 / CA-7)', () => {
  const SELO = 'Se você trocar o CNPJ, o selo "CNPJ verificado" sai das suas oportunidades até a equipe conferir de novo.';
  const campoCnpj = () => screen.getByLabelText(/^CNPJ/);
  const regioesVivas = () => [...document.querySelectorAll('[aria-live="polite"], [aria-live="assertive"], [role="status"], [role="alert"]')];

  it('RNF-10 / CA-20, RF-07 / CA-7: aprovada, ao trocar o CNPJ, a dica do selo entra numa região viva que já existia antes da troca, e numa só', async () => {
    const user = userEvent.setup();
    await aberta('APROVADA', { cnpj: '11222333000181' });
    expect(screen.queryByText(contem(SELO))).not.toBeInTheDocument();
    const antes = regioesVivas();

    await user.clear(campoCnpj());
    await user.type(campoCnpj(), '12.ABC.345/01DE-35');

    await waitFor(() => expect(campoCnpj()).toHaveAccessibleDescription(contem(SELO)));
    const comOTexto = regioesVivas().filter((regiao) => regiao.textContent.includes(SELO));
    expect(comOTexto, 'a dica do selo não está numa região viva, ou está em mais de uma').toHaveLength(1);
    expect(antes, 'a região viva da dica não existia antes da troca').toContain(comOTexto[0]);
    expect(campoCnpj()).not.toHaveAttribute('aria-invalid', 'true');
  });
});

// Fase 6 (item 5 de cenarios/fase-6.md): resumo de erros no envio (RNF-10 / CA-21, CA-4; RS-17; UC-14)
describe('MinhaOrganizacaoPage, resumo de erros (Fase 6; RNF-10 / CA-21)', () => {
  const resumo = () => screen.queryByRole('group', { name: /^Corrija \d+ campos? para continuar\.$/ });
  const linksDoResumo = () => within(resumo()).getAllByRole('link').map((link) => link.textContent.trim());

  it('RNF-10 / CA-21: em análise, nome e descrição vazios não chamam a API e mostram "Corrija 2 campos para continuar.", com o foco no aviso', async () => {
    const user = userEvent.setup();
    await aberta('PENDENTE');

    await user.clear(campo.nome());
    await user.clear(campo.descricao());
    await user.click(campo.salvar());

    await waitFor(() => expect(resumo()).toHaveFocus());
    expect(resumo()).toHaveAccessibleName('Corrija 2 campos para continuar.');
    expect(linksDoResumo()).toEqual(['Nome da organização', 'Descrição']);
    expect(campo.salvar().closest('form')).toContainElement(resumo());
    expect(depois(resumo(), campo.nome())).toBe(true);
    expect(organizacaoService.atualizarMinha).not.toHaveBeenCalled();

    await user.click(within(resumo()).getByRole('link', { name: 'Descrição' }));
    expect(campo.descricao()).toHaveFocus();
    expect(roteador.state.location.pathname).toBe('/minha-organizacao');
  });

  it('RNF-10 / CA-21: ao corrigir um dos dois, o texto cai para "Corrija 1 campo para continuar." sem mover o foco', async () => {
    const user = userEvent.setup();
    await aberta('PENDENTE');
    await user.clear(campo.nome());
    await user.clear(campo.descricao());
    await user.click(campo.salvar());
    await waitFor(() => expect(resumo()).toHaveFocus());

    await user.type(campo.nome(), 'Coletivo Travessia');

    await waitFor(() => expect(resumo()).toHaveAccessibleName('Corrija 1 campo para continuar.'));
    expect(linksDoResumo()).toEqual(['Descrição']);
    expect(campo.nome()).toHaveFocus();
  });

  it('RNF-10 / CA-21, CA-4: com um só campo com erro, não há resumo e o foco vai para o campo', async () => {
    const user = userEvent.setup();
    await aberta('PENDENTE');

    await user.clear(campo.descricao());
    await user.click(campo.salvar());

    await waitFor(() => expect(campo.descricao()).toHaveFocus());
    expect(resumo()).not.toBeInTheDocument();
  });

  it('RNF-10 / CA-21, RS-17: o 400 da API com campos em descrição e UF entra no resumo; a chave sem campo na tela fica de fora', async () => {
    organizacaoService.atualizarMinha.mockRejectedValue(
      erroApi(400, 'Um ou mais campos estão inválidos.', {
        descricao: 'Mensagem do servidor sobre a descrição.',
        uf: 'Mensagem do servidor sobre a UF.',
        status: 'Mensagem do servidor sobre um campo que a tela não tem.',
      }),
    );
    const user = userEvent.setup();
    await aberta('PENDENTE');

    await user.clear(campo.descricao());
    await user.type(campo.descricao(), 'Oficinas gratuitas de documentação, renda e leitura.');
    await user.click(campo.salvar());

    await waitFor(() => expect(resumo()).toHaveFocus());
    expect(resumo()).toHaveAccessibleName('Corrija 2 campos para continuar.');
    expect(linksDoResumo()).toEqual(['Descrição', 'Estado (UF)']);
    expect(resumo().textContent).not.toContain('status');
  });
});
