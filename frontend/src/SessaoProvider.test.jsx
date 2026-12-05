import { useState } from 'react';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router';

const usuarioService = vi.hoisted(() => ({ buscarEu: vi.fn(), cadastrarCidadao: vi.fn() }));
const authService = vi.hoisted(() => ({ entrar: vi.fn(), sair: vi.fn() }));
// o SessaoProvider registra, ao montar, a função do 401 com apiClient.aoReceber401 (classes.md; trecho comum, seção 3)
const apiClient = vi.hoisted(() => ({ aoReceber401: vi.fn(), get: vi.fn(), post: vi.fn(), put: vi.fn(), delete: vi.fn() }));
vi.mock('./services/usuarioService', () => ({ default: usuarioService, ...usuarioService }));
vi.mock('./services/authService', () => ({ default: authService, ...authService }));
vi.mock('./services/apiClient', () => ({ default: apiClient, ...apiClient }));

import SessaoProvider, { useSessao } from './SessaoProvider';
import Navbar from './components/Navbar/Navbar';

const MSG_REDE = 'Não foi possível conectar. Verifique sua internet e tente de novo.';
const erroApi = (status, mensagem) => Object.assign(new Error(mensagem), { status, mensagem });
const CIDADAO = { id: 1, nome: 'Maria Souza', email: 'maria@exemplo.com', dataNascimento: '1990-05-10', perfil: 'CIDADAO', ativo: true };
const OUTRA_CONTA = { id: 2, nome: 'João Lima', email: 'joao@exemplo.com', dataNascimento: '1985-03-20', perfil: 'CIDADAO', ativo: true };
// o corpo do 200 do login (UsuarioResumoResponse, sem a data): o entrar não o guarda (decisão (a) do PR 4)
const RESUMO_DO_LOGIN = { id: 1, nome: 'Resumo do login', email: 'maria@exemplo.com', perfil: 'CIDADAO', ativo: true };
const CREDENCIAIS = { email: 'maria@exemplo.com', senha: 'Tsugira#2026a' };
const RASCUNHO = { nome: 'Maria Souza Lima' };

// Sonda: mostra o que o SessaoProvider oferece e aciona as funções dele, como uma página faria
function Sonda() {
  const { usuario, temRascunho, entrar, sair, guardarRascunho, retomarRascunho } = useSessao();
  const [erro, setErro] = useState(null);
  const [retomado, setRetomado] = useState('ainda não');
  const [saida, setSaida] = useState('nenhuma');
  return (
    <div>
      <p>Usuário: {usuario ? usuario.nome : 'nenhum'}</p>
      <p>Nascimento: {usuario?.dataNascimento ?? 'sem data'}</p>
      <p>Rascunho: {temRascunho ? 'sim' : 'não'}</p>
      <p>Retomado: {retomado}</p>
      <p>Saída: {saida}</p>
      {erro && <p>Erro do entrar: {erro.message} (status {erro.status})</p>}
      <button type="button" onClick={() => entrar(CREDENCIAIS).catch(setErro)}>Entrar</button>
      <button type="button" onClick={() => sair().then(() => setSaida('resolvida'), (e) => setSaida(`rejeitada (status ${e.status})`))}>
        Sair agora
      </button>
      <button type="button" onClick={() => guardarRascunho('/meus-dados', RASCUNHO)}>Guardar rascunho</button>
      <button type="button" onClick={() => setRetomado(JSON.stringify(retomarRascunho('/meus-dados')))}>Retomar rascunho</button>
      <button type="button" onClick={() => setRetomado(JSON.stringify(retomarRascunho('/outra-tela')))}>Retomar outro caminho</button>
    </div>
  );
}

function Local() {
  const { pathname, search, hash, state } = useLocation();
  return (
    <>
      <p>Local: {pathname + search + hash}</p>
      <pre aria-label="Estado da navegação">{JSON.stringify(state ?? null)}</pre>
    </>
  );
}

function renderizar(caminho = '/minhas-inscricoes?pagina=2#topo', { comNavbar = false } = {}) {
  return render(
    <MemoryRouter initialEntries={[caminho]}>
      <SessaoProvider>
        {comNavbar && <Navbar />}
        <Sonda />
        <Routes>
          <Route path="*" element={<Local />} />
        </Routes>
      </SessaoProvider>
    </MemoryRouter>,
  );
}

// o apiClient chama a função registrada quando uma resposta chega com 401
function disparar401() {
  const registrada = apiClient.aoReceber401.mock.calls.at(-1)?.[0];
  if (typeof registrada !== 'function') throw new Error('o SessaoProvider não registrou a função do 401 com aoReceber401');
  act(() => registrada());
}

const estadoDaNavegacao = () => JSON.parse(screen.getByLabelText('Estado da navegação').textContent);
const clicar = (user, nome) => user.click(screen.getByRole('button', { name: nome }));

beforeEach(() => {
  vi.resetAllMocks();
  usuarioService.buscarEu.mockRejectedValue(erroApi(401, 'Sessão inválida.'));
  authService.sair.mockResolvedValue(undefined);
});

afterEach(() => vi.restoreAllMocks());

describe('SessaoProvider', () => {
  it('UC-05: ao abrir a aplicação, pergunta ao servidor quem está logado', async () => {
    renderizar();

    await waitFor(() => expect(usuarioService.buscarEu).toHaveBeenCalledOnce());
  });

  it('RF-05 / CA-6: 401 na recuperação da sessão deixa a pessoa como visitante, sem levar ao login', async () => {
    renderizar('/', { comNavbar: true });

    await waitFor(() => expect(usuarioService.buscarEu).toHaveBeenCalled());
    await waitFor(() => expect(screen.getByText('Local: /')).toBeInTheDocument());
    expect(screen.queryByRole('button', { name: 'Minha conta', hidden: true })).not.toBeInTheDocument();
  });

  it('RF-04 / CA-1: sessão válida recuperada mostra o menu do perfil', async () => {
    usuarioService.buscarEu.mockResolvedValue(CIDADAO);
    const user = userEvent.setup();
    renderizar('/', { comNavbar: true });

    // ajustes de interface: os itens do perfil ficam no menu suspenso "Minha conta"
    await user.click(await screen.findByRole('button', { name: 'Minha conta' }));
    expect(screen.getByRole('link', { name: 'Minhas inscrições' })).toBeInTheDocument();
  });

  it('RF-04 / CA-5: sair() pede ao servidor que apague o cookie e esquece o usuário', async () => {
    usuarioService.buscarEu.mockResolvedValue(CIDADAO);
    const user = userEvent.setup();
    renderizar('/', { comNavbar: true });

    await user.click(await screen.findByRole('button', { name: 'Minha conta' }));
    await user.click(screen.getByRole('button', { name: 'Sair' }));

    expect(authService.sair).toHaveBeenCalledOnce();
    await waitFor(() => expect(screen.queryByRole('link', { name: 'Minhas inscrições' })).not.toBeInTheDocument());
  });

  it('RS-07: não grava nada no armazenamento do navegador', async () => {
    const setItem = vi.spyOn(Storage.prototype, 'setItem');
    usuarioService.buscarEu.mockResolvedValue(CIDADAO);
    const user = userEvent.setup();
    renderizar('/', { comNavbar: true });

    await user.click(await screen.findByRole('button', { name: 'Minha conta' }));
    await user.click(screen.getByRole('button', { name: 'Sair' }));
    await waitFor(() => expect(authService.sair).toHaveBeenCalled());

    expect(setItem).not.toHaveBeenCalled();
    expect(localStorage.length).toBe(0);
    expect(sessionStorage.length).toBe(0);
  });

  // UC-04, fatia 2: sair() espera o pedido e só depois do 204 esquece o usuário; se ele falha, rejeita e nada muda
  describe('saída que falha (RF-04 / CA-12)', () => {
    it.each([
      ['falha de rede', erroApi(0, MSG_REDE)],
      ['erro 500', erroApi(500, 'Ocorreu um erro inesperado. Tente de novo mais tarde.')],
    ])('RF-04 / CA-12: com o pedido de saída rejeitado, sair() rejeita, não navega e mantém o usuário e o rascunho (%s)', async (_caso, erro) => {
      usuarioService.buscarEu.mockResolvedValue(CIDADAO);
      authService.sair.mockRejectedValue(erro);
      const user = userEvent.setup();
      renderizar('/meus-dados');
      await screen.findByText('Usuário: Maria Souza');
      await clicar(user, 'Guardar rascunho');
      await screen.findByText('Rascunho: sim');

      await clicar(user, 'Sair agora');

      expect(await screen.findByText(`Saída: rejeitada (status ${erro.status})`)).toBeInTheDocument();
      expect(authService.sair).toHaveBeenCalledOnce();
      // UC-04, cenários da fatia 2: sem o 204, nenhuma navegação
      expect(screen.getByText('Local: /meus-dados')).toBeInTheDocument();
      expect(estadoDaNavegacao()).toBeNull();
      expect(screen.getByText('Usuário: Maria Souza')).toBeInTheDocument();
      expect(screen.getByText('Rascunho: sim')).toBeInTheDocument();
      await clicar(user, 'Retomar rascunho');
      expect(await screen.findByText(`Retomado: ${JSON.stringify(RASCUNHO)}`)).toBeInTheDocument();
    });

    it('RF-04 / CA-12: sair() só esquece o usuário e o rascunho depois que o pedido de saída dá certo', async () => {
      usuarioService.buscarEu.mockResolvedValue(CIDADAO);
      let confirmar;
      authService.sair.mockReturnValue(new Promise((resolve) => (confirmar = resolve)));
      const user = userEvent.setup();
      renderizar('/meus-dados');
      await screen.findByText('Usuário: Maria Souza');
      await clicar(user, 'Guardar rascunho');

      await clicar(user, 'Sair agora');

      expect(authService.sair).toHaveBeenCalledOnce();
      expect(screen.getByText('Usuário: Maria Souza')).toBeInTheDocument();
      expect(screen.getByText('Rascunho: sim')).toBeInTheDocument();
      expect(screen.getByText('Saída: nenhuma')).toBeInTheDocument();

      await act(async () => confirmar(undefined));

      expect(await screen.findByText('Saída: resolvida')).toBeInTheDocument();
      expect(screen.getByText('Usuário: nenhum')).toBeInTheDocument();
      expect(screen.getByText('Rascunho: não')).toBeInTheDocument();
    });
  });

  // UC-04 reescrito (cenários da fatia 2): primeiro o pedido, depois a navegação, feita pelo sair() depois do 204
  describe('sair() depois da resposta (RF-04 / CA-5, cenários da fatia 2)', () => {
    // guarda quem estava na sessão a cada vez que a página inicial é desenhada
    function ChegadaNaInicial({ registro }) {
      const { pathname } = useLocation();
      const { usuario } = useSessao();
      if (pathname === '/') registro.push(usuario ? usuario.nome : 'nenhum');
      return null;
    }

    it('RF-04 / CA-5: sair() navega para a página inicial com Você saiu da sua conta. depois do 204 e só então esquece o usuário e o rascunho', async () => {
      usuarioService.buscarEu.mockResolvedValue(CIDADAO);
      let confirmar;
      authService.sair.mockReturnValue(new Promise((resolve) => (confirmar = resolve)));
      const registro = [];
      const user = userEvent.setup();
      render(
        <MemoryRouter initialEntries={['/meus-dados']}>
          <SessaoProvider>
            <Sonda />
            <ChegadaNaInicial registro={registro} />
            <Routes>
              <Route path="*" element={<Local />} />
            </Routes>
          </SessaoProvider>
        </MemoryRouter>,
      );
      await screen.findByText('Usuário: Maria Souza');
      await clicar(user, 'Guardar rascunho');

      await clicar(user, 'Sair agora');

      // pedido pendente: a tela não muda
      expect(screen.getByText('Local: /meus-dados')).toBeInTheDocument();
      expect(registro).toEqual([]);

      await act(async () => confirmar(undefined));

      expect(await screen.findByText('Local: /')).toBeInTheDocument();
      expect(estadoDaNavegacao()).toEqual({ mensagem: 'Você saiu da sua conta.', focarTitulo: true, saiu: true });
      // a página inicial foi desenhada com o usuário ainda na sessão: a navegação veio antes de esquecê-lo
      expect(registro[0]).toBe('Maria Souza');
      expect(await screen.findByText('Saída: resolvida')).toBeInTheDocument();
      expect(screen.getByText('Usuário: nenhum')).toBeInTheDocument();
      expect(screen.getByText('Rascunho: não')).toBeInTheDocument();
      expect(registro.at(-1)).toBe('nenhum');
      expect(authService.sair).toHaveBeenCalledOnce();
    });

    function SondaDoFormulario() {
      const { formularioAlterado, marcarFormularioAlterado } = useSessao();
      return (
        <>
          <p>Formulário alterado: {formularioAlterado === true ? 'sim' : formularioAlterado === false ? 'não' : String(formularioAlterado)}</p>
          <button type="button" onClick={() => marcarFormularioAlterado(true)}>
            Marcar alterado
          </button>
          <button type="button" onClick={() => marcarFormularioAlterado(false)}>
            Desmarcar
          </button>
        </>
      );
    }

    it('RF-04 / CA-5, RNF-10 / CA-7: formularioAlterado começa falso e segue marcarFormularioAlterado', async () => {
      usuarioService.buscarEu.mockResolvedValue(CIDADAO);
      const user = userEvent.setup();
      render(
        <MemoryRouter initialEntries={['/minha-organizacao']}>
          <SessaoProvider>
            <SondaDoFormulario />
          </SessaoProvider>
        </MemoryRouter>,
      );

      expect(screen.getByText('Formulário alterado: não')).toBeInTheDocument();

      await clicar(user, 'Marcar alterado');
      expect(screen.getByText('Formulário alterado: sim')).toBeInTheDocument();

      await clicar(user, 'Desmarcar');
      expect(screen.getByText('Formulário alterado: não')).toBeInTheDocument();
      // não guarda valores de formulário nem chama a API
      expect(authService.sair).not.toHaveBeenCalled();
      expect(apiClient.post).not.toHaveBeenCalled();
    });
  });

  describe('entrar (UC-03, decisão (a) do PR 4)', () => {
    it('RF-04 / CA-1, RS-22: depois do 200 do login, chama buscarEu e guarda o UsuarioResponse dele, não o corpo do login', async () => {
      authService.entrar.mockResolvedValue(RESUMO_DO_LOGIN);
      usuarioService.buscarEu.mockRejectedValueOnce(erroApi(401, 'Sessão inválida.')).mockResolvedValueOnce(CIDADAO);
      const user = userEvent.setup();
      renderizar('/entrar');
      await waitFor(() => expect(usuarioService.buscarEu).toHaveBeenCalledOnce());

      await clicar(user, 'Entrar');

      expect(await screen.findByText('Usuário: Maria Souza')).toBeInTheDocument();
      expect(screen.getByText('Nascimento: 1990-05-10')).toBeInTheDocument();
      expect(screen.queryByText('Usuário: Resumo do login')).not.toBeInTheDocument();
      expect(authService.entrar).toHaveBeenCalledWith(CREDENCIAIS);
      expect(usuarioService.buscarEu).toHaveBeenCalledTimes(2);
      expect(authService.entrar.mock.invocationCallOrder[0]).toBeLessThan(usuarioService.buscarEu.mock.invocationCallOrder[1]);
    });

    it.each([
      ['falha de rede', erroApi(0, MSG_REDE)],
      ['erro 500', erroApi(500, 'Ocorreu um erro inesperado. Tente de novo mais tarde.')],
      ['401, porque o cookie não foi gravado', erroApi(401, 'Sessão inválida.')],
    ])(
      'RF-04 / CA-1: com buscarEu rejeitado depois do login (%s), não guarda usuário, chama sair() e rejeita com a mensagem de falha de rede',
      async (_caso, erro) => {
        authService.entrar.mockResolvedValue(RESUMO_DO_LOGIN);
        usuarioService.buscarEu.mockRejectedValueOnce(erroApi(401, 'Sessão inválida.')).mockRejectedValueOnce(erro);
        const user = userEvent.setup();
        renderizar('/entrar');
        await waitFor(() => expect(usuarioService.buscarEu).toHaveBeenCalledOnce());

        await clicar(user, 'Entrar');

        expect(await screen.findByText(`Erro do entrar: ${MSG_REDE} (status 0)`)).toBeInTheDocument();
        expect(screen.getByText('Usuário: nenhum')).toBeInTheDocument();
        expect(authService.sair).toHaveBeenCalledOnce();
      },
    );

    it('RF-04 / CA-1: com buscarEu e sair() rejeitados depois do login, o entrar rejeita com a mensagem de falha de rede, sem sessão parcial', async () => {
      authService.entrar.mockResolvedValue(RESUMO_DO_LOGIN);
      authService.sair.mockRejectedValue(erroApi(0, MSG_REDE));
      usuarioService.buscarEu.mockRejectedValueOnce(erroApi(401, 'Sessão inválida.')).mockRejectedValueOnce(erroApi(500, 'Erro.'));
      const user = userEvent.setup();
      renderizar('/entrar');
      await waitFor(() => expect(usuarioService.buscarEu).toHaveBeenCalledOnce());

      await clicar(user, 'Entrar');

      expect(await screen.findByText(`Erro do entrar: ${MSG_REDE} (status 0)`)).toBeInTheDocument();
      expect(screen.getByText('Usuário: nenhum')).toBeInTheDocument();
      expect(authService.sair).toHaveBeenCalledOnce();
    });

    it('RF-06 / CA-7: o 401 do buscarEu depois do login, sem usuário em memória, não leva ao login de sessão expirada', async () => {
      authService.entrar.mockResolvedValue(RESUMO_DO_LOGIN);
      usuarioService.buscarEu.mockRejectedValueOnce(erroApi(401, 'Sessão inválida.')).mockImplementationOnce(() => {
        // como o apiClient real: avisa a função registrada antes de rejeitar
        apiClient.aoReceber401.mock.calls.at(-1)?.[0]?.();
        return Promise.reject(erroApi(401, 'Sessão inválida.'));
      });
      const user = userEvent.setup();
      renderizar('/cadastro');
      await waitFor(() => expect(usuarioService.buscarEu).toHaveBeenCalledOnce());

      await clicar(user, 'Entrar');

      expect(await screen.findByText(/Erro do entrar:/)).toBeInTheDocument();
      expect(screen.getByText('Local: /cadastro')).toBeInTheDocument();
    });
  });

  describe('sessão expirada (RF-06 / CA-7; trecho comum, seção 3)', () => {
    it('RF-06 / CA-7: registra a função do 401 no apiClient uma vez, ao montar', async () => {
      renderizar();

      await waitFor(() => expect(apiClient.aoReceber401).toHaveBeenCalledOnce());
      expect(apiClient.aoReceber401.mock.calls[0][0]).toBeTypeOf('function');
    });

    it('RF-06 / CA-8: começa sem rascunho', async () => {
      renderizar();

      await waitFor(() => expect(usuarioService.buscarEu).toHaveBeenCalled());
      expect(screen.getByText('Rascunho: não')).toBeInTheDocument();
    });

    it('RF-06 / CA-7, CA-8: 401 com usuário em memória esquece o usuário e leva a /entrar com o destino completo e state.sessaoExpirada', async () => {
      usuarioService.buscarEu.mockResolvedValue(CIDADAO);
      renderizar('/minhas-inscricoes?pagina=2#topo', { comNavbar: true });
      await screen.findByText('Usuário: Maria Souza');

      disparar401();

      expect(await screen.findByText('Local: /entrar')).toBeInTheDocument();
      expect(estadoDaNavegacao()).toEqual({ destino: '/minhas-inscricoes?pagina=2#topo', sessaoExpirada: true });
      expect(screen.getByText('Usuário: nenhum')).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'Minha conta', hidden: true })).not.toBeInTheDocument();
      expect(authService.sair).not.toHaveBeenCalled();
    });

    it('RF-06 / CA-7: 401 sem usuário em memória (visitante) não faz nada', async () => {
      renderizar('/sobre-o-nome');
      await waitFor(() => expect(usuarioService.buscarEu).toHaveBeenCalled());
      await waitFor(() => expect(apiClient.aoReceber401).toHaveBeenCalled());

      disparar401();

      expect(screen.getByText('Local: /sobre-o-nome')).toBeInTheDocument();
    });

    // portão de qualidade do PR 4: a única fonte da mensagem é state.sessaoExpirada (classes.md, "state.sessaoExpirada")
    it('RF-06 / CA-7: o SessaoProvider não oferece mais sessaoExpirada, nem depois de um 401 com usuário em memória', async () => {
      const vistos = [];
      function Chaves() {
        vistos.push(useSessao());
        return null;
      }
      usuarioService.buscarEu.mockResolvedValue(CIDADAO);
      render(
        <MemoryRouter initialEntries={['/meus-dados']}>
          <SessaoProvider>
            <Sonda />
            <Chaves />
            <Routes>
              <Route path="*" element={<Local />} />
            </Routes>
          </SessaoProvider>
        </MemoryRouter>,
      );
      await screen.findByText('Usuário: Maria Souza');

      disparar401();

      expect(await screen.findByText('Local: /entrar')).toBeInTheDocument();
      expect(vistos.length).toBeGreaterThan(0);
      vistos.forEach((sessao) => expect(sessao).not.toHaveProperty('sessaoExpirada'));
    });

    it('RF-06 / CA-7, RF-04 / CA-5: sair() não leva ao login com state.sessaoExpirada', async () => {
      usuarioService.buscarEu.mockResolvedValue(CIDADAO);
      const user = userEvent.setup();
      renderizar();
      await screen.findByText('Usuário: Maria Souza');

      await clicar(user, 'Sair agora');

      await waitFor(() => expect(screen.getByText('Usuário: nenhum')).toBeInTheDocument());
      // UC-04: sair navega para a página inicial, nunca para o login nem como sessão expirada
      expect(screen.getByText('Local: /')).toBeInTheDocument();
      expect(screen.queryByText(/Local: \/entrar/)).not.toBeInTheDocument();
      expect(estadoDaNavegacao()).not.toHaveProperty('sessaoExpirada');
      expect(estadoDaNavegacao()).toEqual(expect.objectContaining({ saiu: true }));
    });
  });

  describe('rascunho (RF-06 / CA-8; trecho comum, seção 3)', () => {
    async function sessaoVencidaComRascunho(user) {
      renderizar('/meus-dados');
      await screen.findByText('Usuário: Maria Souza');
      disparar401();
      await screen.findByText('Local: /entrar');
      await clicar(user, 'Guardar rascunho');
      await screen.findByText('Rascunho: sim');
    }

    it('RF-06 / CA-7, CA-8: guardarRascunho liga temRascunho', async () => {
      usuarioService.buscarEu.mockResolvedValue(CIDADAO);
      const user = userEvent.setup();

      await sessaoVencidaComRascunho(user);

      expect(screen.getByText('Rascunho: sim')).toBeInTheDocument();
    });

    it('RF-06 / CA-8: entrar de novo com a mesma conta e retomarRascunho devolve os valores uma única vez, e temRascunho volta a falso', async () => {
      usuarioService.buscarEu.mockResolvedValueOnce(CIDADAO).mockResolvedValueOnce(CIDADAO);
      authService.entrar.mockResolvedValue(RESUMO_DO_LOGIN);
      const user = userEvent.setup();
      await sessaoVencidaComRascunho(user);

      await clicar(user, 'Entrar');
      await screen.findByText('Usuário: Maria Souza');
      expect(screen.getByText('Rascunho: sim')).toBeInTheDocument();

      await clicar(user, 'Retomar rascunho');

      expect(await screen.findByText(`Retomado: ${JSON.stringify(RASCUNHO)}`)).toBeInTheDocument();
      expect(screen.getByText('Rascunho: não')).toBeInTheDocument();

      await clicar(user, 'Retomar rascunho');

      expect(await screen.findByText('Retomado: null')).toBeInTheDocument();
    });

    it('RF-06 / CA-8: retomarRascunho de outro caminho devolve nulo e não apaga o rascunho', async () => {
      usuarioService.buscarEu.mockResolvedValueOnce(CIDADAO).mockResolvedValueOnce(CIDADAO);
      authService.entrar.mockResolvedValue(RESUMO_DO_LOGIN);
      const user = userEvent.setup();
      await sessaoVencidaComRascunho(user);
      await clicar(user, 'Entrar');
      await screen.findByText('Usuário: Maria Souza');

      await clicar(user, 'Retomar outro caminho');

      expect(await screen.findByText('Retomado: null')).toBeInTheDocument();
      expect(screen.getByText('Rascunho: sim')).toBeInTheDocument();
    });

    it('RS-07, RF-06 / CA-8: entrar com outra conta descarta o rascunho no próprio entrar', async () => {
      usuarioService.buscarEu.mockResolvedValueOnce(CIDADAO).mockResolvedValueOnce(OUTRA_CONTA);
      authService.entrar.mockResolvedValue({ ...RESUMO_DO_LOGIN, id: 2 });
      const user = userEvent.setup();
      await sessaoVencidaComRascunho(user);

      await clicar(user, 'Entrar');

      expect(await screen.findByText('Usuário: João Lima')).toBeInTheDocument();
      expect(screen.getByText('Rascunho: não')).toBeInTheDocument();

      await clicar(user, 'Retomar rascunho');

      expect(await screen.findByText('Retomado: null')).toBeInTheDocument();
      expect(document.body.textContent).not.toContain('Maria Souza Lima');
    });

    it('RF-06 / CA-8: com o entrar falhando no buscarEu, o rascunho fica para a próxima tentativa', async () => {
      usuarioService.buscarEu.mockResolvedValueOnce(CIDADAO).mockRejectedValueOnce(erroApi(500, 'Erro.'));
      authService.entrar.mockResolvedValue(RESUMO_DO_LOGIN);
      const user = userEvent.setup();
      await sessaoVencidaComRascunho(user);

      await clicar(user, 'Entrar');

      expect(await screen.findByText(/Erro do entrar:/)).toBeInTheDocument();
      expect(screen.getByText('Rascunho: sim')).toBeInTheDocument();
    });

    it('RF-06 / CA-8: sair() descarta o rascunho', async () => {
      usuarioService.buscarEu.mockResolvedValue(CIDADAO);
      const user = userEvent.setup();
      await sessaoVencidaComRascunho(user);

      await clicar(user, 'Sair agora');

      await waitFor(() => expect(screen.getByText('Rascunho: não')).toBeInTheDocument());
      await clicar(user, 'Retomar rascunho');
      expect(await screen.findByText('Retomado: null')).toBeInTheDocument();
    });

    it('RF-06 / CA-8: um rascunho novo substitui o anterior', async () => {
      usuarioService.buscarEu.mockResolvedValueOnce(CIDADAO).mockResolvedValueOnce(CIDADAO);
      authService.entrar.mockResolvedValue(RESUMO_DO_LOGIN);
      const user = userEvent.setup();
      await sessaoVencidaComRascunho(user);
      await clicar(user, 'Guardar rascunho');

      await clicar(user, 'Entrar');
      await screen.findByText('Usuário: Maria Souza');
      await clicar(user, 'Retomar rascunho');

      expect(await screen.findByText(`Retomado: ${JSON.stringify(RASCUNHO)}`)).toBeInTheDocument();
      await clicar(user, 'Retomar rascunho');
      expect(await screen.findByText('Retomado: null')).toBeInTheDocument();
    });

    it('RS-07, RF-06 / CA-8: o rascunho fica só em memória: nada vai para localStorage, sessionStorage nem cookie', async () => {
      const setItem = vi.spyOn(Storage.prototype, 'setItem');
      usuarioService.buscarEu.mockResolvedValue(CIDADAO);
      const user = userEvent.setup();

      await sessaoVencidaComRascunho(user);

      expect(setItem).not.toHaveBeenCalled();
      expect(localStorage.length).toBe(0);
      expect(sessionStorage.length).toBe(0);
      expect(document.cookie).not.toContain('Maria Souza Lima');
    });
  });
});

// fatia 6 (UC-37): depois da redefinição, a resposta já apagou o cookie; a NovaSenhaPage só precisa que a tela esqueça quem estava logado
describe('esquecer() (fatia 6, classes.md "SessaoProvider: esquecer()")', () => {
  function SondaDoEsquecer() {
    const { usuario, temRascunho, esquecer, guardarRascunho } = useSessao();
    return (
      <div>
        <p>Usuário: {usuario ? usuario.nome : 'nenhum'}</p>
        <p>Rascunho: {temRascunho ? 'sim' : 'não'}</p>
        <button type="button" onClick={() => guardarRascunho('/meus-dados', RASCUNHO)}>Guardar rascunho</button>
        <button type="button" onClick={() => esquecer()}>Esquecer</button>
      </div>
    );
  }

  function renderizarComEsquecer() {
    return render(
      <MemoryRouter initialEntries={['/nova-senha']}>
        <SessaoProvider>
          <SondaDoEsquecer />
          <Routes>
            <Route path="*" element={<Local />} />
          </Routes>
        </SessaoProvider>
      </MemoryRouter>,
    );
  }

  it('RS-40, RF-29 / CA-4: esquecer() tira o usuário da memória sem chamar a API nem navegar', async () => {
    usuarioService.buscarEu.mockResolvedValue(CIDADAO);
    const user = userEvent.setup();
    renderizarComEsquecer();
    expect(await screen.findByText('Usuário: Maria Souza')).toBeInTheDocument();
    const chamadasDoBuscarEu = usuarioService.buscarEu.mock.calls.length;

    await user.click(screen.getByRole('button', { name: 'Esquecer' }));

    expect(await screen.findByText('Usuário: nenhum')).toBeInTheDocument();
    expect(authService.sair).not.toHaveBeenCalled();
    for (const metodo of ['get', 'post', 'put', 'delete']) expect(apiClient[metodo]).not.toHaveBeenCalled();
    expect(usuarioService.buscarEu).toHaveBeenCalledTimes(chamadasDoBuscarEu);
    expect(screen.getByText('Local: /nova-senha')).toBeInTheDocument();
  });

  it('RF-06 / CA-8, RS-07: esquecer() descarta o rascunho, como sair()', async () => {
    usuarioService.buscarEu.mockResolvedValue(CIDADAO);
    const user = userEvent.setup();
    renderizarComEsquecer();
    await screen.findByText('Usuário: Maria Souza');

    await user.click(screen.getByRole('button', { name: 'Guardar rascunho' }));
    expect(screen.getByText('Rascunho: sim')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Esquecer' }));

    expect(await screen.findByText('Rascunho: não')).toBeInTheDocument();
  });
});
