import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RouterProvider, createMemoryRouter } from 'react-router';

const authService = vi.hoisted(() => ({ entrar: vi.fn(), sair: vi.fn(), pedirRedefinicao: vi.fn(), redefinirSenha: vi.fn(), consultarVazamento: vi.fn() }));
vi.mock('../../services/authService', () => ({ default: authService, ...authService }));
const sessao = vi.hoisted(() => ({
  usuario: null,
  carregando: false,
  temRascunho: false,
  guardarRascunho: vi.fn(),
  retomarRascunho: vi.fn(() => null),
  formularioAlterado: false,
  marcarFormularioAlterado: vi.fn(),
  esquecer: vi.fn(),
}));
vi.mock('../../SessaoProvider', () => ({ default: ({ children }) => children, useSessao: () => sessao }));

import EsqueciSenhaPage from './EsqueciSenhaPage';

const TITULO = 'Esqueci minha senha';
const FRASE = 'Informe o e-mail da sua conta. Vamos enviar um link para você criar uma nova senha.';
const INFORME_EMAIL = 'Informe o e-mail.';
// RF-29 / CA-2 (1ª rodada do /gate da fatia 6): a mesma regra e a mesma mensagem do cadastro (RF-01 / CA-3)
const EMAIL_INVALIDO = 'Informe um e-mail válido, só com letras sem acento, números e símbolos comuns.';
// RF-29 / CA-2 (fatia 6, item 17): a mensagem repete o e-mail digitado, tirado do campo e não da resposta
const ENVIADO = (email) =>
  `Se o e-mail ${email} estiver cadastrado, você vai receber um link para criar uma nova senha. Confira também a caixa de spam.`;
const VALIDADE = 'O link vale por 30 minutos. Se você pedir outro, só o mais recente vai funcionar.';
const SE_NAO_CHEGAR = 'Se o e-mail não chegar, veja a página Ajuda.';
const MUITOS_PEDIDOS = 'Muitos pedidos. Aguarde até 1 hora e tente de novo.';
const MSG_REDE = 'Não foi possível conectar. Verifique sua internet e tente de novo.';

const erroApi = (status, mensagem, campos) => Object.assign(new Error(mensagem), { status, mensagem, campos });
const textoCompleto = (texto) => (_conteudo, elemento) =>
  elemento.textContent.replace(/\s+/g, ' ').trim() === texto &&
  ![...elemento.children].some((filho) => filho.textContent.replace(/\s+/g, ' ').trim() === texto);

const campoEmail = () => screen.getByLabelText(/^E-mail/);
const enviar = () => screen.getByRole('button', { name: 'Enviar link' });

function TelaDeLogin() {
  return <h1>Tela de login</h1>;
}

let roteador;
function renderizar(estado) {
  roteador = createMemoryRouter(
    [
      { path: '/esqueci-minha-senha', element: <EsqueciSenhaPage /> },
      { path: '/entrar', element: <TelaDeLogin /> },
      { path: '/ajuda', element: <h1>Ajuda</h1> },
    ],
    { initialEntries: [{ pathname: '/esqueci-minha-senha', state: estado }] },
  );
  return render(<RouterProvider router={roteador} />);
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

beforeEach(() => vi.resetAllMocks());

describe('EsqueciSenhaPage', () => {
  it('RF-29 / CA-1, CA-9: mostra o título, a frase, o campo "E-mail", "Enviar link" e "Voltar para entrar", sem "Cancelar"', () => {
    renderizar();

    expect(screen.getByRole('heading', { level: 1, name: TITULO })).toBeInTheDocument();
    expect(screen.getByText(textoCompleto(FRASE))).toBeInTheDocument();
    expect(campoEmail()).toBeInTheDocument();
    expect(enviar()).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Voltar para entrar' })).toHaveAttribute('href', '/entrar');
    expect(screen.queryByRole('button', { name: 'Cancelar' })).not.toBeInTheDocument();
    expect(authService.pedirRedefinicao).not.toHaveBeenCalled();
  });

  it('RNF-10 / CA-9, CA-14: o campo é obrigatório, de e-mail, com autocomplete e teclado de e-mail; a aba é "Esqueci minha senha · Tsugira"', () => {
    renderizar();

    expect(campoEmail()).toHaveAttribute('type', 'email');
    expect(campoEmail()).toHaveAttribute('autocomplete', 'email');
    expect(campoEmail()).toHaveAttribute('inputmode', 'email');
    expect(campoEmail()).toBeRequired();
    expect(document.title).toBe('Esqueci minha senha · Tsugira');
  });

  it('RF-29 / CA-9, RS-33: vinda do login com state.email, abre com o e-mail no campo', () => {
    renderizar({ email: 'maria@exemplo.com' });

    expect(campoEmail()).toHaveValue('maria@exemplo.com');
  });

  it('RF-29 / CA-9: sem estado, o campo abre vazio', () => {
    renderizar();

    expect(campoEmail()).toHaveValue('');
  });

  it('RF-29 / CA-9: "Voltar para entrar" leva ao login sem chamar a API', async () => {
    const user = userEvent.setup();
    renderizar();

    await user.click(screen.getByRole('link', { name: 'Voltar para entrar' }));

    expect(await screen.findByRole('heading', { name: 'Tela de login' })).toBeInTheDocument();
    expect(authService.pedirRedefinicao).not.toHaveBeenCalled();
  });

  it('RF-29 / CA-1, RS-17: com o e-mail vazio, mostra "Informe o e-mail." junto do campo e não chama a API', async () => {
    const user = userEvent.setup();
    renderizar();

    await user.click(enviar());

    expect(await screen.findByText(INFORME_EMAIL)).toBeInTheDocument();
    expect(campoEmail()).toHaveAccessibleDescription(expect.stringContaining(INFORME_EMAIL));
    expect(authService.pedirRedefinicao).not.toHaveBeenCalled();
  });

  // Fase 6 (RNF-10 / CA-21; 03-seguranca.md, RS-17): "Esqueci minha senha" fica sem resumo de erros (resposta única do RS-36)
  it('RS-17, RS-36: Esqueci minha senha não mostra resumo de erros', async () => {
    const user = userEvent.setup();
    renderizar();

    await user.click(enviar());

    await waitFor(() => expect(campoEmail()).toHaveAccessibleDescription(expect.stringContaining(INFORME_EMAIL)));
    expect(screen.queryByRole('group', { name: /^Corrija \d+ campos? para continuar\.$/ })).not.toBeInTheDocument();
    expect(screen.queryByText(/Corrija \d+ campos?/)).not.toBeInTheDocument();
    expect(authService.pedirRedefinicao).not.toHaveBeenCalled();
  });

  it('RF-29 / CA-2, RS-36: depois do 202, o campo e o botão dão lugar à mensagem com o e-mail digitado, que recebe o foco', async () => {
    // o corpo da resposta não muda (RS-36): a tela não usa nada dele
    authService.pedirRedefinicao.mockResolvedValue({ email: 'outro@exemplo.com' });
    const user = userEvent.setup();
    renderizar();

    await user.type(campoEmail(), 'maria@exemplo.com');
    await user.click(enviar());

    const mensagem = await screen.findByText(textoCompleto(ENVIADO('maria@exemplo.com')));
    expect(authService.pedirRedefinicao).toHaveBeenCalledOnce();
    expect(authService.pedirRedefinicao.mock.calls[0][0]).toEqual({ email: 'maria@exemplo.com' });
    expect(screen.queryByLabelText(/^E-mail/)).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Enviar link' })).not.toBeInTheDocument();
    expect(document.body.textContent).not.toContain('outro@exemplo.com');
    // o foco vai para a mensagem (ou para o bloco que a contém), para o leitor de tela lê-la
    await waitFor(() => expect(document.activeElement).not.toBe(document.body));
    expect(document.activeElement.contains(mensagem) || mensagem.contains(document.activeElement)).toBe(true);
  });

  it('RF-29 / CA-2: a mensagem do 202 continua com a validade do link, a página Ajuda e "Voltar para entrar"', async () => {
    authService.pedirRedefinicao.mockResolvedValue(undefined);
    const user = userEvent.setup();
    renderizar();

    await user.type(campoEmail(), 'maria@exemplo.com');
    await user.click(enviar());

    await screen.findByText(textoCompleto(ENVIADO('maria@exemplo.com')));
    expect(screen.getByText(textoCompleto(VALIDADE))).toBeInTheDocument();
    const ajuda = screen.getByText(textoCompleto(SE_NAO_CHEGAR));
    expect(ajuda.querySelector('a') ?? ajuda.closest('a')).toHaveAttribute('href', '/ajuda');
    expect(screen.getByRole('link', { name: 'Ajuda' })).toHaveAttribute('href', '/ajuda');
    expect(screen.getByRole('link', { name: 'Voltar para entrar' })).toHaveAttribute('href', '/entrar');
  });

  it('RF-29 / CA-3, RS-36: e-mail sem conta recebe a mesma mensagem, com o e-mail digitado', async () => {
    authService.pedirRedefinicao.mockResolvedValue(undefined);
    const user = userEvent.setup();
    renderizar();

    await user.type(campoEmail(), 'ninguem@exemplo.com');
    await user.click(enviar());

    expect(await screen.findByText(textoCompleto(ENVIADO('ninguem@exemplo.com')))).toBeInTheDocument();
  });

  it('RF-29 / CA-7, RS-38: com o 429, mostra "Muitos pedidos. Aguarde até 1 hora e tente de novo." junto do formulário, que continua', async () => {
    authService.pedirRedefinicao.mockRejectedValue(erroApi(429, MUITOS_PEDIDOS));
    const user = userEvent.setup();
    renderizar();

    await user.type(campoEmail(), 'maria@exemplo.com');
    await user.click(enviar());

    const alerta = await screen.findByRole('alert');
    expect(alerta).toHaveTextContent(MUITOS_PEDIDOS);
    expect(alerta.closest('form') ?? alerta.parentElement).toContainElement(enviar());
    expect(campoEmail()).toHaveValue('maria@exemplo.com');
    expect(screen.queryByText(textoCompleto(ENVIADO('maria@exemplo.com')))).not.toBeInTheDocument();
  });

  it('RNF-10 / CA-16: com falha de rede, mostra a mensagem do apiClient junto do formulário e não diz que o link foi enviado', async () => {
    authService.pedirRedefinicao.mockRejectedValue(erroApi(0, MSG_REDE));
    const user = userEvent.setup();
    renderizar();

    await user.type(campoEmail(), 'maria@exemplo.com');
    await user.click(enviar());

    expect(await screen.findByRole('alert')).toHaveTextContent(MSG_REDE);
    expect(enviar()).toBeEnabled();
    expect(screen.queryByText(/estiver cadastrado/)).not.toBeInTheDocument();
  });

  it('RNF-09 / CA-2: enquanto a API não responde, "Enviar link" fica desabilitado, com aria-busy, e um segundo clique não envia de novo', async () => {
    const resposta = pendente();
    authService.pedirRedefinicao.mockReturnValue(resposta.promessa);
    const user = userEvent.setup();
    renderizar();

    await user.type(campoEmail(), 'maria@exemplo.com');
    await user.click(enviar());

    const botao = screen.getByRole('button', { name: /Enviar link|Enviando/ });
    // Fase 7 (RNF-09, F7-17): o Button no carregando continua focável: aria-disabled no lugar do atributo disabled
    expect(botao).toHaveAttribute('aria-disabled', 'true');
    expect(botao).not.toHaveAttribute('disabled');
    expect(botao).toHaveAttribute('aria-busy', 'true');
    await user.click(botao);
    expect(authService.pedirRedefinicao).toHaveBeenCalledOnce();

    await act(async () => resposta.resolver(undefined));
    expect(await screen.findByText(textoCompleto(ENVIADO('maria@exemplo.com')))).toBeInTheDocument();
  });

  it('RS-36: depois do 202, a mensagem repete o e-mail digitado, como texto', async () => {
    // "&amp" sem ponto e vírgula vira "&" se for lido como HTML; "<" e ">" não passam da regra de formato do cadastro (RF-29 / CA-2)
    const comMarcacao = 'maria&amp@exemplo.com';
    authService.pedirRedefinicao.mockResolvedValue(undefined);
    const user = userEvent.setup();
    renderizar();

    await user.type(campoEmail(), comMarcacao);
    await user.click(enviar());

    expect(await screen.findByText(textoCompleto(ENVIADO(comMarcacao)))).toBeInTheDocument();
    expect(document.body.textContent).not.toContain('maria&@exemplo.com');
  });

  it('RF-29 / CA-2: na mensagem do 202, só o e-mail digitado fica em negrito, num elemento próprio com classe (a que quebra a linha)', async () => {
    authService.pedirRedefinicao.mockResolvedValue(undefined);
    const user = userEvent.setup();
    renderizar();

    await user.type(campoEmail(), 'maria@exemplo.com');
    await user.click(enviar());

    const mensagem = await screen.findByText(textoCompleto(ENVIADO('maria@exemplo.com')));
    const email = within(mensagem).getByText('maria@exemplo.com');
    expect(email.tagName).toMatch(/^(STRONG|B)$/);
    expect(email.textContent).toBe('maria@exemplo.com');
    expect(email.className).toMatch(/\S/);
  });

  it('RF-29 / CA-2: "Usar outro e-mail" volta ao formulário com o e-mail digitado no campo e o foco nele, sem chamar a API', async () => {
    authService.pedirRedefinicao.mockResolvedValue(undefined);
    const user = userEvent.setup();
    renderizar();

    await user.type(campoEmail(), 'maria@exemplo.com');
    await user.click(enviar());
    await screen.findByText(textoCompleto(ENVIADO('maria@exemplo.com')));

    await user.click(screen.getByRole('button', { name: 'Usar outro e-mail' }));

    expect(campoEmail()).toHaveValue('maria@exemplo.com');
    await waitFor(() => expect(campoEmail()).toHaveFocus());
    expect(enviar()).toBeEnabled();
    expect(screen.queryByText(textoCompleto(ENVIADO('maria@exemplo.com')))).not.toBeInTheDocument();
    expect(authService.pedirRedefinicao).toHaveBeenCalledOnce();
  });

  it.each([
    ['sem o domínio', 'maria@'],
    ['com acento', 'joão@exemplo.com'],
  ])('RF-29 / CA-2, RF-01 / CA-3: e-mail %s mostra, ao sair do campo, a mensagem do cadastro junto dele; enviar assim não chama a API', async (_caso, email) => {
    const user = userEvent.setup();
    renderizar();

    await user.type(campoEmail(), email);
    await user.tab();

    await waitFor(() => expect(campoEmail()).toHaveAccessibleDescription(expect.stringContaining(EMAIL_INVALIDO)));
    await user.click(enviar());
    expect(authService.pedirRedefinicao).not.toHaveBeenCalled();
    expect(campoEmail()).toHaveAccessibleDescription(expect.stringContaining(EMAIL_INVALIDO));
  });

  it('RF-29 / CA-2, critério 3: sair do campo vazio não mostra erro', async () => {
    const user = userEvent.setup();
    renderizar();

    await user.click(campoEmail());
    await user.tab();

    expect(screen.queryByText(INFORME_EMAIL)).not.toBeInTheDocument();
    expect(screen.queryByText(EMAIL_INVALIDO)).not.toBeInTheDocument();
  });

  it('RS-33: o e-mail não vai para o endereço da página', async () => {
    authService.pedirRedefinicao.mockResolvedValue(undefined);
    const user = userEvent.setup();
    renderizar({ email: 'maria@exemplo.com' });

    await user.click(enviar());

    await screen.findByText(textoCompleto(ENVIADO('maria@exemplo.com')));
    const { pathname, search, hash } = roteador.state.location;
    expect(pathname + search + hash).toBe('/esqueci-minha-senha');
  });
});
