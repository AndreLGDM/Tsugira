import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import NaoEncontradaPage from './NaoEncontradaPage';

function renderizar() {
  return render(
    <MemoryRouter initialEntries={['/pagina-que-nao-existe']}>
      <Routes>
        <Route path="/" element={<p>Página inicial</p>} />
        <Route path="*" element={<NaoEncontradaPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('NaoEncontradaPage', () => {
  it('RNF-10 / CA-3: mostra o título "Página não encontrada." e o link "Voltar para a página inicial" para /', () => {
    renderizar();

    expect(screen.getByRole('heading', { level: 1, name: 'Página não encontrada.' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Voltar para a página inicial' })).toHaveAttribute('href', '/');
  });

  it('RNF-10 / CA-3: o link leva à página inicial', async () => {
    const user = userEvent.setup();
    renderizar();

    await user.click(screen.getByRole('link', { name: 'Voltar para a página inicial' }));

    expect(await screen.findByText('Página inicial')).toBeInTheDocument();
  });
});

describe('NaoEncontradaPage, fatia 2', () => {
  it('RNF-10 / CA-14: o título da aba é "Página não encontrada · Tsugira", sem o ponto final do título principal', () => {
    renderizar();

    expect(document.title).toBe('Página não encontrada · Tsugira');
    expect(document.querySelectorAll('title')).toHaveLength(1);
  });
});
