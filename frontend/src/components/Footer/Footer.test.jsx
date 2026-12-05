import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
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
});
