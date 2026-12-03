import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import HomePage from './HomePage';

function renderizar(estado) {
  return render(
    <MemoryRouter initialEntries={[{ pathname: '/', state: estado }]}>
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

  it('RF-04 / CA-5, RNF-10 / CA-4: com state.mensagem, mostra "Você saiu da sua conta." como sucesso, anunciado e com o foco', async () => {
    renderizar({ mensagem: 'Você saiu da sua conta.' });

    const mensagem = screen.getByRole('status');
    expect(mensagem).toHaveTextContent('Você saiu da sua conta.');
    await waitFor(() => expect(mensagem).toHaveFocus());
  });

  it('RF-04 / CA-5: sem state.mensagem, nenhuma mensagem aparece', () => {
    renderizar();

    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    expect(screen.queryByText('Você saiu da sua conta.')).not.toBeInTheDocument();
  });
});

describe('HomePage, fatia 2', () => {
  it('RNF-10 / CA-14, RF-28 / CA-1: a própria página define o título da aba exato, com um só <title>', async () => {
    document.querySelectorAll('title').forEach((t) => t.remove());
    renderizar();

    await waitFor(() => expect(document.title).toBe('Tsugira — A reconstrução de uma sociedade mais justa.'));
    expect(document.querySelectorAll('title')).toHaveLength(1);
  });
});
