import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Link, MemoryRouter, Route, Routes, useLocation } from 'react-router';

const usuarioService = vi.hoisted(() => ({ buscarEu: vi.fn(), cadastrarCidadao: vi.fn() }));
const authService = vi.hoisted(() => ({ entrar: vi.fn(), sair: vi.fn() }));
// o SessaoProvider registra a função do 401 com apiClient.aoReceber401: o teste a chama para simular a sessão vencida
const apiClient = vi.hoisted(() => ({ aoReceber401: vi.fn(), get: vi.fn(), post: vi.fn(), put: vi.fn(), delete: vi.fn() }));
vi.mock('../../services/usuarioService', () => ({ default: usuarioService, ...usuarioService }));
vi.mock('../../services/authService', () => ({ default: authService, ...authService }));
vi.mock('../../services/apiClient', () => ({ default: apiClient, ...apiClient }));

import SessaoProvider, { useSessao } from '../../SessaoProvider';
import LoginPage from './LoginPage';

const erroApi = (status, mensagem) => Object.assign(new Error(mensagem), { status, mensagem });
const CIDADAO = { id: 1, nome: 'Maria Souza', email: 'maria@exemplo.com', dataNascimento: '1990-05-10', perfil: 'CIDADAO', ativo: true };
const RESUMO = { id: 1, nome: 'Maria Souza', email: 'maria@exemplo.com', perfil: 'CIDADAO', ativo: true };
const CREDENCIAIS_INCORRETAS = 'E-mail ou senha incorretos. Confira os dados e tente de novo.';
const MUITAS_TENTATIVAS = 'Muitas tentativas. Aguarde 15 minutos e tente de novo.';
const MSG_REDE = 'Não foi possível conectar. Verifique sua internet e tente de novo.';
const CONTA_CRIADA = 'Conta criada. Entre para continuar.';
// Fase 6, item 4 (RF-01 / CA-14, RF-03 / CA-10): a frase manda ao caso da Ajuda, pelo link "veja o que fazer na Ajuda"
const CONFIRA_O_EMAIL =
  'Confira se o e-mail está certo: é para ele que enviaremos o link se você esquecer a senha. Se estiver errado, veja o que fazer na Ajuda.';
const LINK_AJUDA = 'veja o que fazer na Ajuda';
const DESTINO_AJUDA = '/ajuda#email-ou-data-errados';
const SESSAO_EXPIRADA = 'Sua sessão terminou por inatividade. Entre de novo para continuar.';
const SESSAO_EXPIRADA_COM_RASCUNHO = 'Sua sessão terminou por inatividade. Entre de novo para continuar de onde parou.';

// a tela de destino depois do login: mostra o endereço e se recebeu state.focarTitulo
function Destino() {
  const { pathname, search, hash, state } = useLocation();
  return (
    <>
      <h1>Tela de destino</h1>
      <p>Local: {pathname + search + hash}</p>
      <p>Focar título: {state?.focarTitulo ? 'sim' : 'não'}</p>
    </>
  );
}

// faz o papel da página que recebeu o 401 no envio de um formulário (RF-06 / CA-8)
function PaginaComFormulario() {
  const { guardarRascunho } = useSessao();
  return (
    <>
      <button type="button" onClick={() => guardarRascunho('/minhas-inscricoes', { nome: 'Maria Souza Lima' })}>
        Simular rascunho da página
      </button>
      {/* como os links do menu: levam ao login e a outra tela sem estado na navegação */}
      <Link to="/sobre-o-nome">Outra tela</Link>
      <Link to="/entrar">Ir ao login pelo menu</Link>
    </>
  );
}

// UC-03: a LoginPage entra pelo entrar() do SessaoProvider
function renderizar(entrada = '/entrar') {
  return render(
    <MemoryRouter initialEntries={[entrada]}>
      <SessaoProvider>
        <PaginaComFormulario />
        <Routes>
          <Route path="/entrar" element={<LoginPage />} />
          <Route path="*" element={<Destino />} />
        </Routes>
      </SessaoProvider>
    </MemoryRouter>,
  );
}

// o login responde 200 e, em seguida, o buscarEu do entrar responde com a conta (decisão (a) do PR 4)
function loginAceito() {
  authService.entrar.mockResolvedValue(RESUMO);
  usuarioService.buscarEu.mockRejectedValueOnce(erroApi(401, 'Sessão inválida.')).mockResolvedValueOnce(CIDADAO);
}

function disparar401() {
  const registrada = apiClient.aoReceber401.mock.calls.at(-1)?.[0];
  if (typeof registrada !== 'function') throw new Error('o SessaoProvider não registrou a função do 401 com aoReceber401');
  act(() => registrada());
}

// o texto pode estar dividido em mais de um elemento (o link "Ajuda" no meio): compara o texto do menor elemento que o contém
const textoCompleto = (texto) => (_conteudo, elemento) =>
  elemento.textContent.replace(/\s+/g, ' ').trim() === texto &&
  ![...elemento.children].some((filho) => filho.textContent.replace(/\s+/g, ' ').trim() === texto);

async function entrarCom(user, email, senha) {
  if (email) await user.type(screen.getByLabelText(/e-mail/i), email);
  if (senha) await user.type(screen.getByLabelText(/^Senha/), senha);
  await user.click(screen.getByRole('button', { name: 'Entrar' }));
}

beforeEach(() => {
  vi.resetAllMocks();
  usuarioService.buscarEu.mockRejectedValue(erroApi(401, 'Sessão inválida.'));
  authService.sair.mockResolvedValue(undefined);
});

describe('LoginPage', () => {
  it('RF-04 / CA-1: envia e-mail e senha pelo entrar da sessão', async () => {
    authService.entrar.mockResolvedValue({ id: 1, nome: 'Maria Souza', email: 'maria@exemplo.com', perfil: 'CIDADAO', ativo: true });
    const user = userEvent.setup();
    renderizar();

    await entrarCom(user, 'maria@exemplo.com', 'Tsugira#2026a');

    await waitFor(() => expect(authService.entrar).toHaveBeenCalledOnce());
    expect(authService.entrar.mock.calls[0][0]).toEqual({ email: 'maria@exemplo.com', senha: 'Tsugira#2026a' });
  });

  it('RF-04 / CA-2, RNF-10 / CA-4: senha errada mostra "E-mail ou senha incorretos. Confira os dados e tente de novo.", com o foco na mensagem', async () => {
    authService.entrar.mockRejectedValue(erroApi(401, CREDENCIAIS_INCORRETAS));
    const user = userEvent.setup();
    renderizar();

    await entrarCom(user, 'maria@exemplo.com', 'errada123');

    const mensagem = await screen.findByRole('alert');
    expect(mensagem).toHaveTextContent(CREDENCIAIS_INCORRETAS);
    await waitFor(() => expect(mensagem).toHaveFocus());
  });

  it('RF-04 / CA-6, RS-04, RNF-10 / CA-4: a tela de login mostra a mensagem de bloqueio, com o foco nela', async () => {
    authService.entrar.mockRejectedValue(erroApi(429, MUITAS_TENTATIVAS));
    const user = userEvent.setup();
    renderizar();

    await entrarCom(user, 'maria@exemplo.com', 'Tsugira#2026a');

    const mensagem = await screen.findByRole('alert');
    expect(mensagem).toHaveTextContent(MUITAS_TENTATIVAS);
    await waitFor(() => expect(mensagem).toHaveFocus());
  });

  it('RF-06 / CA-7: o 401 do próprio login não mostra a mensagem de sessão expirada', async () => {
    authService.entrar.mockImplementation(() => {
      apiClient.aoReceber401.mock.calls.at(-1)?.[0]?.();
      return Promise.reject(erroApi(401, CREDENCIAIS_INCORRETAS));
    });
    const user = userEvent.setup();
    renderizar();

    await entrarCom(user, 'maria@exemplo.com', 'errada123');

    expect(await screen.findByText(CREDENCIAIS_INCORRETAS)).toBeInTheDocument();
    expect(screen.queryByText(/Sua sessão terminou/)).not.toBeInTheDocument();
  });

  it('RF-04 / CA-1, RNF-10 / CA-4: com o entrar rejeitado pela falha do buscarEu, mostra a mensagem de falha de rede com o foco e não navega', async () => {
    authService.entrar.mockResolvedValue(RESUMO);
    authService.sair.mockResolvedValue(undefined);
    usuarioService.buscarEu
      .mockRejectedValueOnce(erroApi(401, 'Sessão inválida.'))
      .mockRejectedValueOnce(erroApi(500, 'Ocorreu um erro inesperado. Tente de novo mais tarde.'));
    const user = userEvent.setup();
    renderizar();

    await entrarCom(user, 'maria@exemplo.com', 'Tsugira#2026a');

    const mensagem = await screen.findByRole('alert');
    expect(mensagem).toHaveTextContent(MSG_REDE);
    await waitFor(() => expect(mensagem).toHaveFocus());
    expect(screen.getByRole('heading', { name: 'Entrar' })).toBeInTheDocument();
    expect(screen.queryByText('Tela de destino')).not.toBeInTheDocument();
  });

  it('RF-04 / CA-7: tem o link "Ainda não tem conta? Criar conta", que leva ao cadastro sem chamar a API', async () => {
    const user = userEvent.setup();
    renderizar();

    const link = screen.getByRole('link', { name: /Criar conta$/ });
    expect(link).toHaveAttribute('href', '/cadastro');
    expect(link.parentElement).toHaveTextContent(/Ainda não tem conta\?\s*Criar conta/);

    await user.click(link);

    expect(await screen.findByText('Local: /cadastro')).toBeInTheDocument();
    expect(authService.entrar).not.toHaveBeenCalled();
  });

  it('RF-01 / CA-11, RNF-10 / CA-4: vindo do cadastro, mostra "Conta criada. Entre para continuar.", preenche o e-mail e põe o foco em "Senha", vazia', async () => {
    renderizar({ pathname: '/entrar', state: { mensagem: CONTA_CRIADA, email: 'maria@exemplo.com' } });

    expect(screen.getByText(CONTA_CRIADA)).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'E-mail' })).toHaveValue('maria@exemplo.com');
    expect(screen.getByLabelText(/^Senha/)).toHaveValue('');
    await waitFor(() => expect(screen.getByLabelText(/^Senha/)).toHaveFocus());
    expect(authService.entrar).not.toHaveBeenCalled();
  });

  it('RF-01 / CA-11, RNF-10 / CA-4: o foco em "Senha" não rola a tela, para "Conta criada." continuar visível em 360 px', async () => {
    const focar = vi.spyOn(HTMLElement.prototype, 'focus');
    renderizar({ pathname: '/entrar', state: { mensagem: CONTA_CRIADA, email: 'maria@exemplo.com' } });

    await waitFor(() => expect(screen.getByLabelText(/^Senha/)).toHaveFocus());
    const chamada = focar.mock.contexts.findIndex((elemento) => elemento === screen.getByLabelText(/^Senha/));
    expect(focar.mock.calls[chamada]).toEqual([{ preventScroll: true }]);
    focar.mockRestore();
  });

  // acompanhou o contrato (Fase 6, item 4; RF-01 / CA-14): antes, "fale com a equipe pela página Ajuda.", com "Ajuda" como link para /ajuda
  it('RF-01 / CA-14: vindo do cadastro, mostra o e-mail cadastrado e a frase exata, com "veja o que fazer na Ajuda" como link para /ajuda#email-ou-data-errados, sem state.focarTitulo', async () => {
    const user = userEvent.setup();
    renderizar({ pathname: '/entrar', state: { mensagem: CONTA_CRIADA, email: 'maria@exemplo.com' } });

    expect(screen.getByText(/maria@exemplo\.com/)).toBeInTheDocument();
    const frase = screen.getByText(textoCompleto(CONFIRA_O_EMAIL));
    const ajuda = within(frase).getByRole('link', { name: LINK_AJUDA });
    expect(ajuda).toHaveAttribute('href', DESTINO_AJUDA);

    await user.click(ajuda);

    expect(await screen.findByText(`Local: ${DESTINO_AJUDA}`)).toBeInTheDocument();
    // o foco vai ao título do caso, pela leitura do fragmento na Ajuda, e não ao título da página (UC-42)
    expect(screen.getByText('Focar título: não')).toBeInTheDocument();
  });

  // acompanhou o contrato (Fase 6, item 4; RF-01 / CA-14): o nome do link mudou
  it('RF-01 / CA-14: aberta direto, sem state.email, não mostra o e-mail conferido, a frase nem o link da Ajuda', () => {
    renderizar();

    expect(screen.queryByText(textoCompleto(CONFIRA_O_EMAIL))).not.toBeInTheDocument();
    expect(screen.queryByText(/Confira se o e-mail está certo/)).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: LINK_AJUDA })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Ajuda' })).not.toBeInTheDocument();
    expect(screen.queryByText(CONTA_CRIADA)).not.toBeInTheDocument();
  });

  it('RS-33, RF-01 / CA-14: o e-mail no endereço do login é ignorado', () => {
    renderizar('/entrar?email=maria@exemplo.com&mensagem=Conta%20criada');

    expect(screen.getByRole('textbox', { name: 'E-mail' })).toHaveValue('');
    expect(screen.queryByText(/Confira se o e-mail está certo/)).not.toBeInTheDocument();
  });

  it('RNF-10 / CA-9: "E-mail" tem type, autocomplete e inputmode de e-mail; "Senha" tem autocomplete current-password', () => {
    renderizar();

    const email = screen.getByRole('textbox', { name: 'E-mail' });
    expect(email).toHaveAttribute('type', 'email');
    expect(email).toHaveAttribute('autocomplete', 'email');
    expect(email).toHaveAttribute('inputmode', 'email');
    expect(screen.getByLabelText(/^Senha/)).toHaveAttribute('autocomplete', 'current-password');
  });

  describe('volta à tela de origem (RF-04 / CA-8, RS-43)', () => {
    it('RF-04 / CA-8, RNF-10 / CA-4: quem entra direto pela tela de login vai para a página inicial, com state.focarTitulo', async () => {
      loginAceito();
      const user = userEvent.setup();
      renderizar();

      await entrarCom(user, 'maria@exemplo.com', 'Tsugira#2026a');

      expect(await screen.findByText('Local: /')).toBeInTheDocument();
      expect(screen.getByText('Focar título: sim')).toBeInTheDocument();
    });

    it('RF-04 / CA-8: com state.destino "/minhas-inscricoes", vai para essa tela depois de entrar', async () => {
      loginAceito();
      const user = userEvent.setup();
      renderizar({ pathname: '/entrar', state: { destino: '/minhas-inscricoes' } });

      await entrarCom(user, 'maria@exemplo.com', 'Tsugira#2026a');

      expect(await screen.findByText('Local: /minhas-inscricoes')).toBeInTheDocument();
      expect(screen.getByText('Focar título: sim')).toBeInTheDocument();
    });

    it('RS-43: depois do login, caminho interno é respeitado, com consulta e fragmento', async () => {
      loginAceito();
      const user = userEvent.setup();
      renderizar({ pathname: '/entrar', state: { destino: '/minhas-inscricoes?pagina=2#topo' } });

      await entrarCom(user, 'maria@exemplo.com', 'Tsugira#2026a');

      expect(await screen.findByText('Local: /minhas-inscricoes?pagina=2#topo')).toBeInTheDocument();
    });

    it.each(['https://exemplo.org', '//exemplo.org', '/\\exemplo.org', 'javascript:alert(1)', 'data:text/html,x', ''])(
      'RS-43: depois do login, destino que não é caminho interno (%j) leva à página inicial',
      async (destino) => {
        loginAceito();
        const user = userEvent.setup();
        renderizar({ pathname: '/entrar', state: { destino } });

        await entrarCom(user, 'maria@exemplo.com', 'Tsugira#2026a');

        expect(await screen.findByText('Local: /')).toBeInTheDocument();
        expect(screen.queryByRole('alert')).not.toBeInTheDocument();
      },
    );

    // acesso com sessão ativa (RS-43, AS-1): tela de acesso não é destino
    it('RF-04 / CA-8, RS-43: entrar com o destino /cadastro no estado leva à página inicial', async () => {
      loginAceito();
      const user = userEvent.setup();
      renderizar({ pathname: '/entrar', state: { destino: '/cadastro' } });

      await entrarCom(user, 'maria@exemplo.com', 'Tsugira#2026a');

      expect(await screen.findByText(/^Local: /)).toHaveTextContent(/^Local: \/$/);
      expect(screen.getByText('Focar título: sim')).toBeInTheDocument();
    });

    it('RS-43: destino no endereço do login é ignorado (/entrar?destino=/minhas-inscricoes, sem estado, leva à página inicial)', async () => {
      loginAceito();
      const user = userEvent.setup();
      renderizar('/entrar?destino=/minhas-inscricoes');

      await entrarCom(user, 'maria@exemplo.com', 'Tsugira#2026a');

      expect(await screen.findByText('Local: /')).toBeInTheDocument();
    });
  });

  describe('sessão expirada (RF-06 / CA-7, CA-8)', () => {
    // Maria está em "Minhas inscrições" com a sessão aberta; a próxima chamada responde 401
    async function sessaoVencida() {
      usuarioService.buscarEu.mockResolvedValueOnce(CIDADAO);
      renderizar('/minhas-inscricoes?pagina=2#topo');
      await screen.findByText('Local: /minhas-inscricoes?pagina=2#topo');
      await waitFor(() => expect(usuarioService.buscarEu).toHaveBeenCalled());
      await act(async () => {});
      disparar401();
    }

    it('RF-06 / CA-7: sem rascunho, o login mostra "Sua sessão terminou por inatividade. Entre de novo para continuar."', async () => {
      await sessaoVencida();

      expect(await screen.findByText(SESSAO_EXPIRADA)).toBeInTheDocument();
      expect(screen.queryByText(SESSAO_EXPIRADA_COM_RASCUNHO)).not.toBeInTheDocument();
    });

    it('RF-06 / CA-7, CA-8: a LoginPage montada com temRascunho falso troca a mensagem quando guardarRascunho é chamado', async () => {
      const user = userEvent.setup();
      await sessaoVencida();
      await screen.findByText(SESSAO_EXPIRADA);

      await user.click(screen.getByRole('button', { name: 'Simular rascunho da página' }));

      expect(await screen.findByText(SESSAO_EXPIRADA_COM_RASCUNHO)).toBeInTheDocument();
      expect(screen.queryByText(SESSAO_EXPIRADA)).not.toBeInTheDocument();
    });

    it('RS-43, RF-06 / CA-7: sessão expirada volta à tela de origem depois do login, com consulta e fragmento', async () => {
      const user = userEvent.setup();
      await sessaoVencida();
      await screen.findByText(SESSAO_EXPIRADA);
      authService.entrar.mockResolvedValue(RESUMO);
      usuarioService.buscarEu.mockResolvedValueOnce(CIDADAO);

      await entrarCom(user, 'maria@exemplo.com', 'Tsugira#2026a');

      expect(await screen.findByText('Local: /minhas-inscricoes?pagina=2#topo')).toBeInTheDocument();
      expect(screen.getByText('Focar título: sim')).toBeInTheDocument();
    });

    // portão de qualidade do PR 4: a mensagem vem só de location.state.sessaoExpirada, não do SessaoProvider
    it('RF-06 / CA-7: aberta com location.state.sessaoExpirada, mostra "Sua sessão terminou por inatividade. Entre de novo para continuar.", sem sessão anterior no provedor', async () => {
      renderizar({ pathname: '/entrar', state: { destino: '/minhas-inscricoes', sessaoExpirada: true } });

      expect(await screen.findByText(SESSAO_EXPIRADA)).toBeInTheDocument();
    });

    // pedido do usuário (2026-12-05): é orientação, não erro; anunciado com calma (status), nunca como alerta
    it('RF-06 / CA-7, RNF-10: o aviso de sessão expirada é informativo (role="status"), não de erro (role="alert")', async () => {
      renderizar({ pathname: '/entrar', state: { destino: '/minhas-inscricoes', sessaoExpirada: true } });

      expect(await screen.findByRole('status')).toHaveTextContent(SESSAO_EXPIRADA);
      expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });

    it('RF-06 / CA-7, CA-8: com rascunho, o aviso de sessão expirada também é informativo (role="status"), não de erro', async () => {
      const user = userEvent.setup();
      await sessaoVencida();
      await screen.findByText(SESSAO_EXPIRADA);

      await user.click(screen.getByRole('button', { name: 'Simular rascunho da página' }));

      expect(await screen.findByRole('status')).toHaveTextContent(SESSAO_EXPIRADA_COM_RASCUNHO);
      expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });

    it('RF-06 / CA-7: o aviso de sessão expirada vem antes do cartão do formulário e fora dele', async () => {
      renderizar({ pathname: '/entrar', state: { destino: '/minhas-inscricoes', sessaoExpirada: true } });

      const aviso = await screen.findByText(SESSAO_EXPIRADA);
      const cartao = screen.getByRole('button', { name: 'Entrar' }).closest('form').parentElement;
      expect(cartao.contains(aviso)).toBe(false);
      expect(aviso.compareDocumentPosition(cartao) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    });

    it('RNF-10 / CA-4: aberta com state.sessaoExpirada, põe o foco em "E-mail" e mostra "Sua sessão terminou por inatividade. Entre de novo para continuar."', async () => {
      renderizar({ pathname: '/entrar', state: { destino: '/minhas-inscricoes', sessaoExpirada: true } });

      await waitFor(() => expect(screen.getByLabelText(/^E-mail/)).toHaveFocus());
      expect(screen.getByText(SESSAO_EXPIRADA)).toBeInTheDocument();
    });

    it('RNF-10 / CA-4: depois do 401 com a pessoa logada, o login de sessão expirada abre com o foco em "E-mail"', async () => {
      await sessaoVencida();

      expect(await screen.findByText(SESSAO_EXPIRADA)).toBeInTheDocument();
      await waitFor(() => expect(screen.getByLabelText(/^E-mail/)).toHaveFocus());
    });

    // o foco vai direto ao E-mail: sem a ligação, quem usa leitor de tela não ouve o aviso que fica acima do cartão
    it('RF-06 / CA-7, RNF-10 / CA-4: com o aviso de sessão expirada, o campo "E-mail" é descrito por ele (aria-describedby com "aviso-de-sessao")', async () => {
      renderizar({ pathname: '/entrar', state: { destino: '/minhas-inscricoes', sessaoExpirada: true } });

      await screen.findByText(SESSAO_EXPIRADA);
      const email = screen.getByLabelText(/^E-mail/);
      expect((email.getAttribute('aria-describedby') ?? '').split(' ')).toContain('aviso-de-sessao');
      expect(email).toHaveAccessibleDescription(SESSAO_EXPIRADA);
    });

    it('RF-06 / CA-7, CA-8, RNF-10 / CA-4: com rascunho, o "E-mail" passa a ser descrito pela mensagem "de onde parou"', async () => {
      const user = userEvent.setup();
      await sessaoVencida();
      await screen.findByText(SESSAO_EXPIRADA);

      await user.click(screen.getByRole('button', { name: 'Simular rascunho da página' }));

      await screen.findByText(SESSAO_EXPIRADA_COM_RASCUNHO);
      expect(screen.getByLabelText(/^E-mail/)).toHaveAccessibleDescription(SESSAO_EXPIRADA_COM_RASCUNHO);
    });

    // acompanhou o contrato (Fase 6, item 6; RF-06 / CA-7): antes, o aviso ficava junto do erro, e o "E-mail" era descrito pelos dois
    it('RF-06 / CA-7, RNF-10 / CA-4: com o aviso de sessão e o e-mail em branco, o aviso sai e o "E-mail" passa a ser descrito só pelo erro', async () => {
      const user = userEvent.setup();
      renderizar({ pathname: '/entrar', state: { destino: '/minhas-inscricoes', sessaoExpirada: true } });
      await screen.findByText(SESSAO_EXPIRADA);

      await user.click(screen.getByRole('button', { name: 'Entrar' }));

      const email = screen.getByLabelText(/^E-mail/);
      await waitFor(() => expect(email).toHaveAttribute('aria-invalid', 'true'));
      await waitFor(() => expect(screen.queryByText(SESSAO_EXPIRADA)).not.toBeInTheDocument());
      expect(email.getAttribute('aria-describedby').split(' ')).toEqual(['email-erro']);
      expect(email).toHaveAccessibleDescription(/^Erro: .+/);
      expect(document.getElementById('aviso-de-sessao')).toBeNull();
      expect(authService.entrar).not.toHaveBeenCalled();
    });

    // Fase 6, item 6 (RF-06 / CA-7, RF-04 / CA-11): qualquer recusa, da tela ou do servidor, tira o aviso de sessão expirada, que não volta
    it.each([
      ['recusa na tela (e-mail em branco)', null, '', 'Tsugira#2026a'],
      ['recusa na tela (senha em branco)', null, 'maria@exemplo.com', ''],
      ['401 do login', erroApi(401, CREDENCIAIS_INCORRETAS), 'maria@exemplo.com', 'errada123'],
      ['429 do login', erroApi(429, MUITAS_TENTATIVAS), 'maria@exemplo.com', 'Tsugira#2026a'],
      ['falha de rede', erroApi(0, MSG_REDE), 'maria@exemplo.com', 'Tsugira#2026a'],
    ])('RF-06 / CA-7, RF-04 / CA-11: %s tira o aviso de sessão expirada, que não volta enquanto a tela está aberta', async (_caso, erro, email, senha) => {
      if (erro) authService.entrar.mockRejectedValue(erro);
      const user = userEvent.setup();
      renderizar({ pathname: '/entrar', state: { destino: '/minhas-inscricoes', sessaoExpirada: true } });
      await screen.findByText(SESSAO_EXPIRADA);

      await entrarCom(user, email, senha);

      if (erro) expect(await screen.findByText(erro.mensagem)).toBeInTheDocument();
      else expect(authService.entrar).not.toHaveBeenCalled();
      await waitFor(() => expect(screen.queryByText(/Sua sessão terminou/)).not.toBeInTheDocument());

      await user.type(screen.getByLabelText(/^Senha/), 'x');
      expect(screen.queryByText(/Sua sessão terminou/)).not.toBeInTheDocument();
    });

    it('RF-06 / CA-7, CA-8, RF-04 / CA-11: com rascunho, a recusa na tela tira o aviso "de onde parou", e o rascunho continua guardado', async () => {
      const user = userEvent.setup();
      await sessaoVencida();
      await user.click(screen.getByRole('button', { name: 'Simular rascunho da página' }));
      await screen.findByText(SESSAO_EXPIRADA_COM_RASCUNHO);

      await user.click(screen.getByRole('button', { name: 'Entrar' }));

      await waitFor(() => expect(screen.queryByText(/Sua sessão terminou/)).not.toBeInTheDocument());
      expect(authService.entrar).not.toHaveBeenCalled();
    });

    it('RF-06 / CA-7, RNF-10 / CA-4: sem o aviso de sessão expirada, o "E-mail" não aponta para "aviso-de-sessao"', async () => {
      renderizar();

      await waitFor(() => expect(usuarioService.buscarEu).toHaveBeenCalled());
      expect(screen.queryByText(/Sua sessão terminou/)).not.toBeInTheDocument();
      expect(screen.getByLabelText(/^E-mail/).getAttribute('aria-describedby') ?? '').not.toContain('aviso-de-sessao');
      expect(document.getElementById('aviso-de-sessao')).toBeNull();
    });

    it('RF-06 / CA-7: depois de uma sessão expirada, voltar ao login por um link do menu (sem state.sessaoExpirada) não mostra a mensagem', async () => {
      const user = userEvent.setup();
      await sessaoVencida();
      await screen.findByText(SESSAO_EXPIRADA);

      await user.click(screen.getByRole('link', { name: 'Outra tela' }));
      await screen.findByText('Local: /sobre-o-nome');
      await user.click(screen.getByRole('link', { name: 'Ir ao login pelo menu' }));

      expect(await screen.findByRole('button', { name: 'Entrar' })).toBeInTheDocument();
      expect(screen.queryByText(/Sua sessão terminou/)).not.toBeInTheDocument();
    });

    it('RF-06 / CA-7: na própria tela de login com a mensagem, o link do menu para o login (sem o estado) a tira', async () => {
      const user = userEvent.setup();
      await sessaoVencida();
      await screen.findByText(SESSAO_EXPIRADA);

      await user.click(screen.getByRole('link', { name: 'Ir ao login pelo menu' }));

      await waitFor(() => expect(screen.queryByText(/Sua sessão terminou/)).not.toBeInTheDocument());
      expect(screen.getByRole('button', { name: 'Entrar' })).toBeInTheDocument();
    });

    it('RF-06 / CA-7: aberta direto, sem sessão vencida, o login não mostra a mensagem de sessão expirada', async () => {
      renderizar();

      await waitFor(() => expect(usuarioService.buscarEu).toHaveBeenCalled());
      expect(screen.queryByText(/Sua sessão terminou/)).not.toBeInTheDocument();
    });
  });

  it('RS-17: mostra o erro no campo e não chama a API', async () => {
    const user = userEvent.setup();
    renderizar();

    await entrarCom(user, '', '');

    await waitFor(() => expect(screen.getByLabelText(/e-mail/i)).toHaveAccessibleDescription(/.+/));
    expect(screen.getByLabelText(/^Senha/)).toHaveAccessibleDescription(/.+/);
    expect(authService.entrar).not.toHaveBeenCalled();
  });

  // Fase 6 (RNF-10 / CA-21; 03-seguranca.md, RS-17): o login fica sem resumo de erros; a recusa do servidor é a resposta única do RS-03
  it('RS-17, RS-03: Entrar não mostra resumo de erros', async () => {
    const resumo = () => screen.queryByRole('group', { name: /^Corrija \d+ campos? para continuar\.$/ });
    authService.entrar.mockRejectedValue(erroApi(401, CREDENCIAIS_INCORRETAS));
    const user = userEvent.setup();
    renderizar();

    await entrarCom(user, '', '');

    await waitFor(() => expect(screen.getByLabelText(/e-mail/i)).toHaveAccessibleDescription(/.+/));
    expect(screen.getByLabelText(/^Senha/)).toHaveAccessibleDescription(/.+/);
    expect(resumo()).not.toBeInTheDocument();
    expect(screen.queryByText(/Corrija \d+ campos?/)).not.toBeInTheDocument();
    expect(authService.entrar).not.toHaveBeenCalled();

    await user.type(screen.getByLabelText(/e-mail/i), 'maria@exemplo.com');
    await user.type(screen.getByLabelText(/^Senha/), 'errada123');
    await user.click(screen.getByRole('button', { name: 'Entrar' }));

    const mensagem = await screen.findByRole('alert');
    expect(mensagem).toHaveTextContent(CREDENCIAIS_INCORRETAS);
    expect(screen.getAllByRole('alert')).toHaveLength(1);
    expect(resumo()).not.toBeInTheDocument();
    expect(screen.queryByText(/Corrija \d+ campos?/)).not.toBeInTheDocument();
    // a resposta não diz qual dos dois campos está errado
    expect(screen.getByLabelText(/e-mail/i)).not.toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByLabelText(/^Senha/)).not.toHaveAttribute('aria-invalid', 'true');
  });

  it('RS-17: o login não confere o formato do e-mail (RS-16)', async () => {
    authService.entrar.mockRejectedValue(erroApi(401, CREDENCIAIS_INCORRETAS));
    const user = userEvent.setup();
    renderizar();

    await entrarCom(user, 'maria@', 'Tsugira#2026a');

    await waitFor(() => expect(authService.entrar).toHaveBeenCalledOnce());
    expect(authService.entrar.mock.calls[0][0]).toEqual({ email: 'maria@', senha: 'Tsugira#2026a' });
  });

  it('carregando: o botão "Entrar" fica desabilitado enquanto espera a resposta', async () => {
    authService.entrar.mockReturnValue(new Promise(() => {}));
    const user = userEvent.setup();
    renderizar();

    await entrarCom(user, 'maria@exemplo.com', 'Tsugira#2026a');

    // Fase 7 (RNF-09, F7-17): o Button no carregando continua focável: aria-disabled no lugar do atributo disabled
    await waitFor(() => expect(screen.getByRole('button', { name: 'Entrar' })).toHaveAttribute('aria-disabled', 'true'));
    expect(screen.getByRole('button', { name: 'Entrar' })).not.toHaveAttribute('disabled');
  });

  it('RNF-09 / CA-1: "Mostrar senha" deixa a senha legível sem enviar; "Ocultar senha" volta a ocultar', async () => {
    const user = userEvent.setup();
    renderizar();
    await user.type(screen.getByLabelText(/^Senha/), 'Tsugira#2026a');
    expect(screen.getByLabelText(/^Senha/)).toHaveAttribute('type', 'password');

    await user.click(screen.getByRole('button', { name: 'Mostrar senha' }));

    expect(screen.getByLabelText(/^Senha/)).toHaveAttribute('type', 'text');
    expect(screen.getByLabelText(/^Senha/)).toHaveValue('Tsugira#2026a');

    await user.click(screen.getByRole('button', { name: 'Ocultar senha' }));

    expect(screen.getByLabelText(/^Senha/)).toHaveAttribute('type', 'password');
    expect(screen.getByRole('button', { name: 'Mostrar senha' })).toBeInTheDocument();
    expect(authService.entrar).not.toHaveBeenCalled();
  });

  it('RNF-09 / CA-2: "Entrar" acionado duas vezes faz uma só chamada e fica desabilitado com aria-busy; com o sucesso, sai do login para o destino', async () => {
    const resposta = adiada();
    authService.entrar.mockReturnValue(resposta.promise);
    usuarioService.buscarEu.mockRejectedValueOnce(erroApi(401, 'Sessão inválida.')).mockResolvedValueOnce(CIDADAO);
    const user = userEvent.setup();
    renderizar();
    await user.type(screen.getByLabelText(/^E-mail/), 'maria@exemplo.com');
    await user.type(screen.getByLabelText(/^Senha/), 'Tsugira#2026a');

    await user.dblClick(screen.getByRole('button', { name: 'Entrar' }));

    const botao = screen.getByRole('button', { name: 'Entrar' });
    await waitFor(() => expect(botao).toHaveAttribute('aria-busy', 'true'));
    // Fase 7 (RNF-09, F7-17): o Button no carregando continua focável: aria-disabled no lugar do atributo disabled
    expect(botao).toHaveAttribute('aria-disabled', 'true');
    expect(botao).not.toHaveAttribute('disabled');
    await user.click(botao);
    expect(authService.entrar).toHaveBeenCalledOnce();

    resposta.resolve(RESUMO);

    expect(await screen.findByText('Tela de destino')).toBeInTheDocument();
    expect(authService.entrar).toHaveBeenCalledOnce();
  });

  it('RNF-09 / CA-2: com o erro 401, "Entrar" volta a ficar disponível, sem aria-busy', async () => {
    const resposta = adiada();
    authService.entrar.mockReturnValue(resposta.promise);
    const user = userEvent.setup();
    renderizar();
    await user.type(screen.getByLabelText(/^E-mail/), 'maria@exemplo.com');
    await user.type(screen.getByLabelText(/^Senha/), 'errada123');

    await user.dblClick(screen.getByRole('button', { name: 'Entrar' }));
    await waitFor(() => expect(screen.getByRole('button', { name: 'Entrar' })).toHaveAttribute('aria-busy', 'true'));

    resposta.reject(erroApi(401, CREDENCIAIS_INCORRETAS));

    expect(await screen.findByText(CREDENCIAIS_INCORRETAS)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Entrar' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Entrar' })).not.toHaveAttribute('aria-busy');
    expect(authService.entrar).toHaveBeenCalledOnce();
  });

  it('RNF-09 / CA-3: "E-mail" e "Senha" mostram "(obrigatório)" no rótulo e são anunciados como obrigatórios', () => {
    renderizar();

    const email = screen.getByRole('textbox', { name: 'E-mail' });
    const senha = screen.getByLabelText(/^Senha/);
    for (const campo of [email, senha]) {
      expect(campo).toHaveAttribute('aria-required', 'true');
      expect(campo.labels[0]).toHaveTextContent('(obrigatório)');
    }
  });

  it('RNF-09 / CA-3: e-mail vazio mostra "Informe o e-mail." ligada ao campo e não chama a API', async () => {
    const user = userEvent.setup();
    renderizar();

    await entrarCom(user, '', 'Tsugira#2026a');

    await waitFor(() => expect(screen.getByRole('textbox', { name: 'E-mail' })).toHaveAccessibleDescription('Erro: Informe o e-mail.'));
    expect(authService.entrar).not.toHaveBeenCalled();
  });

  it('RF-04 / CA-9, RS-02: no login, caractere fora do conjunto mostra o aviso e não chama a API', async () => {
    const user = userEvent.setup();
    renderizar();

    await user.type(screen.getByLabelText(/e-mail/i), 'maria@exemplo.com');
    await user.type(screen.getByLabelText(/^Senha/), 'Tsugirá#2026a');

    const senha = screen.getByLabelText(/^Senha/);
    expect(senha).toHaveAccessibleDescription(/A senha não pode ter acentos\./);
    expect(screen.getByText('A senha não pode ter acentos.').closest('[aria-live="polite"]')).not.toBeNull();
    expect(senha).toHaveValue('Tsugirá#2026a');
    expect(senha).not.toHaveAttribute('aria-invalid');

    await user.click(screen.getByRole('button', { name: 'Entrar' }));

    await waitFor(() => expect(screen.getByLabelText(/^Senha/)).toHaveAttribute('aria-invalid', 'true'));
    expect(screen.getByLabelText(/^Senha/)).toHaveAccessibleDescription(/A senha não pode ter acentos\./);
    expect(authService.entrar).not.toHaveBeenCalled();
  });

  it.each([
    ['Tsugira 2026!', 'A senha não pode ter espaços.'],
    ['Tsugirá 2026!', 'A senha não pode ter espaços nem acentos.'],
    ['Tsugira#2026€', 'Use só letras sem acento, números e símbolos do teclado.'],
  ])('RF-04 / CA-9, RS-02: no login, "%s" mostra "%s", a mesma mensagem do cadastro', async (digitada, mensagem) => {
    const user = userEvent.setup();
    renderizar();

    await user.type(screen.getByLabelText(/^Senha/), digitada);

    expect(screen.getByLabelText(/^Senha/)).toHaveAccessibleDescription(expect.stringContaining(mensagem));
  });

  it.each(['digitada', 'colada'])(
    'RF-04 / CA-9, RS-02: no login, senha acima de 72 caracteres mostra o aviso e não chama a API (%s)',
    async (modo) => {
      const senha73 = 'Aa1!' + 'b'.repeat(69);
      const user = userEvent.setup();
      renderizar();
      await user.type(screen.getByLabelText(/e-mail/i), 'maria@exemplo.com');

      if (modo === 'digitada') {
        await user.type(screen.getByLabelText(/^Senha/), senha73);
      } else {
        await user.click(screen.getByLabelText(/^Senha/));
        await user.paste(senha73);
      }

      const senha = screen.getByLabelText(/^Senha/);
      expect(senha).toHaveValue(senha73);
      expect(senha).not.toHaveAttribute('maxlength');
      expect(senha).toHaveAccessibleDescription(/A senha pode ter até 72 caracteres\./);
      expect(screen.getByText('A senha pode ter até 72 caracteres.').closest('[aria-live="polite"]')).not.toBeNull();
      expect(senha).not.toHaveAttribute('aria-invalid');

      await user.click(screen.getByRole('button', { name: 'Entrar' }));

      await waitFor(() => expect(screen.getByLabelText(/^Senha/)).toHaveAttribute('aria-invalid', 'true'));
      expect(screen.getByLabelText(/^Senha/)).toHaveAccessibleDescription(/A senha pode ter até 72 caracteres\./);
      expect(authService.entrar).not.toHaveBeenCalled();
    },
  );

  it('RF-04 / CA-9: no login, com 72 caracteres o aviso não aparece e a senha é enviada', async () => {
    authService.entrar.mockResolvedValue({ id: 1, nome: 'Maria Souza', email: 'maria@exemplo.com', perfil: 'CIDADAO', ativo: true });
    const senha72 = 'Aa1!' + 'b'.repeat(68);
    const user = userEvent.setup();
    renderizar();

    await user.type(screen.getByLabelText(/e-mail/i), 'maria@exemplo.com');
    await user.click(screen.getByLabelText(/^Senha/));
    await user.paste(senha72);

    expect(screen.queryByText('A senha pode ter até 72 caracteres.')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Entrar' }));

    await waitFor(() => expect(authService.entrar).toHaveBeenCalledOnce());
    expect(authService.entrar.mock.calls[0][0]).toEqual({ email: 'maria@exemplo.com', senha: senha72 });
  });

  it('RS-46, RNF-09 / CA-5: no login, colar a senha é permitido', async () => {
    authService.entrar.mockResolvedValue({ id: 1, nome: 'Maria Souza', email: 'maria@exemplo.com', perfil: 'CIDADAO', ativo: true });
    const user = userEvent.setup();
    renderizar();

    await user.type(screen.getByLabelText(/e-mail/i), 'maria@exemplo.com');
    await user.click(screen.getByLabelText(/^Senha/));
    await user.paste('Tsugira#2026a');

    expect(screen.getByLabelText(/^Senha/)).toHaveValue('Tsugira#2026a');
    expect(screen.queryByText('Digite a senha de novo para confirmar.')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Entrar' }));

    await waitFor(() => expect(authService.entrar).toHaveBeenCalledOnce());
    expect(authService.entrar.mock.calls[0][0]).toEqual({ email: 'maria@exemplo.com', senha: 'Tsugira#2026a' });
  });

  it('RF-04 / CA-10, RS-02: no login, senha sem símbolo é enviada: a tela não confere tamanho nem composição', async () => {
    authService.entrar.mockResolvedValue({ id: 1, nome: 'Maria Souza', email: 'maria@exemplo.com', perfil: 'CIDADAO', ativo: true });
    const user = userEvent.setup();
    renderizar();

    await entrarCom(user, 'maria@exemplo.com', 'abcdefg1');

    await waitFor(() => expect(authService.entrar).toHaveBeenCalledOnce());
    expect(authService.entrar.mock.calls[0][0]).toEqual({ email: 'maria@exemplo.com', senha: 'abcdefg1' });
  });

  // o login não baixar os pacotes do medidor é conferido em App.test.jsx, pela cadeia real de importação
  it('RF-04 / CA-9, RF-01 / CA-18: o login não tem a lista de regras nem o medidor', async () => {
    const user = userEvent.setup();
    renderizar();

    await user.type(screen.getByLabelText(/^Senha/), 'Tsugira#2026a');

    expect(screen.queryByText('Pelo menos 8 caracteres')).not.toBeInTheDocument();
    expect(screen.queryByRole('listitem')).not.toBeInTheDocument();
    expect(screen.queryByText(/Força da senha/)).not.toBeInTheDocument();
  });

  it('RNF-09 / CA-5, RS-46: no login, a senha não pode ser copiada nem recortada, oculta ou à mostra, e pode ser colada', async () => {
    const user = userEvent.setup();
    renderizar();
    await user.type(screen.getByLabelText(/^Senha/), 'Tsugira#2026a');

    expect(fireEvent.copy(screen.getByLabelText(/^Senha/))).toBe(false);
    expect(fireEvent.cut(screen.getByLabelText(/^Senha/))).toBe(false);

    await user.click(screen.getByRole('button', { name: 'Mostrar senha' }));

    expect(fireEvent.copy(screen.getByLabelText(/^Senha/))).toBe(false);
    expect(fireEvent.cut(screen.getByLabelText(/^Senha/))).toBe(false);
    expect(fireEvent.paste(screen.getByLabelText(/^Senha/))).toBe(true);
    expect(screen.getByLabelText(/^Senha/)).toHaveValue('Tsugira#2026a');
  });
});

// promessa que o teste resolve ou rejeita quando quiser: simula a API ainda sem responder
function adiada() {
  let resolve;
  let reject;
  const promise = new Promise((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

// Fatia 2 (decisões do usuário de 2026-12-03): link do cadastro de organização, mensagens que somem no erro do envio,
// "Entre para ver esta página." e o título da aba
describe('LoginPage, fatia 2', () => {
  // cenários da fatia 2 (RF-03 / CA-1): o texto novo da mensagem do cadastro de organização
  const CADASTRO_RECEBIDO =
    'Cadastro recebido. Sua organização será analisada antes de poder publicar. Acompanhe o resultado em Minha organização, depois de entrar.';
  const TELA_PROTEGIDA = 'Entre para ver esta página.';

  async function enviarSenha(user, senha) {
    await user.type(screen.getByLabelText(/^Senha/), senha);
    await user.click(screen.getByRole('button', { name: 'Entrar' }));
  }

  it('RF-03 / CA-7 (pedido 16): o login não tem "Representa uma organização?" nem o link "Cadastrar uma organização"; fica só "Ainda não tem conta? Criar conta", que leva a /cadastro', () => {
    renderizar();

    expect(screen.queryByText(/Representa uma organização/)).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Cadastrar uma organização' })).not.toBeInTheDocument();
    expect(screen.getByText(/Ainda não tem conta\?/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Criar conta' })).toHaveAttribute('href', '/cadastro');
  });

  // acompanhou o contrato (Fase 6, item 4; RF-03 / CA-10): a frase e o link do e-mail conferido mudaram
  it('RF-03 / CA-9, CA-10: vindo do cadastro de organização, mostra "Cadastro recebido...", o e-mail preenchido, o foco em "Senha" e o e-mail conferido com o link para o caso da Ajuda', async () => {
    renderizar({ pathname: '/entrar', state: { mensagem: CADASTRO_RECEBIDO, email: 'maria@exemplo.com' } });

    expect(screen.getByText(CADASTRO_RECEBIDO)).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'E-mail' })).toHaveValue('maria@exemplo.com');
    expect(screen.getByLabelText(/^Senha/)).toHaveValue('');
    await waitFor(() => expect(screen.getByLabelText(/^Senha/)).toHaveFocus());
    const frase = screen.getByText(textoCompleto(CONFIRA_O_EMAIL));
    expect(within(frase).getByRole('link', { name: LINK_AJUDA })).toHaveAttribute('href', DESTINO_AJUDA);
    expect(authService.entrar).not.toHaveBeenCalled();
  });

  // cenários da fatia 2 (UC-03, linha "Destino depois do cadastro de organização"): o destino passa por destinoSeguro
  it('RF-03 / CA-9: depois do cadastro de organização, entrar leva a Minha organização', async () => {
    authService.entrar.mockResolvedValue({ ...RESUMO, perfil: 'ORGANIZACAO' });
    usuarioService.buscarEu.mockRejectedValueOnce(erroApi(401, 'Sessão inválida.')).mockResolvedValueOnce({ ...CIDADAO, perfil: 'ORGANIZACAO' });
    const user = userEvent.setup();
    renderizar({ pathname: '/entrar', state: { mensagem: CADASTRO_RECEBIDO, email: 'maria@exemplo.com', destino: '/minha-organizacao' } });

    await enviarSenha(user, 'Tsugira#2026a');

    expect(await screen.findByText('Local: /minha-organizacao')).toBeInTheDocument();
    expect(screen.getByText('Focar título: sim')).toBeInTheDocument();
    expect(authService.entrar).toHaveBeenCalledWith({ email: 'maria@exemplo.com', senha: 'Tsugira#2026a' });
  });

  it.each([
    [CONTA_CRIADA, 'cadastro de cidadão'],
    [CADASTRO_RECEBIDO, 'cadastro de organização'],
  ])('RF-04 / CA-11: depois do 401, a mensagem do cadastro some e o e-mail conferido continua ("%s", %s)', async (mensagem) => {
    authService.entrar.mockRejectedValue(erroApi(401, CREDENCIAIS_INCORRETAS));
    const user = userEvent.setup();
    renderizar({ pathname: '/entrar', state: { mensagem, email: 'maria@exemplo.com' } });
    expect(screen.getByText(mensagem)).toBeInTheDocument();

    await enviarSenha(user, 'errada123');

    expect(await screen.findByRole('alert')).toHaveTextContent(CREDENCIAIS_INCORRETAS);
    expect(screen.queryByText(mensagem)).not.toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'E-mail' })).toHaveValue('maria@exemplo.com');
    expect(screen.getByText(textoCompleto(CONFIRA_O_EMAIL))).toBeInTheDocument();

    // a mensagem não volta enquanto a pessoa está na tela, nem ao digitar de novo
    await user.clear(screen.getByLabelText(/^Senha/));
    await user.type(screen.getByLabelText(/^Senha/), 'Tsugira#2026a');
    expect(screen.queryByText(mensagem)).not.toBeInTheDocument();
  });

  it.each([
    [429, MUITAS_TENTATIVAS],
    [0, MSG_REDE],
    [500, 'Ocorreu um erro inesperado. Tente de novo mais tarde.'],
  ])('RF-04 / CA-11: a mensagem do cadastro some também no 429 e na falha de rede (status %i)', async (status, erro) => {
    authService.entrar.mockRejectedValue(erroApi(status, erro));
    const user = userEvent.setup();
    renderizar({ pathname: '/entrar', state: { mensagem: CONTA_CRIADA, email: 'maria@exemplo.com' } });

    await enviarSenha(user, 'Tsugira#2026a');

    expect(await screen.findByText(erro)).toBeInTheDocument();
    expect(screen.queryByText(CONTA_CRIADA)).not.toBeInTheDocument();
    expect(screen.getByText(textoCompleto(CONFIRA_O_EMAIL))).toBeInTheDocument();
  });

  // acompanhou o contrato (Fase 6, item 6; RF-04 / CA-11): antes, a recusa feita só na tela não tirava a mensagem do cadastro
  it.each([
    [CONTA_CRIADA, 'cadastro de cidadão'],
    [CADASTRO_RECEBIDO, 'cadastro de organização'],
  ])('RF-04 / CA-11: envio recusado na tela, com a senha em branco, tira a mensagem do cadastro, que não volta; o e-mail conferido continua ("%s", %s)', async (mensagem) => {
    const user = userEvent.setup();
    renderizar({ pathname: '/entrar', state: { mensagem, email: 'maria@exemplo.com' } });
    expect(screen.getByText(mensagem)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Entrar' }));

    await waitFor(() => expect(screen.getByLabelText(/^Senha/)).toHaveAccessibleDescription(/.+/));
    expect(authService.entrar).not.toHaveBeenCalled();
    expect(screen.queryByText(mensagem)).not.toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'E-mail' })).toHaveValue('maria@exemplo.com');
    expect(screen.getByText(textoCompleto(CONFIRA_O_EMAIL))).toBeInTheDocument();

    // corrigir o campo não traz a mensagem de volta
    await user.type(screen.getByLabelText(/^Senha/), 'Tsugira#2026a');
    expect(screen.queryByText(mensagem)).not.toBeInTheDocument();
  });

  it('RF-06 / CA-9: com state.telaProtegida, mostra Entre para ver esta página', () => {
    renderizar({ pathname: '/entrar', state: { destino: '/minha-organizacao', telaProtegida: true } });

    expect(screen.getByText(TELA_PROTEGIDA)).toBeInTheDocument();
    expect(screen.queryByText(SESSAO_EXPIRADA)).not.toBeInTheDocument();
  });

  it.each([
    ['aberta direto', '/entrar'],
    ['só com state.destino (os botões do detalhe)', { pathname: '/entrar', state: { destino: '/oportunidades/3' } }],
    ['com state.telaProtegida falso', { pathname: '/entrar', state: { destino: '/minha-organizacao', telaProtegida: false } }],
  ])('RF-06 / CA-9: aberta direto ou só com state.destino, não mostra a mensagem (%s)', (_caso, entrada) => {
    renderizar(entrada);

    expect(screen.queryByText(TELA_PROTEGIDA)).not.toBeInTheDocument();
  });

  it('RF-06 / CA-9: o parâmetro telaProtegida no endereço é ignorado', () => {
    renderizar('/entrar?telaProtegida=true');

    expect(screen.queryByText(TELA_PROTEGIDA)).not.toBeInTheDocument();
  });

  it('RF-06 / CA-9: com state.sessaoExpirada, mostra só a mensagem de sessão expirada', () => {
    renderizar({ pathname: '/entrar', state: { destino: '/minha-organizacao', sessaoExpirada: true, telaProtegida: true } });

    expect(screen.getByText(SESSAO_EXPIRADA)).toBeInTheDocument();
    expect(screen.queryByText(TELA_PROTEGIDA)).not.toBeInTheDocument();
  });

  it('RF-06 / CA-9: depois de um erro do envio, a mensagem some', async () => {
    authService.entrar.mockRejectedValue(erroApi(401, CREDENCIAIS_INCORRETAS));
    const user = userEvent.setup();
    renderizar({ pathname: '/entrar', state: { destino: '/minha-organizacao', telaProtegida: true } });

    await entrarCom(user, 'maria@exemplo.com', 'errada123');

    expect(await screen.findByRole('alert')).toHaveTextContent(CREDENCIAIS_INCORRETAS);
    expect(screen.queryByText(TELA_PROTEGIDA)).not.toBeInTheDocument();
  });

  // acompanhou o contrato (Fase 6, item 6; RF-04 / CA-11, RF-06 / CA-9): antes, a recusa só na tela não tirava "Entre para ver esta página."
  it.each([
    ['e-mail em branco', '', 'Tsugira#2026a'],
    ['senha com caractere fora do conjunto (Tsugirá#2026a)', 'maria@exemplo.com', 'Tsugirá#2026a'],
  ])('RF-04 / CA-11, RF-06 / CA-9: com state.telaProtegida, a recusa só na tela (%s) tira "Entre para ver esta página.", que não volta', async (_caso, email, senha) => {
    const user = userEvent.setup();
    renderizar({ pathname: '/entrar', state: { destino: '/minha-organizacao', telaProtegida: true } });
    expect(screen.getByText(TELA_PROTEGIDA)).toBeInTheDocument();

    await entrarCom(user, email, senha);

    await waitFor(() => expect(screen.queryByText(TELA_PROTEGIDA)).not.toBeInTheDocument());
    expect(authService.entrar).not.toHaveBeenCalled();

    await user.type(screen.getByRole('textbox', { name: 'E-mail' }), 'x');
    expect(screen.queryByText(TELA_PROTEGIDA)).not.toBeInTheDocument();
  });

  describe('título da aba (RNF-10 / CA-14)', () => {
    it('RNF-10 / CA-14: o título da aba é "Entrar · Tsugira", com um só <title>', async () => {
      renderizar();

      await waitFor(() => expect(document.title).toBe('Entrar · Tsugira'));
      expect(document.querySelectorAll('title')).toHaveLength(1);
    });

    it('RNF-10 / CA-14: envio recusado com erro de campo mostra o erro e o título fica "Entrar · Tsugira", sem o prefixo Erro:, também depois de corrigido', async () => {
      const user = userEvent.setup();
      renderizar();

      await user.type(screen.getByLabelText(/^Senha/), 'Tsugira#2026a');
      await user.click(screen.getByRole('button', { name: 'Entrar' }));

      await waitFor(() => expect(screen.getByRole('textbox', { name: 'E-mail' })).toHaveAccessibleDescription(/Erro:/));
      expect(document.title).toBe('Entrar · Tsugira');

      await user.type(screen.getByRole('textbox', { name: 'E-mail' }), 'maria@exemplo.com');

      await waitFor(() => expect(document.title).toBe('Entrar · Tsugira'));
    });

    it('RNF-10 / CA-14: o 401 do login, que não é erro de campo, não põe "Erro: " no título', async () => {
      authService.entrar.mockRejectedValue(erroApi(401, CREDENCIAIS_INCORRETAS));
      const user = userEvent.setup();
      renderizar();

      await entrarCom(user, 'maria@exemplo.com', 'errada123');

      expect(await screen.findByRole('alert')).toHaveTextContent(CREDENCIAIS_INCORRETAS);
      expect(document.title).toBe('Entrar · Tsugira');
    });
  });
});

// Sugestão aceita no portão da fatia 2: o aviso de tela protegida é informação, não erro (Alert com os tipos que já existem)
describe('LoginPage, portão da fatia 2', () => {
  it('RF-06 / CA-9: "Entre para ver esta página." aparece como informação (role="status"), não como erro (role="alert")', () => {
    renderizar({ pathname: '/entrar', state: { destino: '/minha-organizacao', telaProtegida: true } });

    const mensagem = screen.getByText('Entre para ver esta página.');
    expect(mensagem.closest('[role="status"]')).not.toBeNull();
    expect(mensagem.closest('[role="alert"]')).toBeNull();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});

// Fatia 6 (UC-03, UC-36, UC-37): o link "Esqueci minha senha", o e-mail levado pelo estado e o aviso de senha igual à anterior
describe('LoginPage, fatia 6', () => {
  const SENHA_ALTERADA = 'Senha alterada. Entre com a nova senha.';
  const IGUAL_ANTERIOR = 'A nova senha é igual à anterior. Você pode mantê-la, mas é mais seguro escolher outra.';

  // a tela "Esqueci minha senha" de mentira mostra o endereço e o estado que o login mandou
  function TelaEsqueci() {
    const { pathname, search, hash, state } = useLocation();
    return (
      <>
        <h1>Tela Esqueci minha senha</h1>
        <p>Local: {pathname + search + hash}</p>
        <pre aria-label="Estado da navegação">{JSON.stringify(state ?? null)}</pre>
      </>
    );
  }

  function renderizarComEsqueci(entrada = '/entrar') {
    return render(
      <MemoryRouter initialEntries={[entrada]}>
        <SessaoProvider>
          <Routes>
            <Route path="/entrar" element={<LoginPage />} />
            <Route path="/esqueci-minha-senha" element={<TelaEsqueci />} />
            <Route path="*" element={<Destino />} />
          </Routes>
        </SessaoProvider>
      </MemoryRouter>,
    );
  }

  beforeEach(() => {
    usuarioService.buscarEu.mockRejectedValue(erroApi(401, 'Sessão inválida.'));
  });

  it('RF-29 / CA-1: a tela de login tem o link "Esqueci minha senha", que leva a /esqueci-minha-senha sem chamar a API', async () => {
    const user = userEvent.setup();
    renderizarComEsqueci();

    await user.click(await screen.findByRole('link', { name: 'Esqueci minha senha' }));

    expect(await screen.findByRole('heading', { name: 'Tela Esqueci minha senha' })).toBeInTheDocument();
    expect(authService.entrar).not.toHaveBeenCalled();
  });

  it('RF-29 / CA-9, RS-33: com maria@exemplo.com digitado, "Esqueci minha senha" leva o e-mail no estado da navegação, nunca no endereço', async () => {
    const user = userEvent.setup();
    renderizarComEsqueci();

    await user.type(await screen.findByLabelText(/e-mail/i), 'maria@exemplo.com');
    await user.click(screen.getByRole('link', { name: 'Esqueci minha senha' }));

    await screen.findByRole('heading', { name: 'Tela Esqueci minha senha' });
    expect(screen.getByText('Local: /esqueci-minha-senha')).toBeInTheDocument();
    expect(JSON.parse(screen.getByLabelText('Estado da navegação').textContent)).toEqual(expect.objectContaining({ email: 'maria@exemplo.com' }));
    expect(authService.entrar).not.toHaveBeenCalled();
  });

  it('RF-29 / CA-9: com o campo do login vazio, "Esqueci minha senha" não leva e-mail', async () => {
    const user = userEvent.setup();
    renderizarComEsqueci();

    await user.click(await screen.findByRole('link', { name: 'Esqueci minha senha' }));

    await screen.findByRole('heading', { name: 'Tela Esqueci minha senha' });
    expect(JSON.parse(screen.getByLabelText('Estado da navegação').textContent)?.email).toBeFalsy();
  });

  it('RF-04 / CA-6, RF-29 / CA-1: com o 429, o link "Esqueci minha senha" aparece junto da mensagem de bloqueio', async () => {
    authService.entrar.mockRejectedValue(erroApi(429, MUITAS_TENTATIVAS));
    const user = userEvent.setup();
    renderizarComEsqueci();

    await entrarCom(user, 'maria@exemplo.com', 'Tsugira#2026a');

    const alerta = await screen.findByRole('alert');
    expect(alerta).toHaveTextContent(MUITAS_TENTATIVAS);
    // dentro do aviso ou logo depois dele, nunca em outro canto da tela (critério 1)
    const junto = screen
      .getAllByRole('link', { name: 'Esqueci minha senha' })
      .some((link) => alerta.contains(link) || alerta.nextElementSibling?.contains(link));
    expect(junto).toBe(true);
  });

  it('RF-29 / CA-12, RS-47: com state.aviso, o login mostra "Senha alterada." e o aviso de senha igual à anterior', async () => {
    renderizarComEsqueci({ pathname: '/entrar', state: { mensagem: SENHA_ALTERADA, aviso: IGUAL_ANTERIOR } });

    expect(await screen.findByText(SENHA_ALTERADA)).toBeInTheDocument();
    expect(screen.getByText(IGUAL_ANTERIOR)).toBeInTheDocument();
  });

  it('RF-29 / CA-4: sem state.aviso, o login mostra só "Senha alterada. Entre com a nova senha."', async () => {
    renderizarComEsqueci({ pathname: '/entrar', state: { mensagem: SENHA_ALTERADA } });

    expect(await screen.findByText(SENHA_ALTERADA)).toBeInTheDocument();
    expect(screen.queryByText(IGUAL_ANTERIOR)).not.toBeInTheDocument();
  });
});
