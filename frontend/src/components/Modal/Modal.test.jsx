import { useState } from 'react';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Modal from './Modal';

// Quem usa só monta o Modal enquanto ele deve aparecer (classes.md, Modal): aqui, um botão o abre e o aoFechar o desmonta.
function Tela({ aoFechar = () => {} }) {
  const [aberta, setAberta] = useState(false);
  const fechar = () => {
    aoFechar();
    setAberta(false);
  };
  return (
    <>
      <button type="button" onClick={() => setAberta(true)}>
        Abrir janela
      </button>
      <button type="button">Fora da janela</button>
      {aberta && (
        <Modal titulo="Sair sem salvar?" aoFechar={fechar}>
          <p>O que você preencheu será perdido.</p>
          <button type="button">Sair sem salvar</button>
          <button type="button" onClick={fechar}>
            Continuar preenchendo
          </button>
        </Modal>
      )}
    </>
  );
}

async function abrir(user, aoFechar) {
  render(<Tela aoFechar={aoFechar} />);
  const botao = screen.getByRole('button', { name: 'Abrir janela' });
  await user.click(botao);
  return { botao, janela: screen.getByRole('dialog') };
}

describe('Modal', () => {
  it('RNF-10 / CA-7, RNF-02: renderiza role="dialog" com aria-modal, nomeado pelo título em h2, com o conteúdo', async () => {
    const user = userEvent.setup();
    const { janela } = await abrir(user);

    expect(screen.getByRole('dialog', { name: 'Sair sem salvar?' })).toBe(janela);
    expect(janela).toHaveAttribute('aria-modal', 'true');
    expect(within(janela).getByRole('heading', { level: 2, name: 'Sair sem salvar?' })).toBeInTheDocument();
    expect(within(janela).getByText('O que você preencheu será perdido.')).toBeInTheDocument();
  });

  it('RNF-02: ao abrir, o foco vai para a janela', async () => {
    const user = userEvent.setup();
    const { janela } = await abrir(user);

    await waitFor(() => expect(janela).toHaveFocus());
  });

  it('RNF-02: Tab circula só entre os botões da janela e não sai dela', async () => {
    const user = userEvent.setup();
    const { janela } = await abrir(user);
    const sair = within(janela).getByRole('button', { name: 'Sair sem salvar' });
    const continuar = within(janela).getByRole('button', { name: 'Continuar preenchendo' });

    await user.tab();
    expect(sair).toHaveFocus();
    await user.tab();
    expect(continuar).toHaveFocus();
    await user.tab();
    expect(sair).toHaveFocus();
  });

  it('RNF-02: Shift+Tab também fica preso: da janela e do primeiro botão vai para o último', async () => {
    const user = userEvent.setup();
    const { janela } = await abrir(user);
    const sair = within(janela).getByRole('button', { name: 'Sair sem salvar' });
    const continuar = within(janela).getByRole('button', { name: 'Continuar preenchendo' });

    await user.tab({ shift: true });
    expect(continuar).toHaveFocus();
    await user.tab({ shift: true });
    expect(sair).toHaveFocus();
    await user.tab({ shift: true });
    expect(continuar).toHaveFocus();
    expect(screen.getByRole('button', { name: 'Fora da janela' })).not.toHaveFocus();
  });

  it('RNF-10 / CA-7: Esc chama aoFechar uma vez e não propaga para fora da janela', async () => {
    const aoFechar = vi.fn();
    const foraDaJanela = vi.fn();
    const user = userEvent.setup();
    await abrir(user, aoFechar);
    document.addEventListener('keydown', foraDaJanela);

    await user.keyboard('{Escape}');

    expect(aoFechar).toHaveBeenCalledOnce();
    expect(foraDaJanela).not.toHaveBeenCalled();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    document.removeEventListener('keydown', foraDaJanela);
  });

  it('RNF-02: ao fechar (Esc ou um botão que a desmonta), o foco volta a quem a abriu', async () => {
    const user = userEvent.setup();
    const { botao, janela } = await abrir(user);

    await user.click(within(janela).getByRole('button', { name: 'Continuar preenchendo' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(botao).toHaveFocus();

    await user.click(botao);
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' });

    await waitFor(() => expect(botao).toHaveFocus());
  });
});
