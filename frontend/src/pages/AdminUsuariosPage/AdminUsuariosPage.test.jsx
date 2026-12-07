import { act, cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RouterProvider, createMemoryRouter } from 'react-router';

const usuarioService = vi.hoisted(() => ({ buscarEu: vi.fn(), listar: vi.fn(), alterarSituacao: vi.fn() }));
vi.mock('../../services/usuarioService', () => ({ default: usuarioService, ...usuarioService }));
// RF-25 / CA-10: a página compara o id de cada item com o do ADMIN da sessão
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

import AdminUsuariosPage from './AdminUsuariosPage';

const CARREGAR_FALHOU = 'Não foi possível carregar. Verifique sua conexão e tente de novo.';
const SUA_CONTA = 'Esta é a sua conta.';
// RF-25 / CA-7 (janela revista na fatia 6): uma única janela, que é a própria confirmação, com o motivo dentro dela
const TITULO_JANELA = (nome) => `Desativar a conta de "${nome}"?`;
// RF-25 / CA-7: "A pessoa" no lugar de "Ela" (1ª rodada do /gate da fatia 6), porque a conta pode ser de uma organização
const CONSEQUENCIA = 'A pessoa não vai conseguir entrar até a conta ser reativada.';
const TEXTO_ORGANIZACAO = 'As oportunidades desta organização continuam publicadas. Para tirá-las do ar, rejeite a organização.';
const DICA_MOTIVO = 'Fica registrado no histórico da conta. De 10 a 500 caracteres.';
const INFORME = 'Informe o motivo.';
const TAMANHO = 'O motivo deve ter de 10 a 500 caracteres.';
const MOTIVO = 'Publicou pedido de pagamento em nome de outra organização.';
const DESATIVADA = (nome) => `Conta de '${nome}' desativada.`;
const REATIVADA = (nome) => `Conta de '${nome}' reativada.`;
const FALHA_DESATIVAR = (nome) => `Não foi possível desativar a conta de '${nome}'. Verifique sua conexão e tente de novo.`;

const erroApi = (status, mensagem, campos) => Object.assign(new Error(mensagem), { status, mensagem, campos });
const textoDe = (elemento) => elemento.textContent.replace(/\s+/g, ' ').trim();

// UsuarioResumoResponse (UC-31): id, nome, e-mail, perfil e situação; sem senha e sem data de nascimento (RS-22)
const resumo = (id, nome, email, perfil = 'CIDADAO', ativo = true) => ({ id, nome, email, perfil, ativo });
const CARLA = resumo(9, 'Carla Mendes', 'carla@tsugira.exemplo', 'ADMIN');
const MARIA = resumo(3, 'Maria Souza', 'maria@exemplo.com');
const JOAO = resumo(4, 'João Lima', 'joao@exemplo.com', 'CIDADAO', false);
const ANA = resumo(5, 'Ana Lima', 'ana@exemplo.com', 'ORGANIZACAO');
const pagina = (conteudo, { numero = 0, totalPaginas = conteudo.length ? 1 : 0, totalElementos = conteudo.length } = {}) => ({
  conteudo,
  pagina: numero,
  tamanho: 20,
  totalElementos,
  totalPaginas,
});

// a lista pode ter tabela e cartões ao mesmo tempo (o jsdom não aplica CSS): os testes procuram o item pelo e-mail
const itens = (email) =>
  screen
    .getAllByText(email, { exact: false })
    .map((elemento) => elemento.closest('li, tr, article'))
    .filter(Boolean);
const item = (email) => itens(email)[0];
const botaoDo = (email, rotulo) => within(item(email)).getByRole('button', { name: new RegExp(`^${rotulo}`) });
// "logo abaixo do item": dentro dele ou no elemento seguinte (RF-25 / CA-9, critério 1)
const juntoDe = (email, elemento) => itens(email).some((i) => i.contains(elemento) || i.nextElementSibling?.contains(elemento));

let roteador;
function renderizar(entrada = '/admin/usuarios') {
  roteador = createMemoryRouter(
    [
      { path: '/admin/usuarios', element: <AdminUsuariosPage /> },
      { path: '/outra', element: <h1>Outra página</h1> },
    ],
    { initialEntries: [entrada] },
  );
  return render(<RouterProvider router={roteador} />);
}

async function abrirJanela(user, usuario = MARIA) {
  await user.click(botaoDo(usuario.email, 'Desativar'));
  return screen.findByRole('dialog', { name: TITULO_JANELA(usuario.nome) });
}
const campoMotivo = (janela) => within(janela).getByLabelText(/^Motivo/);
const desativarConta = (user, janela) => user.click(within(janela).getByRole('button', { name: 'Desativar conta' }));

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
  usuarioService.listar.mockResolvedValue(pagina([CARLA, MARIA, JOAO]));
});

describe('AdminUsuariosPage: lista (UC-31)', () => {
  it('RF-25 / CA-1, RNF-10 / CA-6: ao abrir, pede a página 1 e mostra nome, e-mail, perfil e situação de cada usuário, com os textos de tela', async () => {
    renderizar();

    await screen.findAllByText('maria@exemplo.com');
    expect(usuarioService.listar).toHaveBeenCalledOnce();
    // publicação de teste (UC-31): listar(filtros, page), com a situação "Ativas" quando o endereço não traz filtro
    expect(usuarioService.listar.mock.calls[0]).toEqual([{ situacao: 'ATIVAS' }, 0]);
    expect(usuarioService.listar.mock.calls[0][0]).not.toHaveProperty('sort');
    expect(textoDe(item('maria@exemplo.com'))).toContain('Maria Souza');
    expect(textoDe(item('maria@exemplo.com'))).toContain('Cidadão');
    expect(textoDe(item('maria@exemplo.com'))).toContain('Ativo');
    expect(textoDe(item('joao@exemplo.com'))).toContain('Inativo');
    expect(textoDe(item('carla@tsugira.exemplo'))).toContain('Administrador');
    expect(document.body.textContent).not.toMatch(/CIDADAO|ORGANIZACAO/);
  });

  it('RNF-10 / CA-8: enquanto a API não responde, mostra "Carregando..." numa região role="status"', async () => {
    usuarioService.listar.mockReturnValue(new Promise(() => {}));
    renderizar();

    const carregando = await screen.findByText('Carregando...');
    expect(carregando.closest('[role="status"]')).not.toBeNull();
  });

  it('RNF-10 / CA-8: com erro de rede, mostra a mensagem e "Tentar de novo", que refaz a chamada e mostra a lista', async () => {
    usuarioService.listar.mockRejectedValueOnce(erroApi(0, 'Não foi possível conectar.')).mockResolvedValueOnce(pagina([CARLA, MARIA]));
    const user = userEvent.setup();
    renderizar();

    expect(await screen.findByText(CARREGAR_FALHOU)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Tentar de novo' }));

    expect((await screen.findAllByText('maria@exemplo.com')).length).toBeGreaterThan(0);
    expect(usuarioService.listar).toHaveBeenCalledTimes(2);
  });

  it('RNF-10 / CA-12: a página fica no endereço: pagina=2 pede page 1, e "Próxima" muda o endereço', async () => {
    usuarioService.listar.mockImplementation(async (_filtros, page = 0) =>
      pagina(page === 0 ? [CARLA, MARIA] : [JOAO], { numero: page, totalPaginas: 3, totalElementos: 45 }),
    );
    const user = userEvent.setup();
    renderizar('/admin/usuarios?pagina=2');

    await screen.findAllByText('joao@exemplo.com');
    expect(usuarioService.listar).toHaveBeenLastCalledWith({ situacao: 'ATIVAS' }, 1);

    await user.click(screen.getByRole('button', { name: 'Próxima' }));
    await waitFor(() => expect(usuarioService.listar).toHaveBeenLastCalledWith({ situacao: 'ATIVAS' }, 2));
    expect(new URLSearchParams(roteador.state.location.search).get('pagina')).toBe('3');
  });

  it('RNF-10 / CA-14: o título da aba é o título principal da tela seguido de " · Tsugira"', async () => {
    renderizar();

    const titulo = await screen.findByRole('heading', { level: 1 });
    await waitFor(() => expect(document.title).toBe(`${titulo.textContent} · Tsugira`));
  });

  it('RF-25 / CA-10: no item do ADMIN da sessão, "Esta é a sua conta." aparece no lugar de "Desativar"', async () => {
    renderizar();

    await screen.findAllByText('carla@tsugira.exemplo');
    const proprio = item('carla@tsugira.exemplo');
    expect(within(proprio).getByText(SUA_CONTA)).toBeInTheDocument();
    expect(within(proprio).queryByRole('button', { name: /^Desativar/ })).not.toBeInTheDocument();
    // os outros itens não têm o texto
    expect(within(item('maria@exemplo.com')).queryByText(SUA_CONTA)).not.toBeInTheDocument();
  });

  it('RF-25 / CA-7: o ativo tem "Desativar" e o inativo, "Reativar"', async () => {
    renderizar();

    await screen.findAllByText('maria@exemplo.com');
    expect(botaoDo('maria@exemplo.com', 'Desativar')).toBeInTheDocument();
    expect(within(item('maria@exemplo.com')).queryByRole('button', { name: /^Reativar/ })).not.toBeInTheDocument();
    expect(botaoDo('joao@exemplo.com', 'Reativar')).toBeInTheDocument();
    expect(within(item('joao@exemplo.com')).queryByRole('button', { name: /^Desativar/ })).not.toBeInTheDocument();
  });
});

describe('AdminUsuariosPage: desativar (UC-32, JanelaDeDesativacao)', () => {
  it('RF-25 / CA-7, critério 13: "Desativar" abre uma única janela com a pergunta, o e-mail, o perfil, a consequência, o motivo com a dica e o contador e os botões', async () => {
    const user = userEvent.setup();
    renderizar();
    await screen.findAllByText('maria@exemplo.com');

    const janela = await abrirJanela(user);

    expect(within(janela).getByText('E-mail: maria@exemplo.com')).toBeInTheDocument();
    expect(within(janela).getByText('Perfil: Cidadão')).toBeInTheDocument();
    expect(within(janela).getByText(CONSEQUENCIA)).toBeInTheDocument();
    expect(textoDe(janela)).not.toContain(TEXTO_ORGANIZACAO);
    expect(campoMotivo(janela)).toBeRequired();
    expect(campoMotivo(janela)).toHaveAccessibleDescription(expect.stringContaining(DICA_MOTIVO));
    expect(campoMotivo(janela)).toHaveAccessibleDescription(expect.stringContaining('0 de 500 caracteres (mínimo 10)'));
    expect(within(janela).getByRole('button', { name: 'Desativar conta' })).toBeInTheDocument();
    expect(within(janela).getByRole('button', { name: 'Cancelar' })).toBeInTheDocument();
    expect(within(janela).queryByRole('button', { name: /^(Confirmar|OK|Sim)$/ })).not.toBeInTheDocument();
    expect(screen.getAllByRole('dialog')).toHaveLength(1);
  });

  it('RF-25 / CA-7, critério 13: ao abrir, o foco está no campo "Motivo", nunca em "Desativar conta"', async () => {
    const user = userEvent.setup();
    renderizar();
    await screen.findAllByText('maria@exemplo.com');

    const janela = await abrirJanela(user);

    await waitFor(() => expect(campoMotivo(janela)).toHaveFocus());
  });

  it('RF-25 / CA-7, RF-08 / CA-26: o contador acompanha a digitação', async () => {
    const user = userEvent.setup();
    renderizar();
    await screen.findAllByText('maria@exemplo.com');

    const janela = await abrirJanela(user);
    await user.type(campoMotivo(janela), 'Fora do escopo');

    expect(campoMotivo(janela)).toHaveAccessibleDescription(expect.stringContaining('14 de 500 caracteres (mínimo 10)'));
  });

  it('RF-25 / CA-7: para o perfil ORGANIZACAO, a janela avisa que as oportunidades continuam publicadas', async () => {
    usuarioService.listar.mockResolvedValue(pagina([CARLA, ANA]));
    const user = userEvent.setup();
    renderizar();
    await screen.findAllByText('ana@exemplo.com');

    const janela = await abrirJanela(user, ANA);

    expect(within(janela).getByText('Perfil: Organização')).toBeInTheDocument();
    expect(within(janela).getByText(TEXTO_ORGANIZACAO)).toBeInTheDocument();
  });

  it.each([
    ['Cancelar', (user, janela) => user.click(within(janela).getByRole('button', { name: 'Cancelar' }))],
    ['Esc', (user) => user.keyboard('{Escape}')],
  ])('RF-25 / CA-7: "%s" fecha a janela sem nenhuma requisição, e Maria continua ativa', async (_acao, fechar) => {
    const user = userEvent.setup();
    renderizar();
    await screen.findAllByText('maria@exemplo.com');

    const janela = await abrirJanela(user);
    await user.type(campoMotivo(janela), MOTIVO);
    await fechar(user, janela);

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(usuarioService.alterarSituacao).not.toHaveBeenCalled();
    expect(textoDe(item('maria@exemplo.com'))).toContain('Ativo');
    expect(textoDe(item('maria@exemplo.com'))).not.toContain('Inativo');
  });

  it.each([
    ['vazio', '', INFORME],
    ['só com espaços', '     ', INFORME],
    ['"Mudança"', 'Mudança', TAMANHO],
  ])('RF-25 / CA-7, CA-8, RS-17: com o motivo %s, a mensagem aparece junto do campo, dentro da janela, e a API não é chamada', async (_caso, motivo, mensagem) => {
    const user = userEvent.setup();
    renderizar();
    await screen.findAllByText('maria@exemplo.com');

    const janela = await abrirJanela(user);
    if (motivo) await user.type(campoMotivo(janela), motivo);
    await desativarConta(user, janela);

    await waitFor(() => expect(campoMotivo(janela)).toHaveAccessibleDescription(expect.stringContaining(mensagem)));
    expect(within(janela).getByText(mensagem)).toBeInTheDocument();
    expect(usuarioService.alterarSituacao).not.toHaveBeenCalled();
    expect(screen.getByRole('dialog')).toBe(janela);
  });

  it('RF-25 / CA-2, CA-8, RS-51: "Desativar conta" com motivo válido envia { ativo: false, motivo }, com o motivo como foi digitado', async () => {
    usuarioService.alterarSituacao.mockResolvedValue({ ...MARIA, ativo: false });
    const user = userEvent.setup();
    renderizar();
    await screen.findAllByText('maria@exemplo.com');

    const janela = await abrirJanela(user);
    await user.type(campoMotivo(janela), `  ${MOTIVO}`);
    await desativarConta(user, janela);

    await waitFor(() => expect(usuarioService.alterarSituacao).toHaveBeenCalledOnce());
    expect(usuarioService.alterarSituacao).toHaveBeenCalledWith(3, { ativo: false, motivo: `  ${MOTIVO}` });
  });

  it('RF-25 / CA-9: com a resposta, a janela fecha, o item passa a "Inativo" com a mensagem logo abaixo (role="status") e o foco volta ao botão, agora "Reativar"', async () => {
    usuarioService.alterarSituacao.mockResolvedValue({ ...MARIA, ativo: false });
    const user = userEvent.setup();
    renderizar();
    await screen.findAllByText('maria@exemplo.com');

    const janela = await abrirJanela(user);
    await user.type(campoMotivo(janela), MOTIVO);
    await desativarConta(user, janela);

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    const mensagem = await screen.findByText(DESATIVADA('Maria Souza'));
    expect(mensagem.closest('[role="status"]')).not.toBeNull();
    expect(juntoDe('maria@exemplo.com', mensagem)).toBe(true);
    expect(textoDe(item('maria@exemplo.com'))).toContain('Inativo');
    await waitFor(() => expect(document.activeElement).toHaveAccessibleName(/^Reativar/));
    expect(itens('maria@exemplo.com').some((i) => i.contains(document.activeElement))).toBe(true);
    // a página troca o item pela resposta, sem pedir a lista de novo
    expect(usuarioService.listar).toHaveBeenCalledOnce();
  });

  it.each([
    ['falha de rede', 0],
    ['resposta 500', 500],
  ])('RF-25 / CA-9, RNF-10 / CA-16: com %s, a janela continua aberta, com o motivo, e mostra a falha junto dos botões, com o foco', async (_caso, status) => {
    usuarioService.alterarSituacao.mockRejectedValue(erroApi(status, 'Não foi possível conectar. Verifique sua internet e tente de novo.'));
    const user = userEvent.setup();
    renderizar();
    await screen.findAllByText('maria@exemplo.com');

    const janela = await abrirJanela(user);
    await user.type(campoMotivo(janela), MOTIVO);
    await desativarConta(user, janela);

    const alerta = await within(janela).findByRole('alert');
    expect(alerta).toHaveTextContent(FALHA_DESATIVAR('Maria Souza'));
    await waitFor(() => expect(alerta).toHaveFocus());
    expect(campoMotivo(janela)).toHaveValue(MOTIVO);
    expect(screen.getByRole('dialog')).toBe(janela);
    expect(textoDe(item('maria@exemplo.com'))).not.toContain('Inativo');
  });

  it('RF-25 / CA-8, RS-17: o 400 da API em campos.motivo aparece junto do campo, com a janela aberta', async () => {
    usuarioService.alterarSituacao.mockRejectedValue(erroApi(400, 'Dados inválidos.', { motivo: TAMANHO }));
    const user = userEvent.setup();
    renderizar();
    await screen.findAllByText('maria@exemplo.com');

    const janela = await abrirJanela(user);
    await user.type(campoMotivo(janela), MOTIVO);
    await desativarConta(user, janela);

    await waitFor(() => expect(campoMotivo(janela)).toHaveAccessibleDescription(expect.stringContaining(TAMANHO)));
    expect(screen.getByRole('dialog')).toBe(janela);
  });

  it('RNF-09 / CA-2: enquanto a API não responde, "Desativar conta" fica desabilitado, com aria-busy, e um segundo clique não envia de novo', async () => {
    const resposta = pendente();
    usuarioService.alterarSituacao.mockReturnValue(resposta.promessa);
    const user = userEvent.setup();
    renderizar();
    await screen.findAllByText('maria@exemplo.com');

    const janela = await abrirJanela(user);
    await user.type(campoMotivo(janela), MOTIVO);
    await desativarConta(user, janela);

    const botao = within(janela).getByRole('button', { name: /Desativar conta|Desativando/ });
    // Fase 7 (RNF-09, F7-17): o Button no carregando continua focável: aria-disabled no lugar do atributo disabled
    expect(botao).toHaveAttribute('aria-disabled', 'true');
    expect(botao).not.toHaveAttribute('disabled');
    expect(botao).toHaveAttribute('aria-busy', 'true');
    await user.click(botao);
    expect(usuarioService.alterarSituacao).toHaveBeenCalledOnce();

    await act(async () => resposta.resolver({ ...MARIA, ativo: false }));
    expect(await screen.findByText(DESATIVADA('Maria Souza'))).toBeInTheDocument();
  });
});

describe('AdminUsuariosPage: reativar (UC-32)', () => {
  it('RF-25 / CA-3, CA-7: "Reativar" envia { ativo: true } direto, sem janela nem motivo', async () => {
    usuarioService.alterarSituacao.mockResolvedValue({ ...JOAO, ativo: true });
    const user = userEvent.setup();
    renderizar();
    await screen.findAllByText('joao@exemplo.com');

    await user.click(botaoDo('joao@exemplo.com', 'Reativar'));

    await waitFor(() => expect(usuarioService.alterarSituacao).toHaveBeenCalledOnce());
    expect(usuarioService.alterarSituacao).toHaveBeenCalledWith(4, { ativo: true });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('RF-25 / CA-9: com a resposta, o item passa a "Ativo", com "Conta de \'João Lima\' reativada." logo abaixo, e o foco fica no botão, agora "Desativar"', async () => {
    usuarioService.alterarSituacao.mockResolvedValue({ ...JOAO, ativo: true });
    const user = userEvent.setup();
    renderizar();
    await screen.findAllByText('joao@exemplo.com');

    await user.click(botaoDo('joao@exemplo.com', 'Reativar'));

    const mensagem = await screen.findByText(REATIVADA('João Lima'));
    expect(mensagem.closest('[role="status"]')).not.toBeNull();
    expect(juntoDe('joao@exemplo.com', mensagem)).toBe(true);
    expect(textoDe(item('joao@exemplo.com'))).not.toContain('Inativo');
    await waitFor(() => expect(document.activeElement).toHaveAccessibleName(/^Desativar/));
    expect(itens('joao@exemplo.com').some((i) => i.contains(document.activeElement))).toBe(true);
    expect(usuarioService.listar).toHaveBeenCalledOnce();
  });

  // critério 1 (1ª rodada do /gate da fatia 6): no último item da página, a mensagem ficava abaixo da área visível
  it.each([
    ['reativar', JOAO, REATIVADA],
    ['desativar', MARIA, DESATIVADA],
  ])('RF-25 / CA-9, critério 1: ao %s o último item, a página rola até a mensagem do item', async (acao, usuario, texto) => {
    const rolagens = [];
    const original = Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView = function () {
      rolagens.push(this);
    };
    try {
      const outro = usuario === JOAO ? MARIA : JOAO;
      usuarioService.listar.mockResolvedValue(pagina([CARLA, outro, usuario]));
      usuarioService.alterarSituacao.mockResolvedValue({ ...usuario, ativo: !usuario.ativo });
      const user = userEvent.setup();
      renderizar();
      await screen.findAllByText(usuario.email);

      if (acao === 'reativar') {
        await user.click(botaoDo(usuario.email, 'Reativar'));
      } else {
        const janela = await abrirJanela(user, usuario);
        await user.type(campoMotivo(janela), MOTIVO);
        await desativarConta(user, janela);
      }

      const mensagem = await screen.findByText(texto(usuario.nome));
      await waitFor(() => expect(rolagens.some((elemento) => elemento.contains(mensagem))).toBe(true));
      // rola até a mensagem do item, não até a página inteira
      expect(rolagens.filter((elemento) => elemento.contains(mensagem)).every((elemento) => juntoDe(usuario.email, elemento) || elemento === mensagem)).toBe(true);
    } finally {
      if (original) Element.prototype.scrollIntoView = original;
      else delete Element.prototype.scrollIntoView;
    }
  });

  it('RF-25 / CA-9, RNF-10 / CA-16: com falha de rede na reativação, a mensagem aparece junto do item e ele continua "Inativo"', async () => {
    usuarioService.alterarSituacao.mockRejectedValue(erroApi(0, 'Não foi possível conectar. Verifique sua internet e tente de novo.'));
    const user = userEvent.setup();
    renderizar();
    await screen.findAllByText('joao@exemplo.com');

    await user.click(botaoDo('joao@exemplo.com', 'Reativar'));

    const mensagem = await screen.findByText(/Não foi possível reativar a conta de 'João Lima'/);
    expect(juntoDe('joao@exemplo.com', mensagem)).toBe(true);
    expect(textoDe(item('joao@exemplo.com'))).toContain('Inativo');
  });
});

// Publicação de teste (UC-31, RF-25 / CA-11 a CA-18; RNF-10 / CA-12; RS-17, RS-33). Os rótulos dos dois filtros não estão no
// contrato: os testes acham cada um pelas opções ("Desativadas" e "Todos os perfis") e conferem só que o rótulo existe.
describe('AdminUsuariosPage: filtros e busca (publicação de teste, UC-31)', () => {
  const ENCONTRADO_NADA = 'Nenhum usuário encontrado. Mude os filtros ou a busca.';
  const TAMANHO_BUSCA = 'A busca deve ter de 2 a 254 caracteres.';
  const ADMIN_ANTIGA = 'Só a conta do ADMIN_EMAIL atual pode ser ADMIN ativa. Para reativar esta conta, troque o ADMIN_EMAIL e reinicie o sistema.';
  const JOSE = resumo(6, 'José Araújo', 'contato@travessia.org', 'ORGANIZACAO');

  const seletorCom = (opcao) => screen.getAllByRole('combobox').find((seletor) => within(seletor).queryByRole('option', { name: opcao }));
  const situacao = () => seletorCom('Desativadas');
  const perfil = () => seletorCom('Todos os perfis');
  const campoBusca = () => screen.getByLabelText(/^Buscar por nome ou e-mail/);
  const botaoBuscar = () => screen.getByRole('button', { name: 'Buscar' });
  const endereco = () => new URLSearchParams(roteador.state.location.search);
  const opcoesDe = (seletor) => within(seletor).getAllByRole('option').map((opcao) => opcao.textContent.trim());
  const titulosComUsuarios = () => screen.getAllByRole('heading').filter((titulo) => titulo.textContent.includes('Usuários'));

  async function abrir(entrada) {
    const user = userEvent.setup();
    renderizar(entrada);
    await waitFor(() => expect(usuarioService.listar).toHaveBeenCalled());
    await screen.findByRole('button', { name: 'Buscar' });
    return user;
  }

  it('RF-25 / CA-15, RNF-10 / CA-12: sem nada no endereço, os filtros mostram "Ativas" e "Todos os perfis" e a chamada leva só { situacao: "ATIVAS" }, na página 0', async () => {
    await abrir();

    expect(situacao()).toHaveDisplayValue('Ativas');
    expect(perfil()).toHaveDisplayValue('Todos os perfis');
    expect(situacao()).toHaveAccessibleName();
    expect(perfil()).toHaveAccessibleName();
    expect(opcoesDe(situacao())).toHaveLength(3);
    expect(opcoesDe(situacao())).toEqual(expect.arrayContaining(['Ativas', 'Desativadas']));
    expect(opcoesDe(perfil())).toEqual(['Todos os perfis', 'Cidadão', 'Organização', 'Administrador']);
    expect(usuarioService.listar).toHaveBeenCalledOnce();
    expect(usuarioService.listar.mock.calls[0]).toEqual([{ situacao: 'ATIVAS' }, 0]);
  });

  it.each([
    ['uma página', { totalPaginas: 1 }],
    ['duas páginas', { totalPaginas: 2, totalElementos: 25 }],
  ])('RF-25 / CA-15, CA-16: com %s, só um título da página tem o texto "Usuários" (sai o subtítulo que repetia o título)', async (_caso, opcoes) => {
    usuarioService.listar.mockResolvedValue(pagina([CARLA, MARIA], opcoes));
    renderizar();

    await screen.findAllByText('maria@exemplo.com');
    expect(titulosComUsuarios()).toHaveLength(1);
    expect(screen.getByRole('heading', { level: 1, name: 'Usuários' })).toBeInTheDocument();
  });

  it('RF-25 / CA-12, RNF-10 / CA-12: valor fora da lista no endereço vale como ausente: "Ativas", "Todos os perfis" e { situacao: "ATIVAS" }, sem perfil', async () => {
    await abrir('/admin/usuarios?situacao=INATIVAS&perfil=SUPERADMIN');

    expect(situacao()).toHaveDisplayValue('Ativas');
    expect(perfil()).toHaveDisplayValue('Todos os perfis');
    expect(usuarioService.listar).toHaveBeenCalledOnce();
    expect(usuarioService.listar.mock.calls[0]).toEqual([{ situacao: 'ATIVAS' }, 0]);
    expect(JSON.stringify(usuarioService.listar.mock.calls)).not.toMatch(/INATIVAS|SUPERADMIN/);
  });

  it('RF-25 / CA-15, RNF-10 / CA-12: situação, perfil e página vêm do endereço', async () => {
    await abrir('/admin/usuarios?situacao=DESATIVADAS&perfil=CIDADAO&pagina=2');

    expect(situacao()).toHaveDisplayValue('Desativadas');
    expect(perfil()).toHaveDisplayValue('Cidadão');
    expect(usuarioService.listar).toHaveBeenLastCalledWith({ situacao: 'DESATIVADAS', perfil: 'CIDADAO' }, 1);
  });

  it('RF-25 / CA-15, RNF-10 / CA-12: escolher "Desativadas" e "Cidadão" põe os dois no endereço, tira a página e pede a página 0', async () => {
    const user = await abrir('/admin/usuarios?pagina=2');

    await user.selectOptions(situacao(), 'Desativadas');
    await user.selectOptions(perfil(), 'Cidadão');

    await waitFor(() => expect(usuarioService.listar).toHaveBeenLastCalledWith({ situacao: 'DESATIVADAS', perfil: 'CIDADAO' }, 0));
    expect(endereco().get('situacao')).toBe('DESATIVADAS');
    expect(endereco().get('perfil')).toBe('CIDADAO');
    expect(endereco().has('pagina')).toBe(false);
  });

  it('RF-25 / CA-15, RNF-10 / CA-12: sair para outra página e voltar pelo navegador traz os mesmos filtros', async () => {
    const user = await abrir();
    await user.selectOptions(situacao(), 'Desativadas');
    await user.selectOptions(perfil(), 'Cidadão');
    await waitFor(() => expect(endereco().get('perfil')).toBe('CIDADAO'));

    await act(() => roteador.navigate('/outra'));
    await screen.findByRole('heading', { name: 'Outra página' });
    await act(() => roteador.navigate(-1));

    await screen.findByRole('button', { name: 'Buscar' });
    expect(situacao()).toHaveDisplayValue('Desativadas');
    expect(perfil()).toHaveDisplayValue('Cidadão');
    await waitFor(() => expect(usuarioService.listar).toHaveBeenLastCalledWith({ situacao: 'DESATIVADAS', perfil: 'CIDADAO' }, 0));
  });

  it('RF-25 / CA-15, RS-17: nenhuma chamada sai enquanto digita; "Buscar" faz uma chamada com a busca no corpo', async () => {
    const user = await abrir();

    await user.type(campoBusca(), 'souza');
    expect(usuarioService.listar).toHaveBeenCalledOnce();

    await user.click(botaoBuscar());

    await waitFor(() => expect(usuarioService.listar).toHaveBeenCalledTimes(2));
    expect(usuarioService.listar).toHaveBeenLastCalledWith({ situacao: 'ATIVAS', busca: 'souza' }, 0);
  });

  it('RF-25 / CA-15, RS-17: Enter no campo também aplica a busca, e o texto vai aparado', async () => {
    const user = await abrir();

    await user.type(campoBusca(), '  souza  {Enter}');

    await waitFor(() => expect(usuarioService.listar).toHaveBeenCalledTimes(2));
    expect(usuarioService.listar).toHaveBeenLastCalledWith({ situacao: 'ATIVAS', busca: 'souza' }, 0);
  });

  it('RS-33, RS-07, RF-25 / CA-15: o termo da busca não vai para o endereço, nem para o localStorage, nem para o sessionStorage', async () => {
    const setItem = vi.spyOn(Storage.prototype, 'setItem');
    try {
      const user = await abrir('/admin/usuarios?situacao=TODAS');

      await user.type(campoBusca(), 'souza{Enter}');
      await waitFor(() => expect(usuarioService.listar).toHaveBeenLastCalledWith({ situacao: 'TODAS', busca: 'souza' }, 0));

      const local = roteador.state.location;
      expect(`${local.pathname}${local.search}${local.hash}`).not.toMatch(/souza/i);
      expect(JSON.stringify(local.state ?? null)).not.toMatch(/souza/i);
      expect(setItem.mock.calls.flat().join(' ')).not.toMatch(/souza/i);
      expect(JSON.stringify({ ...localStorage })).not.toMatch(/souza/i);
      expect(JSON.stringify({ ...sessionStorage })).not.toMatch(/souza/i);
    } finally {
      setItem.mockRestore();
    }
  });

  it('RS-33, RF-25 / CA-15: recarregar depois da busca volta à lista sem busca, com os filtros e a página do endereço', async () => {
    const user = await abrir('/admin/usuarios?situacao=TODAS&perfil=CIDADAO');
    await user.type(campoBusca(), 'souza{Enter}');
    await waitFor(() => expect(usuarioService.listar).toHaveBeenLastCalledWith({ situacao: 'TODAS', perfil: 'CIDADAO', busca: 'souza' }, 0));
    const { pathname, search } = roteador.state.location;

    cleanup();
    usuarioService.listar.mockClear();
    renderizar(`${pathname}${search}`);

    await waitFor(() => expect(usuarioService.listar).toHaveBeenCalledOnce());
    expect(usuarioService.listar.mock.calls[0]).toEqual([{ situacao: 'TODAS', perfil: 'CIDADAO' }, 0]);
    expect(await screen.findByLabelText(/^Buscar por nome ou e-mail/)).toHaveValue('');
  });

  it('RF-25 / CA-15: apagar o campo e escolher "Buscar" tira a busca', async () => {
    const user = await abrir();
    await user.type(campoBusca(), 'souza{Enter}');
    await waitFor(() => expect(usuarioService.listar).toHaveBeenLastCalledWith({ situacao: 'ATIVAS', busca: 'souza' }, 0));

    await user.clear(campoBusca());
    await user.click(botaoBuscar());

    await waitFor(() => expect(usuarioService.listar).toHaveBeenCalledTimes(3));
    expect(usuarioService.listar.mock.calls[2]).toEqual([{ situacao: 'ATIVAS' }, 0]);
  });

  it.each([
    ['"M"', 'M'],
    ['" M " (1 caractere depois de aparada)', ' M '],
    ['255 caracteres', 'a'.repeat(255)],
  ])('RF-25 / CA-14, RS-17: com %s, "Buscar" mostra a mensagem junto do campo e a API não é chamada', async (_caso, termo) => {
    const user = await abrir();

    await user.click(campoBusca());
    await user.paste(termo);
    await user.click(botaoBuscar());

    await waitFor(() => expect(campoBusca()).toHaveAccessibleDescription(expect.stringContaining(TAMANHO_BUSCA)));
    expect(screen.getByText(TAMANHO_BUSCA)).toBeInTheDocument();
    expect(usuarioService.listar).toHaveBeenCalledOnce();
  });

  it('RF-25 / CA-14, RS-16: o 400 da API em campos.busca aparece junto do campo de busca', async () => {
    const user = await abrir();
    usuarioService.listar.mockRejectedValueOnce(erroApi(400, 'Um ou mais campos estão inválidos.', { busca: TAMANHO_BUSCA }));

    await user.type(campoBusca(), 'ab{Enter}');

    await waitFor(() => expect(campoBusca()).toHaveAccessibleDescription(expect.stringContaining(TAMANHO_BUSCA)));
  });

  it.each([
    ['"Ma"', 'Ma'],
    ['254 caracteres', 'b'.repeat(254)],
  ])('RF-25 / CA-14: com %s, a busca é aceita e chamada', async (_caso, termo) => {
    const user = await abrir();

    await user.click(campoBusca());
    await user.paste(termo);
    await user.click(botaoBuscar());

    await waitFor(() => expect(usuarioService.listar).toHaveBeenLastCalledWith({ situacao: 'ATIVAS', busca: termo }, 0));
    expect(screen.queryByText(TAMANHO_BUSCA)).not.toBeInTheDocument();
  });

  it('RF-25 / CA-15, RNF-10 / CA-12: escolher outro filtro volta à página 1', async () => {
    const user = await abrir('/admin/usuarios?situacao=TODAS&pagina=3');

    await user.selectOptions(perfil(), 'Organização');

    await waitFor(() => expect(usuarioService.listar).toHaveBeenLastCalledWith({ situacao: 'TODAS', perfil: 'ORGANIZACAO' }, 0));
    expect(endereco().has('pagina')).toBe(false);
  });

  it('RF-25 / CA-15, RNF-10 / CA-12: aplicar uma busca volta à página 1', async () => {
    const user = await abrir('/admin/usuarios?pagina=2');

    await user.type(campoBusca(), 'lima{Enter}');

    await waitFor(() => expect(usuarioService.listar).toHaveBeenLastCalledWith({ situacao: 'ATIVAS', busca: 'lima' }, 0));
    expect(endereco().has('pagina')).toBe(false);
  });

  it('RF-25 / CA-15, RNF-10 / CA-8: lista vazia sem filtro além do padrão e sem busca: "Nenhum usuário cadastrado ainda.", sem "Limpar filtros"', async () => {
    usuarioService.listar.mockResolvedValue(pagina([]));
    renderizar();

    expect(await screen.findByText('Nenhum usuário cadastrado ainda.')).toBeInTheDocument();
    expect(screen.queryByText(ENCONTRADO_NADA)).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Limpar filtros' })).not.toBeInTheDocument();
  });

  it.each([
    ['filtro de situação', '/admin/usuarios?situacao=DESATIVADAS', null],
    ['filtro de perfil', '/admin/usuarios?perfil=ADMIN', null],
    ['busca', '/admin/usuarios', 'ninguém'],
  ])('RF-25 / CA-15, RNF-10 / CA-8: lista vazia com %s: "Nenhum usuário encontrado. Mude os filtros ou a busca." e "Limpar filtros"', async (_caso, entrada, termo) => {
    usuarioService.listar.mockResolvedValue(pagina([]));
    const user = await abrir(entrada);
    if (termo) await user.type(campoBusca(), `${termo}{Enter}`);

    expect(await screen.findByText(ENCONTRADO_NADA)).toBeInTheDocument();
    expect(screen.queryByText('Nenhum usuário cadastrado ainda.')).not.toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: 'Limpar filtros' }).length).toBeGreaterThan(0);
  });

  it('RF-25 / CA-15: "Limpar filtros" volta a "Ativas" e "Todos os perfis", sem busca e na página 1', async () => {
    usuarioService.listar.mockResolvedValue(pagina([]));
    const user = await abrir('/admin/usuarios?situacao=DESATIVADAS&perfil=ADMIN&pagina=2');
    await user.type(campoBusca(), 'gate{Enter}');
    await waitFor(() => expect(usuarioService.listar).toHaveBeenLastCalledWith({ situacao: 'DESATIVADAS', perfil: 'ADMIN', busca: 'gate' }, 0));

    await user.click((await screen.findAllByRole('button', { name: 'Limpar filtros' }))[0]);

    await waitFor(() => expect(usuarioService.listar).toHaveBeenLastCalledWith({ situacao: 'ATIVAS' }, 0));
    expect(situacao()).toHaveDisplayValue('Ativas');
    expect(perfil()).toHaveDisplayValue('Todos os perfis');
    expect(campoBusca()).toHaveValue('');
    expect(endereco().has('situacao')).toBe(false);
    expect(endereco().has('perfil')).toBe(false);
    expect(endereco().has('pagina')).toBe(false);
  });

  describe('paginação (RF-25 / CA-16)', () => {
    const contas = Array.from({ length: 25 }, (_, i) => resumo(100 + i, `Pessoa ${i + 1}`, `pessoa${i + 1}@exemplo.com`));
    beforeEach(() => {
      usuarioService.listar.mockImplementation(async (_filtros, page = 0) =>
        pagina(contas.slice(page * 20, page * 20 + 20), { numero: page, totalPaginas: 2, totalElementos: 25 }),
      );
    });

    it('RF-25 / CA-16, RNF-10 / CA-12: com 25 contas, mostra 20 e "Página 1 de 2"; "Próxima" mostra as 5 restantes e leva o foco a um elemento que anuncia "Página 2 de 2"', async () => {
      const user = await abrir();
      await screen.findAllByText('pessoa20@exemplo.com');

      expect(screen.queryByText('pessoa21@exemplo.com')).not.toBeInTheDocument();
      expect(screen.getAllByText(/Página 1 de 2/).length).toBeGreaterThan(0);

      await user.click(screen.getByRole('button', { name: 'Próxima' }));

      await screen.findAllByText('pessoa25@exemplo.com');
      expect(screen.queryByText('pessoa1@exemplo.com')).not.toBeInTheDocument();
      expect(usuarioService.listar).toHaveBeenLastCalledWith({ situacao: 'ATIVAS' }, 1);
      await waitFor(() => {
        const ativo = document.activeElement;
        expect(`${ativo.getAttribute('aria-label') ?? ''} ${ativo.textContent}`).toContain('Página 2 de 2');
      });
      expect(titulosComUsuarios()).toHaveLength(1);
    });

    it('RF-25 / CA-16, RS-33: com a busca "exemplo" aplicada, trocar de página mantém os filtros e a busca, e o termo continua fora do endereço', async () => {
      const user = await abrir('/admin/usuarios?perfil=CIDADAO');
      await user.type(campoBusca(), 'exemplo{Enter}');
      await waitFor(() => expect(usuarioService.listar).toHaveBeenLastCalledWith({ situacao: 'ATIVAS', perfil: 'CIDADAO', busca: 'exemplo' }, 0));
      await screen.findAllByText('pessoa1@exemplo.com');

      await user.click(screen.getByRole('button', { name: 'Próxima' }));

      await waitFor(() => expect(usuarioService.listar).toHaveBeenLastCalledWith({ situacao: 'ATIVAS', perfil: 'CIDADAO', busca: 'exemplo' }, 1));
      expect(endereco().get('pagina')).toBe('2');
      expect(roteador.state.location.search).not.toMatch(/exemplo/);
    });
  });

  it('RF-25 / CA-17: nenhuma linha tem botão nem link de excluir, só "Desativar" ou "Reativar"', async () => {
    usuarioService.listar.mockResolvedValue(pagina([CARLA, MARIA, JOAO, JOSE]));
    renderizar();
    await screen.findAllByText('maria@exemplo.com');

    expect(screen.queryAllByRole('button', { name: /exclu|apagar|remover/i })).toHaveLength(0);
    expect(screen.queryAllByRole('link', { name: /exclu|apagar|remover/i })).toHaveLength(0);
    for (const conta of [MARIA, JOAO, JOSE]) {
      const nomes = within(item(conta.email))
        .getAllByRole('button')
        .map((botao) => botao.textContent.trim());
      expect(nomes.every((nome) => /^(Desativar|Reativar)/.test(nome))).toBe(true);
    }
  });

  it('RF-25 / CA-18, RS-55: o 409 da reativação de uma conta ADMIN antiga aparece junto do item, que continua "Inativo" e com "Reativar"', async () => {
    const GATE = resumo(12, 'Admin do gate', 'gate.admin@exemplo.com', 'ADMIN', false);
    usuarioService.listar.mockResolvedValue(pagina([CARLA, GATE]));
    usuarioService.alterarSituacao.mockRejectedValue(erroApi(409, ADMIN_ANTIGA));
    const user = await abrir('/admin/usuarios?situacao=TODAS');
    await screen.findAllByText('gate.admin@exemplo.com');

    await user.click(botaoDo('gate.admin@exemplo.com', 'Reativar'));

    const mensagem = await screen.findByText(ADMIN_ANTIGA);
    expect(juntoDe('gate.admin@exemplo.com', mensagem)).toBe(true);
    expect(textoDe(item('gate.admin@exemplo.com'))).toContain('Inativo');
    expect(botaoDo('gate.admin@exemplo.com', 'Reativar')).toBeInTheDocument();
    expect(usuarioService.alterarSituacao).toHaveBeenCalledWith(12, { ativo: true });
    expect(usuarioService.listar).toHaveBeenCalledOnce();
  });

  it('RF-25 / CA-15, CA-9: no filtro "Ativas", a conta que acabou de ser desativada continua na tela, já com "Reativar", sem pedir a lista de novo', async () => {
    usuarioService.alterarSituacao.mockResolvedValue({ ...MARIA, ativo: false });
    const user = await abrir();
    await screen.findAllByText('maria@exemplo.com');

    const janela = await abrirJanela(user);
    await user.type(campoMotivo(janela), MOTIVO);
    await desativarConta(user, janela);

    await screen.findByText(DESATIVADA('Maria Souza'));
    expect(situacao()).toHaveDisplayValue('Ativas');
    expect(botaoDo('maria@exemplo.com', 'Reativar')).toBeInTheDocument();
    expect(usuarioService.listar).toHaveBeenCalledOnce();
  });

  // Correções do /gate da publicação de teste (achados do ux-reviewer, lote único)
  describe('correções do /gate (publicação de teste)', () => {
    const contas = Array.from({ length: 25 }, (_, i) => resumo(100 + i, `Pessoa ${i + 1}`, `pessoa${i + 1}@exemplo.com`));
    const paginaDeContas = (page) => pagina(contas.slice(page * 20, page * 20 + 20), { numero: page, totalPaginas: 2, totalElementos: 25 });
    const erroDaBusca = () => erroApi(400, 'Um ou mais campos estão inválidos.', { busca: TAMANHO_BUSCA });
    // o total aparece na mesma região role="status" de "Carregando..." (padrão de BuscaPage e AdminOrganizacoesPage)
    async function anunciou(texto) {
      const regiao = await screen.findByText(texto);
      expect(regiao.closest('[role="status"]')).not.toBeNull();
    }

    it('RF-25 / CA-14, critério 8: a dica do campo de busca é "Digite pelo menos 2 letras ou números."', async () => {
      await abrir();

      expect(campoBusca()).toHaveAccessibleDescription(expect.stringContaining('Digite pelo menos 2 letras ou números.'));
    });

    it('critério 3, RS-17, RF-25 / CA-14: sair do campo com Tab não apaga o erro que o servidor mandou em campos.busca', async () => {
      const user = await abrir();
      usuarioService.listar.mockRejectedValueOnce(erroDaBusca());
      await user.type(campoBusca(), 'ab{Enter}');
      await waitFor(() => expect(campoBusca()).toHaveAccessibleDescription(expect.stringContaining(TAMANHO_BUSCA)));

      await user.tab();

      expect(campoBusca()).not.toHaveFocus();
      expect(campoBusca()).toHaveAccessibleDescription(expect.stringContaining(TAMANHO_BUSCA));
      expect(campoBusca()).toHaveAttribute('aria-invalid', 'true');
    });

    it('RS-16, RF-25 / CA-14, critério 2: no 400 com campos.busca, só a mensagem junto do campo: sem "Não foi possível carregar...", sem "Tentar de novo", e a lista anterior continua', async () => {
      const user = await abrir();
      await screen.findAllByText('maria@exemplo.com');
      usuarioService.listar.mockRejectedValueOnce(erroDaBusca());

      await user.type(campoBusca(), 'ab{Enter}');

      await waitFor(() => expect(campoBusca()).toHaveAccessibleDescription(expect.stringContaining(TAMANHO_BUSCA)));
      expect(screen.getAllByText(TAMANHO_BUSCA)).toHaveLength(1);
      expect(screen.queryByText(CARREGAR_FALHOU)).not.toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'Tentar de novo' })).not.toBeInTheDocument();
      expect(screen.getAllByText('maria@exemplo.com').length).toBeGreaterThan(0);
      expect(screen.getAllByText('joao@exemplo.com').length).toBeGreaterThan(0);
    });

    it('RF-25 / CA-15, RNF-10 / CA-8: depois de abrir, de "Buscar", de mudar um filtro e de "Limpar filtros", a região role="status" diz "N usuários encontrados." ou "1 usuário encontrado."', async () => {
      usuarioService.listar
        .mockResolvedValueOnce(pagina([CARLA, MARIA, JOAO]))
        .mockResolvedValueOnce(pagina([MARIA]))
        .mockResolvedValueOnce(pagina([MARIA, JOAO]))
        .mockResolvedValueOnce(pagina([CARLA, MARIA, JOAO, ANA]));
      const user = await abrir();
      await anunciou('3 usuários encontrados.');

      await user.type(campoBusca(), 'souza{Enter}');
      await anunciou('1 usuário encontrado.');

      await user.selectOptions(situacao(), 'Todas');
      await anunciou('2 usuários encontrados.');

      await user.click(screen.getAllByRole('button', { name: 'Limpar filtros' })[0]);
      await anunciou('4 usuários encontrados.');
      expect(usuarioService.listar).toHaveBeenCalledTimes(4);
    });

    it('RF-25 / CA-16, RNF-10 / CA-8: o total anunciado é o do filtro, não o da página, e se repete depois de trocar de página', async () => {
      usuarioService.listar.mockImplementation(async (_filtros, page = 0) => paginaDeContas(page));
      const user = await abrir();
      await anunciou('25 usuários encontrados.');

      await user.click(screen.getByRole('button', { name: 'Próxima' }));

      await screen.findAllByText('pessoa25@exemplo.com');
      await anunciou('25 usuários encontrados.');
    });

    it.each([
      ['Situação', () => situacao(), 'Desativadas', { situacao: 'DESATIVADAS' }],
      ['Perfil', () => perfil(), 'Cidadão', { situacao: 'ATIVAS', perfil: 'CIDADAO' }],
    ])('RF-25 / CA-15, RS-17: mudar %s com outro texto digitado no campo aplica o texto do campo, aparado', async (_filtro, seletor, opcao, filtros) => {
      const user = await abrir();
      await user.type(campoBusca(), 'souza{Enter}');
      await waitFor(() => expect(usuarioService.listar).toHaveBeenLastCalledWith({ situacao: 'ATIVAS', busca: 'souza' }, 0));

      await user.type(campoBusca(), ' lima  ');
      await user.selectOptions(seletor(), opcao);

      await waitFor(() => expect(usuarioService.listar).toHaveBeenLastCalledWith({ ...filtros, busca: 'souza lima' }, 0));
      expect(campoBusca()).toHaveValue('souza lima');
    });

    it('RF-25 / CA-14, RS-17: mudar a Situação com uma letra só no campo mostra a mensagem junto do campo, leva o foco a ele e não chama a API', async () => {
      const user = await abrir();
      await user.type(campoBusca(), 'M');

      await user.selectOptions(situacao(), 'Desativadas');

      await waitFor(() => expect(campoBusca()).toHaveAccessibleDescription(expect.stringContaining(TAMANHO_BUSCA)));
      await waitFor(() => expect(campoBusca()).toHaveFocus());
      expect(usuarioService.listar).toHaveBeenCalledOnce();
    });

    it.each([
      ['apagar o texto', (user) => user.clear(campoBusca())],
      [
        'Esc no campo',
        async (user) => {
          await user.click(campoBusca());
          await user.keyboard('{Escape}');
        },
      ],
    ])('RF-25 / CA-15: com a busca aplicada, %s esvazia o campo e tira a busca, sem escolher "Buscar"', async (_acao, esvaziar) => {
      const user = await abrir();
      await user.type(campoBusca(), 'souza{Enter}');
      await waitFor(() => expect(usuarioService.listar).toHaveBeenLastCalledWith({ situacao: 'ATIVAS', busca: 'souza' }, 0));

      await esvaziar(user);

      expect(campoBusca()).toHaveValue('');
      await waitFor(() => expect(usuarioService.listar).toHaveBeenCalledTimes(3));
      expect(usuarioService.listar.mock.calls[2]).toEqual([{ situacao: 'ATIVAS' }, 0]);
    });

    it('RNF-10 / CA-12: o endereço com situacao=DESATIVADAS&pagina=5 e 1 página mostra a última, trocando a entrada do histórico, com exatamente 2 chamadas', async () => {
      usuarioService.listar.mockImplementation(async (_filtros, page = 0) => pagina(page === 0 ? [JOAO] : [], { numero: page, totalPaginas: 1, totalElementos: 1 }));
      renderizar('/admin/usuarios?situacao=DESATIVADAS&pagina=5');

      expect((await screen.findAllByText('joao@exemplo.com')).length).toBeGreaterThan(0);
      expect(endereco().get('situacao')).toBe('DESATIVADAS');
      expect(endereco().has('pagina')).toBe(false);
      expect(roteador.state.historyAction).toBe('REPLACE');
      expect(usuarioService.listar.mock.calls).toEqual([
        [{ situacao: 'DESATIVADAS' }, 4],
        [{ situacao: 'DESATIVADAS' }, 0],
      ]);
    });

    it('RNF-10 / CA-12: "Buscar" sem mudar o endereço (mesmo termo ou termo novo) não cria entrada no histórico: o "Voltar" do navegador sai da tela', async () => {
      roteador = createMemoryRouter(
        [
          { path: '/admin/usuarios', element: <AdminUsuariosPage /> },
          { path: '/outra', element: <h1>Outra página</h1> },
        ],
        { initialEntries: ['/outra', '/admin/usuarios'], initialIndex: 1 },
      );
      render(<RouterProvider router={roteador} />);
      const user = userEvent.setup();
      await screen.findByRole('button', { name: 'Buscar' });
      await user.type(campoBusca(), 'souza{Enter}');
      await waitFor(() => expect(usuarioService.listar).toHaveBeenLastCalledWith({ situacao: 'ATIVAS', busca: 'souza' }, 0));

      await user.click(botaoBuscar());
      await act(() => roteador.navigate(-1));

      expect(await screen.findByRole('heading', { name: 'Outra página' })).toBeInTheDocument();
    });

    // a rolagem segue a BuscaPage: abaixo de 768 px, só depois da resposta, até a linha do total (role="status") ou o título da lista
    describe('rolagem abaixo de 768 px (RNF-10 / CA-12)', () => {
      let rolagens; // cada chamada a scrollIntoView: o elemento e o texto dele naquele momento
      const original = Element.prototype.scrollIntoView;
      beforeEach(() => {
        rolagens = [];
        Element.prototype.scrollIntoView = vi.fn(function rolar() {
          rolagens.push({ alvo: this, texto: this.textContent.trim() });
        });
        vi.stubGlobal(
          'matchMedia',
          vi.fn((consulta) => ({ matches: consulta.includes('max-width: 767px'), media: consulta, addEventListener: vi.fn(), removeEventListener: vi.fn(), addListener: vi.fn(), removeListener: vi.fn() })),
        );
      });
      afterEach(() => {
        Element.prototype.scrollIntoView = original;
        vi.unstubAllGlobals();
      });

      it.each([
        ['com resultado', pagina([MARIA]), '1 usuário encontrado.'],
        ['sem resultado', pagina([]), ENCONTRADO_NADA],
      ])('RF-25 / CA-15, RNF-10 / CA-12: "Buscar" %s só rola até a linha do total quando a resposta chega', async (_caso, resposta, texto) => {
        const nova = pendente();
        usuarioService.listar.mockResolvedValueOnce(pagina([CARLA, MARIA, JOAO])).mockReturnValueOnce(nova.promessa);
        const user = await abrir();
        await screen.findAllByText('maria@exemplo.com');

        await user.type(campoBusca(), 'souza');
        await user.click(botaoBuscar());
        await waitFor(() => expect(usuarioService.listar).toHaveBeenCalledTimes(2));
        expect(rolagens).toHaveLength(0);

        await act(async () => nova.resolver(resposta));

        await waitFor(() => expect(rolagens.some(({ alvo, texto: rolado }) => alvo.getAttribute('role') === 'status' && rolado === texto)).toBe(true));
      });

      it('RF-25 / CA-16, RNF-10 / CA-12: depois de "Próxima", a página não volta ao topo, só rola quando a nova página chega e termina no início da lista, com "Página 2 de 2"', async () => {
        const segunda = pendente();
        usuarioService.listar.mockImplementation((_filtros, page = 0) => (page === 1 ? segunda.promessa : Promise.resolve(paginaDeContas(page))));
        const user = await abrir();
        await screen.findAllByText('pessoa20@exemplo.com');

        await user.click(screen.getByRole('button', { name: 'Próxima' }));
        await waitFor(() => expect(usuarioService.listar).toHaveBeenCalledTimes(2));
        expect(rolagens).toHaveLength(0);
        // como na BuscaPage: sem preventScrollReset, o <ScrollRestoration> do App leva a página ao topo a cada navegação
        expect(roteador.state.preventScrollReset).toBe(true);

        await act(async () => segunda.resolver(paginaDeContas(1)));
        await screen.findAllByText('pessoa25@exemplo.com');

        const noInicioDaLista = (elemento) => elemento.getAttribute('role') === 'status' || elemento.textContent.includes('Página 2 de 2');
        await waitFor(() => expect(rolagens.some(({ alvo }) => noInicioDaLista(alvo)) || noInicioDaLista(document.activeElement)).toBe(true));
      });

      it('RF-25 / CA-15, RNF-10 / CA-12: "Buscar" que muda o endereço não leva a página ao topo (preventScrollReset)', async () => {
        const user = await abrir('/admin/usuarios?pagina=2');

        await user.type(campoBusca(), 'souza{Enter}');

        await waitFor(() => expect(endereco().has('pagina')).toBe(false));
        expect(roteador.state.preventScrollReset).toBe(true);
      });
    });
  });
});
