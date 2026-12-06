import { act, render, screen, waitFor } from '@testing-library/react';
import { Outlet, RouterProvider, createMemoryRouter, useLocation } from 'react-router';

const usuarioService = vi.hoisted(() => ({ buscarEu: vi.fn() }));
const authService = vi.hoisted(() => ({ entrar: vi.fn(), sair: vi.fn() }));
vi.mock('../../services/usuarioService', () => ({ default: usuarioService, ...usuarioService }));
vi.mock('../../services/authService', () => ({ default: authService, ...authService }));

import SessaoProvider from '../../SessaoProvider';
import RotaDeVisitante from './RotaDeVisitante';

const erroApi = (status, mensagem) => Object.assign(new Error(mensagem), { status, mensagem });
const CIDADAO = { id: 1, nome: 'Maria Souza', email: 'maria@exemplo.com', dataNascimento: '1990-05-10', perfil: 'CIDADAO' };
const ORGANIZACAO = { id: 5, nome: 'Coletivo Travessia', email: 'contato@travessia.exemplo', dataNascimento: '1985-03-02', perfil: 'ORGANIZACAO' };
const ADMIN = { id: 9, nome: 'Carla Mendes', email: 'carla@tsugira.exemplo', dataNascimento: null, perfil: 'ADMIN' };
const ROTAS_DE_ACESSO = ['/entrar', '/cadastro', '/cadastro/organizacao', '/esqueci-minha-senha'];
const FORMULARIO = 'Formulário da tela de acesso';
const CONTA_CRIADA = 'Conta criada. Entre para continuar.';

// a tela de destino de mentira mostra o endereço e o estado com que chegou (trecho comum, seção 5)
function Destino() {
  const { pathname, search, hash, state } = useLocation();
  return (
    <>
      <h1>Tela de destino</h1>
      <p aria-label="Endereço">{`${pathname}${search}${hash}`}</p>
      <pre aria-label="Estado da navegação">{JSON.stringify(state ?? null)}</pre>
      {state?.mensagem && <p>{state.mensagem}</p>}
    </>
  );
}

let roteador;
function renderizar(entradas, initialIndex = entradas.length - 1) {
  roteador = createMemoryRouter(
    [
      {
        element: (
          <SessaoProvider>
            <Outlet />
          </SessaoProvider>
        ),
        children: [
          ...ROTAS_DE_ACESSO.map((path) => ({
            path,
            element: (
              <RotaDeVisitante>
                <p>{FORMULARIO}</p>
              </RotaDeVisitante>
            ),
          })),
          { path: '*', element: <Destino /> },
        ],
      },
    ],
    { initialEntries: entradas, initialIndex },
  );
  return render(<RouterProvider router={roteador} />);
}
const local = () => roteador.state.location;
const estadoDeChegada = () => JSON.parse(screen.getByLabelText('Estado da navegação').textContent);

function adiada() {
  let resolve;
  let reject;
  const promise = new Promise((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

beforeEach(() => vi.resetAllMocks());

describe('RotaDeVisitante', () => {
  describe('sessão ainda desconhecida (RF-04 / CA-14, RNF-10 / CA-14)', () => {
    it.each(ROTAS_DE_ACESSO)('RF-04 / CA-14: em %s, com a sessão carregando, mostra só "Carregando...", anunciado, com a aba "Carregando · Tsugira" e sem a tela', async (rota) => {
      usuarioService.buscarEu.mockReturnValue(new Promise(() => {}));
      renderizar([rota]);

      expect(await screen.findByRole('status')).toHaveTextContent('Carregando...');
      await waitFor(() => expect(document.title).toBe('Carregando · Tsugira'));
      expect(screen.queryByText(FORMULARIO)).not.toBeInTheDocument();
      expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
      expect(local().pathname).toBe(rota);
    });

    it('RF-04 / CA-14, RF-01 / CA-23: quando a consulta responde sem sessão, a tela de acesso aparece no lugar de "Carregando..."', async () => {
      const consulta = adiada();
      usuarioService.buscarEu.mockReturnValue(consulta.promise);
      renderizar(['/cadastro']);
      expect(await screen.findByText('Carregando...')).toBeInTheDocument();

      await act(async () => consulta.reject(erroApi(401, 'Sessão inválida.')));

      expect(await screen.findByText(FORMULARIO)).toBeInTheDocument();
      expect(screen.queryByText('Carregando...')).not.toBeInTheDocument();
      expect(local().pathname).toBe('/cadastro');
    });

    it('RF-04 / CA-14, CA-13: quando a consulta responde com sessão, a tela de acesso não aparece e o desvio leva à página inicial', async () => {
      const consulta = adiada();
      usuarioService.buscarEu.mockReturnValue(consulta.promise);
      renderizar(['/entrar']);
      expect(await screen.findByText('Carregando...')).toBeInTheDocument();

      await act(async () => consulta.resolve(CIDADAO));

      await waitFor(() => expect(local().pathname).toBe('/'));
      expect(screen.queryByText(FORMULARIO)).not.toBeInTheDocument();
    });
  });

  it.each(ROTAS_DE_ACESSO)('RF-04 / CA-13, RF-01 / CA-23, RF-03 / CA-19, RF-29 / CA-15: sem sessão, %s desenha a própria tela', async (rota) => {
    usuarioService.buscarEu.mockRejectedValue(erroApi(401, 'Sessão inválida.'));
    renderizar([rota]);

    expect(await screen.findByText(FORMULARIO)).toBeInTheDocument();
    expect(local().pathname).toBe(rota);
  });

  // RS-43: as quatro rotas e o valor de location.state.destino (03-seguranca.md, verificação do desvio)
  const DESTINOS = [
    ['destino ausente', undefined, '/'],
    ['//exemplo.com', '//exemplo.com', '/'],
    ['https://exemplo.com', 'https://exemplo.com', '/'],
    ['/\\exemplo.com', '/\\exemplo.com', '/'],
    ['/entrar', '/entrar', '/'],
    ['/cadastro', '/cadastro', '/'],
    ['/nova-senha', '/nova-senha', '/'],
    ['/minhas-inscricoes', '/minhas-inscricoes', '/minhas-inscricoes'],
    ['/minhas-inscricoes?pagina=2#topo', '/minhas-inscricoes?pagina=2#topo', '/minhas-inscricoes?pagina=2#topo'],
  ];
  const CASOS = ROTAS_DE_ACESSO.flatMap((rota) => DESTINOS.map(([nome, destino, esperado]) => [rota, nome, destino, esperado]));

  it.each(CASOS)('RS-43: com sessão ativa, o desvio das telas de acesso só leva a caminho interno (%s, %s)', async (rota, _nome, destino, esperado) => {
    usuarioService.buscarEu.mockResolvedValue(CIDADAO);
    renderizar([{ pathname: rota, state: destino === undefined ? null : { destino } }]);

    await waitFor(() => expect(`${local().pathname}${local().search}${local().hash}`).toBe(esperado));
    expect(screen.getByLabelText('Endereço')).toHaveTextContent(esperado);
    expect(estadoDeChegada()).toEqual({ focarTitulo: true });
    expect(screen.queryByText(FORMULARIO)).not.toBeInTheDocument();
  });

  it.each(['/entrar?destino=/minhas-inscricoes', '/cadastro?destino=//exemplo.com', '/entrar#destino=/minhas-inscricoes'])(
    'RS-43: o desvio ignora destino no endereço (%s)',
    async (endereco) => {
      usuarioService.buscarEu.mockResolvedValue(CIDADAO);
      renderizar([endereco]);

      await waitFor(() => expect(local().pathname).toBe('/'));
      expect(screen.getByLabelText('Endereço')).toHaveTextContent(/^\/$/);
      expect(local().search).toBe('');
      expect(local().hash).toBe('');
    },
  );

  it.each([
    ['CIDADAO', CIDADAO],
    ['ORGANIZACAO', ORGANIZACAO],
    ['ADMIN', ADMIN],
  ])('RS-43: o desvio troca a entrada do histórico e não repassa destino nem mensagem (%s)', async (_perfil, usuario) => {
    usuarioService.buscarEu.mockResolvedValue(usuario);
    renderizar(['/ajuda', { pathname: '/entrar', state: { destino: '/minhas-inscricoes', mensagem: CONTA_CRIADA, email: 'maria@exemplo.com' } }]);

    expect(await screen.findByLabelText('Endereço')).toHaveTextContent('/minhas-inscricoes');
    expect(roteador.state.historyAction).toBe('REPLACE');
    expect(estadoDeChegada()).toEqual({ focarTitulo: true });
    expect(screen.queryByText(CONTA_CRIADA)).not.toBeInTheDocument();

    // a entrada da tela de acesso foi trocada: o voltar leva à tela anterior a ela
    await act(() => roteador.navigate(-1));
    expect(local().pathname).toBe('/ajuda');
  });

  it('RF-04 / CA-13, RF-29 / CA-15: com sessão ativa, "Esqueci minha senha" com o e-mail no estado não aparece e vai à página inicial, sem levar o e-mail', async () => {
    usuarioService.buscarEu.mockResolvedValue(CIDADAO);
    renderizar([{ pathname: '/esqueci-minha-senha', state: { email: 'maria@exemplo.com' } }]);

    expect(await screen.findByLabelText('Endereço')).toHaveTextContent(/^\/$/);
    expect(estadoDeChegada()).toEqual({ focarTitulo: true });
    expect(screen.queryByText(FORMULARIO)).not.toBeInTheDocument();
  });

  it('RF-04 / CA-14, RF-06 / CA-7, RS-43: com state.sessaoExpirada e o usuário ainda em memória, o desvio não age e a tela de login aparece', async () => {
    usuarioService.buscarEu.mockResolvedValue(CIDADAO);
    renderizar([{ pathname: '/entrar', state: { sessaoExpirada: true, destino: '/minhas-inscricoes' } }]);

    expect(await screen.findByText(FORMULARIO)).toBeInTheDocument();
    expect(local().pathname).toBe('/entrar');
    expect(local().state).toEqual({ sessaoExpirada: true, destino: '/minhas-inscricoes' });
    expect(screen.queryByText('Tela de destino')).not.toBeInTheDocument();
  });

  it('RS-43, RS-10: o desvio não chama a API: só a consulta da sessão que o SessaoProvider já faz', async () => {
    usuarioService.buscarEu.mockResolvedValue(CIDADAO);
    renderizar(['/cadastro']);

    await screen.findByLabelText('Endereço');
    expect(usuarioService.buscarEu).toHaveBeenCalledOnce();
    expect(authService.entrar).not.toHaveBeenCalled();
    expect(authService.sair).not.toHaveBeenCalled();
  });
});
