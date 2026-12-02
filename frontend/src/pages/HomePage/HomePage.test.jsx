import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import HomePage from './HomePage';

function renderizar() {
  return render(
    <MemoryRouter>
      <HomePage />
    </MemoryRouter>,
  );
}

describe('HomePage', () => {
  it('RNF-02: mostra o título principal da página', () => {
    renderizar();

    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
  });

  it('RF-28 / CA-2: mostra a frase de destaque', () => {
    renderizar();

    expect(screen.getByText('Não podemos construir uma sociedade justa ignorando as rupturas que existem nela.')).toBeInTheDocument();
  });

  it('RF-28 / CA-2: mostra a marca "TSUGIRA"', () => {
    renderizar();

    expect(screen.getByRole('img', { name: 'Tsugira' })).toHaveTextContent(/^TSUGIRA$/);
  });
});
