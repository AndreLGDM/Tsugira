import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { Link, Outlet, RouterProvider, createMemoryRouter, useNavigate } from 'react-router';

// cenários da fatia 2 (UC-04): o AvisoDeSaida avisa o SessaoProvider; os testes o montam dentro dele, como no App
const usuarioService = vi.hoisted(() => ({ buscarEu: vi.fn(), cadastrarCidadao: vi.fn() }));
const authService = vi.hoisted(() => ({ entrar: vi.fn(), sair: vi.fn() }));
const apiClient = vi.hoisted(() => ({ aoReceber401: vi.fn(), get: vi.fn(), post: vi.fn(), put: vi.fn(), delete: vi.fn() }));
vi.mock('../../services/usuarioService', () => ({ default: usuarioService, ...usuarioService }));
vi.mock('../../services/authService', () => ({ default: authService, ...authService }));
vi.mock('../../services/apiClient', () => ({ default: apiClient, ...apiClient }));

import SessaoProvider, { useSessao } from '../../SessaoProvider';
import AvisoDeSaida from './AvisoDeSaida';

beforeEach(() => {
  vi.resetAllMocks();
  usuarioService.buscarEu.mockRejectedValue(Object.assign(new Error('Sessão inválida.'), { status: 401 }));
});

const TEXTO_DA_JANELA = /Sair sem salvar\?\s*O que você preencheu será perdido\./;

// Um formulário de mentira: o AvisoDeSaida recebe `alterado` e a tela tem um link do menu e a ida forçada ao login do 401.
function Formulario({ alterado }) {
  const navigate = useNavigate();
  return (
    <>
      <h1>Formulário</h1>
      <AvisoDeSaida alterado={alterado} />
      <Link to="/outra">Outra página</Link>
      <button type="button" onClick={() => navigate('/entrar', { state: { destino: '/formulario', sessaoExpirada: true } })}>
        Simular sessão vencida
      </button>
      <button type="button" onClick={() => navigate('/entrar', { state: { destino: '/formulario' } })}>
        Ir ao login sem sessão vencida
      </button>
      {/* a navegação que o sair() do SessaoProvider faz depois do 204 (UC-04, cenários da fatia 2) */}
      <button type="button" onClick={() => navigate('/', { flushSync: true, state: { mensagem: 'Você saiu da sua conta.', focarTitulo: true, saiu: true } })}>
        Simular saída confirmada
      </button>
    </>
  );
}

// useBlocker só funciona com roteador de dados (classes.md, Modal): createMemoryRouter + RouterProvider
function renderizar(alterado) {
  const roteador = createMemoryRouter(
    [
      {
        element: (
          <SessaoProvider>
            <Outlet />
          </SessaoProvider>
        ),
        children: [
          { path: '/formulario', element: <Formulario alterado={alterado} /> },
          { path: '/outra', element: <h1>Outra página</h1> },
          { path: '/entrar', element: <h1>Tela de login</h1> },
          { path: '/', element: <h1>Página inicial</h1> },
        ],
      },
    ],
    { initialEntries: ['/formulario'] },
  );
  render(<RouterProvider router={roteador} />);
  return roteador;
}

const janela = () => screen.queryByRole('dialog');

describe('AvisoDeSaida', () => {
  it('RNF-10 / CA-7: sem alteração, não renderiza nada e não bloqueia a navegação', async () => {
    const user = userEvent.setup();
    renderizar(false);

    expect(janela()).not.toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Outra página' }));

    expect(await screen.findByRole('heading', { name: 'Outra página' })).toBeInTheDocument();
    expect(janela()).not.toBeInTheDocument();
  });

  it('RNF-10 / CA-7: com alteração, um link do menu abre "Sair sem salvar? O que você preencheu será perdido." e a tela não muda', async () => {
    const user = userEvent.setup();
    const roteador = renderizar(true);

    await user.click(screen.getByRole('link', { name: 'Outra página' }));

    const dialogo = await screen.findByRole('dialog');
    expect(dialogo).toHaveTextContent(TEXTO_DA_JANELA);
    expect(within(dialogo).getByRole('button', { name: 'Sair sem salvar' })).toBeInTheDocument();
    expect(within(dialogo).getByRole('button', { name: 'Continuar preenchendo' })).toBeInTheDocument();
    expect(roteador.state.location.pathname).toBe('/formulario');
  });

  it('RNF-10 / CA-7: "Continuar preenchendo" fecha a janela e a pessoa fica no formulário', async () => {
    const user = userEvent.setup();
    const roteador = renderizar(true);
    await user.click(screen.getByRole('link', { name: 'Outra página' }));

    await user.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Continuar preenchendo' }));

    await waitFor(() => expect(janela()).not.toBeInTheDocument());
    expect(screen.getByRole('heading', { name: 'Formulário' })).toBeInTheDocument();
    expect(roteador.state.location.pathname).toBe('/formulario');
  });

  it('RNF-10 / CA-7: "Sair sem salvar" deixa a navegação seguir', async () => {
    const user = userEvent.setup();
    const roteador = renderizar(true);
    await user.click(screen.getByRole('link', { name: 'Outra página' }));

    await user.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Sair sem salvar' }));

    expect(await screen.findByRole('heading', { name: 'Outra página' })).toBeInTheDocument();
    expect(roteador.state.location.pathname).toBe('/outra');
    expect(janela()).not.toBeInTheDocument();
  });

  it('RF-06 / CA-8: com alteração, a ida forçada ao login (state.sessaoExpirada) passa sem a janela', async () => {
    const user = userEvent.setup();
    const roteador = renderizar(true);

    await user.click(screen.getByRole('button', { name: 'Simular sessão vencida' }));

    expect(await screen.findByRole('heading', { name: 'Tela de login' })).toBeInTheDocument();
    expect(roteador.state.location.pathname).toBe('/entrar');
    expect(janela()).not.toBeInTheDocument();
  });

  it('RF-06 / CA-8: só a ida com state.sessaoExpirada passa; outra ida ao login, com alteração, abre a janela', async () => {
    const user = userEvent.setup();
    const roteador = renderizar(true);

    await user.click(screen.getByRole('button', { name: 'Ir ao login sem sessão vencida' }));

    expect(await screen.findByRole('dialog')).toHaveTextContent(TEXTO_DA_JANELA);
    expect(roteador.state.location.pathname).toBe('/formulario');
  });

  it('RNF-10 / CA-7: com alteração, fechar ou recarregar a aba dispara o aviso do navegador (beforeunload)', () => {
    renderizar(true);

    const evento = new Event('beforeunload', { cancelable: true });
    window.dispatchEvent(evento);

    expect(evento.defaultPrevented).toBe(true);
  });

  it('RNF-10 / CA-7: sem alteração, fechar ou recarregar a aba não dispara o aviso do navegador', () => {
    renderizar(false);

    const evento = new Event('beforeunload', { cancelable: true });
    window.dispatchEvent(evento);

    expect(evento.defaultPrevented).toBe(false);
  });

  // a janela é o Modal (classes.md, componentes do RNF-10): prende o foco, fecha com Esc e devolve o foco a quem a abriu
  it('RNF-10 / CA-7, RNF-02: a janela recebe o foco, o Tab não sai dela, Esc fecha mantendo o formulário e o foco volta ao link', async () => {
    const user = userEvent.setup();
    const roteador = renderizar(true);
    const link = screen.getByRole('link', { name: 'Outra página' });

    await user.click(link);
    const dialogo = await screen.findByRole('dialog');

    await waitFor(() => expect(dialogo).toContainElement(document.activeElement));
    for (let i = 0; i < 4; i += 1) {
      await user.tab();
      expect(dialogo).toContainElement(document.activeElement);
    }

    await user.keyboard('{Escape}');

    await waitFor(() => expect(janela()).not.toBeInTheDocument());
    expect(roteador.state.location.pathname).toBe('/formulario');
    expect(link).toHaveFocus();
  });

  it('RF-04 / CA-5: a navegação com state.saiu passa sem a janela Sair sem salvar?', async () => {
    const user = userEvent.setup();
    const roteador = renderizar(true);

    await user.click(screen.getByRole('button', { name: 'Simular saída confirmada' }));

    expect(await screen.findByRole('heading', { name: 'Página inicial' })).toBeInTheDocument();
    expect(roteador.state.location.pathname).toBe('/');
    expect(janela()).not.toBeInTheDocument();
  });
});

// UC-04 reescrito (cenários da fatia 2): o Navbar pergunta "Sair sem salvar?" antes do pedido de saída, lendo o
// formularioAlterado que o AvisoDeSaida marca no SessaoProvider
describe('AvisoDeSaida e o SessaoProvider', () => {
  function SondaDaSessao() {
    const { formularioAlterado } = useSessao();
    return <p>Formulário alterado: {formularioAlterado === true ? 'sim' : formularioAlterado === false ? 'não' : String(formularioAlterado)}</p>;
  }

  function Tela() {
    const [alterado, setAlterado] = useState(false);
    const [montado, setMontado] = useState(true);
    return (
      <>
        <SondaDaSessao />
        {montado && <AvisoDeSaida alterado={alterado} />}
        <button type="button" onClick={() => setAlterado(true)}>
          Alterar um campo
        </button>
        <button type="button" onClick={() => setAlterado(false)}>
          Desfazer a alteração
        </button>
        <button type="button" onClick={() => setMontado(false)}>
          Tirar o formulário da tela
        </button>
      </>
    );
  }

  it('RF-04 / CA-5, RNF-10 / CA-7: avisa o SessaoProvider quando o formulário fica alterado e quando desmonta', async () => {
    const user = userEvent.setup();
    const roteador = createMemoryRouter(
      [
        {
          element: (
            <SessaoProvider>
              <Outlet />
            </SessaoProvider>
          ),
          children: [{ path: '/formulario', element: <Tela /> }],
        },
      ],
      { initialEntries: ['/formulario'] },
    );
    render(<RouterProvider router={roteador} />);

    expect(screen.getByText('Formulário alterado: não')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Alterar um campo' }));
    await waitFor(() => expect(screen.getByText('Formulário alterado: sim')).toBeInTheDocument());

    await user.click(screen.getByRole('button', { name: 'Desfazer a alteração' }));
    await waitFor(() => expect(screen.getByText('Formulário alterado: não')).toBeInTheDocument());

    await user.click(screen.getByRole('button', { name: 'Alterar um campo' }));
    await waitFor(() => expect(screen.getByText('Formulário alterado: sim')).toBeInTheDocument());

    // desmontado com o formulário alterado, avisa com false
    await user.click(screen.getByRole('button', { name: 'Tirar o formulário da tela' }));
    await waitFor(() => expect(screen.getByText('Formulário alterado: não')).toBeInTheDocument());
  });
});
