import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Link, RouterProvider, createMemoryRouter, useNavigate } from 'react-router';
import AvisoDeSaida from './AvisoDeSaida';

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
    </>
  );
}

// useBlocker só funciona com roteador de dados (classes.md, Modal): createMemoryRouter + RouterProvider
function renderizar(alterado) {
  const roteador = createMemoryRouter(
    [
      { path: '/formulario', element: <Formulario alterado={alterado} /> },
      { path: '/outra', element: <h1>Outra página</h1> },
      { path: '/entrar', element: <h1>Tela de login</h1> },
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
});
