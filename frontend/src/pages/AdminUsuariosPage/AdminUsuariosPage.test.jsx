import { act, render, screen, waitFor, within } from '@testing-library/react';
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
  roteador = createMemoryRouter([{ path: '/admin/usuarios', element: <AdminUsuariosPage /> }], { initialEntries: [entrada] });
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
    expect(usuarioService.listar.mock.calls[0][0]).toEqual(expect.objectContaining({ page: 0 }));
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
    usuarioService.listar.mockImplementation(async ({ page = 0 } = {}) =>
      pagina(page === 0 ? [CARLA, MARIA] : [JOAO], { numero: page, totalPaginas: 3, totalElementos: 45 }),
    );
    const user = userEvent.setup();
    renderizar('/admin/usuarios?pagina=2');

    await screen.findAllByText('joao@exemplo.com');
    expect(usuarioService.listar).toHaveBeenLastCalledWith(expect.objectContaining({ page: 1 }));

    await user.click(screen.getByRole('button', { name: 'Próxima' }));
    await waitFor(() => expect(usuarioService.listar).toHaveBeenLastCalledWith(expect.objectContaining({ page: 2 })));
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
    expect(botao).toBeDisabled();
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
