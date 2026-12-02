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
});
