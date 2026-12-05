import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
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

  // RNF-10 / CA-15 revisou RF-04 / CA-5 e RNF-10 / CA-4: a mensagem saiu do Alert com o foco e foi para o aviso passageiro
  it('RF-04 / CA-5, RNF-10 / CA-15: com state.mensagem, mostra Você saiu da sua conta. num aviso passageiro, sem tirar o foco do lugar', () => {
    renderizar({ mensagem: 'Você saiu da sua conta.' });

    const mensagem = screen.getByRole('status');
    expect(mensagem).toHaveTextContent('Você saiu da sua conta.');
    expect(mensagem).toHaveAttribute('aria-live', 'polite');
    expect(screen.getByRole('button', { name: 'Fechar aviso' })).toBeInTheDocument();
    // a página não chama focus(): o foco continua onde estava
    expect(mensagem).not.toHaveFocus();
    expect(document.body).toHaveFocus();
  });

  it('RF-04 / CA-5: sem state.mensagem, nenhuma mensagem aparece', () => {
    renderizar();

    // a região de anúncio do Toast pode existir antes do aviso (RNF-10 / CA-15, cenários da fatia 2), mas vazia
    screen.queryAllByRole('status').forEach((regiao) => expect(regiao.textContent.trim()).toBe(''));
    expect(screen.queryByText('Você saiu da sua conta.')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Fechar aviso' })).not.toBeInTheDocument();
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

describe('HomePage, aviso passageiro (RNF-10 / CA-15)', () => {
  afterEach(() => vi.useRealTimers());

  // cenários da fatia 2: "Você saiu da sua conta." tem 5 palavras e fica 3 s (2 s mais 1 s a cada 6 palavras, no mínimo 3 s)
  it('RNF-10 / CA-15: o aviso de Você saiu da sua conta. some no tempo calculado pelo texto e com Fechar aviso', () => {
    vi.useFakeTimers();
    const { unmount } = renderizar({ mensagem: 'Você saiu da sua conta.' });

    act(() => vi.advanceTimersByTime(2900));
    expect(screen.getByText('Você saiu da sua conta.')).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(100));
    expect(screen.queryByText('Você saiu da sua conta.')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Fechar aviso' })).not.toBeInTheDocument();

    unmount();
    renderizar({ mensagem: 'Você saiu da sua conta.' });

    fireEvent.click(screen.getByRole('button', { name: 'Fechar aviso' }));

    expect(screen.queryByText('Você saiu da sua conta.')).not.toBeInTheDocument();
    // "Fechar aviso" leva o foco ao título principal da tela
    expect(screen.getByRole('heading', { level: 1 })).toHaveFocus();
  });
});

describe('HomePage, fatia 4', () => {
  it('RF-17 / CA-2: o atalho "Oportunidades para mulheres" leva à busca com o filtro de público MULHERES aplicado', () => {
    renderizar();

    expect(screen.getByRole('link', { name: 'Oportunidades para mulheres' })).toHaveAttribute('href', '/oportunidades?publicoPrioritario=MULHERES');
  });
});

describe('HomePage, /gate da fatia 4', () => {
  // a aparência de botão principal e as larguras de 360 e 1280 px são de CSS: o jsdom não as aplica (conferidas no navegador)
  it('RF-17 / CA-4: o conteúdo principal tem o link "Buscar oportunidades" para /oportunidades, sem filtros, antes de "Oportunidades para mulheres" na leitura e no Tab', async () => {
    const user = userEvent.setup();
    renderizar();

    const buscar = screen.getByRole('link', { name: 'Buscar oportunidades' });
    expect(buscar).toHaveAttribute('href', '/oportunidades');
    const mulheres = screen.getByRole('link', { name: 'Oportunidades para mulheres' });
    expect(Boolean(buscar.compareDocumentPosition(mulheres) & Node.DOCUMENT_POSITION_FOLLOWING)).toBe(true);
    await user.tab();
    expect(buscar).toHaveFocus();
    await user.tab();
    expect(mulheres).toHaveFocus();
  });
});

// Ajustes de interface: o RF-30 / CA-4 (link "Como funciona" no conteúdo da página inicial) sai; o link fica só no rodapé
describe('HomePage, ajustes de interface', () => {
  it('RF-30: o conteúdo da página inicial não tem mais o link "Como funciona" (ele fica no rodapé)', () => {
    renderizar();

    expect(screen.queryByRole('link', { name: 'Como funciona' })).not.toBeInTheDocument();
  });

  it('RF-17 / CA-2, CA-4: as ações da página inicial são exatamente "Buscar oportunidades" e "Oportunidades para mulheres"', () => {
    renderizar();

    expect(screen.getAllByRole('link').map((link) => link.textContent.trim())).toEqual(['Buscar oportunidades', 'Oportunidades para mulheres']);
  });
});
