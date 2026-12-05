import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useLocation } from 'react-router';
import Footer from './Footer';

function renderizar() {
  return render(
    <MemoryRouter>
      <Footer />
    </MemoryRouter>,
  );
}

describe('Footer', () => {
  it('RNF-02: é o rodapé da página (região contentinfo)', () => {
    renderizar();

    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
  });

  it('RF-28 / CA-3: o rodapé tem o link "Sobre o nome" para /sobre-o-nome', () => {
    renderizar();

    expect(within(screen.getByRole('contentinfo')).getByRole('link', { name: 'Sobre o nome' })).toHaveAttribute('href', '/sobre-o-nome');
  });

  it('RF-32 / CA-1, RNF-10 / CA-1: o rodapé tem o link "Ajuda" para /ajuda', () => {
    renderizar();

    expect(within(screen.getByRole('contentinfo')).getByRole('link', { name: 'Ajuda' })).toHaveAttribute('href', '/ajuda');
  });

  it('RF-30 / CA-1: o rodapé tem o link "Como funciona" para /como-funciona', () => {
    renderizar();

    expect(within(screen.getByRole('contentinfo')).getByRole('link', { name: 'Como funciona' })).toHaveAttribute('href', '/como-funciona');
  });

  it('RF-26, RNF-10 / CA-1: o rodapé tem o link "Indicadores" para /indicadores', () => {
    renderizar();

    expect(within(screen.getByRole('contentinfo')).getByRole('link', { name: 'Indicadores' })).toHaveAttribute('href', '/indicadores');
  });

  // 1ª rodada do portão dos ajustes de interface: toda navegação por menu leva o foco ao título (o Layout trata o state)
  it.each(['Sobre o nome', 'Como funciona', 'Indicadores', 'Ajuda'])(
    'RNF-10 / CA-4, CA-17: o link "%s" do rodapé navega com state.focarTitulo',
    async (nome) => {
      function Navegacao() {
        const { pathname, state } = useLocation();
        return <pre aria-label="Navegação">{JSON.stringify({ pathname, state: state ?? null })}</pre>;
      }
      const user = userEvent.setup();
      render(
        <MemoryRouter initialEntries={['/']}>
          <Footer />
          <Navegacao />
        </MemoryRouter>,
      );
      const link = within(screen.getByRole('contentinfo')).getByRole('link', { name: nome });

      await user.click(link);

      const { pathname, state } = JSON.parse(screen.getByLabelText('Navegação').textContent);
      expect(pathname).toBe(link.getAttribute('href'));
      expect(state).toEqual(expect.objectContaining({ focarTitulo: true }));
    },
  );
});
