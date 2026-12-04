import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import JanelaDeConfirmacao from './JanelaDeConfirmacao';

function janela({ aoConfirmar = vi.fn().mockResolvedValue(), aoFechar = vi.fn() } = {}) {
  render(
    <JanelaDeConfirmacao titulo='Recusar a inscrição de "Maria Souza"?' textoDoBotao="Recusar inscrição" textoDeVoltar="Cancelar" aoConfirmar={aoConfirmar} aoFechar={aoFechar}>
      <p>A pessoa verá que a inscrição não foi aceita.</p>
    </JanelaDeConfirmacao>,
  );
  return { aoConfirmar, aoFechar };
}

describe('JanelaDeConfirmacao (react-components regra 6; RF-22 / CA-6, RF-24 / CA-9)', () => {
  it('RF-24 / CA-9: o título é a pergunta, o texto traz a consequência e o foco inicial fica no botão seguro, nunca no destrutivo', async () => {
    janela();

    const caixa = await screen.findByRole('dialog', { name: 'Recusar a inscrição de "Maria Souza"?' });
    expect(within(caixa).getByText('A pessoa verá que a inscrição não foi aceita.')).toBeInTheDocument();
    const destrutivo = within(caixa).getByRole('button', { name: 'Recusar inscrição' });
    expect(destrutivo.className).toMatch(/danger/);
    await waitFor(() => expect(within(caixa).getByRole('button', { name: 'Cancelar' })).toHaveFocus());
  });

  it('o botão seguro e Esc chamam aoFechar sem chamar aoConfirmar', async () => {
    const user = userEvent.setup();
    const { aoConfirmar, aoFechar } = janela();

    await user.click(screen.getByRole('button', { name: 'Cancelar' }));
    await user.keyboard('{Escape}');

    expect(aoFechar).toHaveBeenCalledTimes(2);
    expect(aoConfirmar).not.toHaveBeenCalled();
  });

  it('RNF-10 / CA-4: o erro de aoConfirmar aparece na janela com o foco, e a janela não fecha sozinha', async () => {
    const user = userEvent.setup();
    const { aoFechar } = janela({ aoConfirmar: vi.fn().mockRejectedValue(new Error('Não foi possível conectar.')) });

    await user.click(screen.getByRole('button', { name: 'Recusar inscrição' }));

    const aviso = await screen.findByText('Não foi possível conectar.');
    await waitFor(() => expect(aviso.closest('[role="alert"]')).toHaveFocus());
    expect(aoFechar).not.toHaveBeenCalled();
  });

  it('RNF-09 / CA-2: com o pedido em andamento, o botão fica ocupado e o segundo clique, o botão seguro e Esc não fazem nada', async () => {
    let resolver;
    const aoConfirmar = vi.fn(() => new Promise((resolve) => (resolver = resolve)));
    const user = userEvent.setup();
    const { aoFechar } = janela({ aoConfirmar });

    await user.click(screen.getByRole('button', { name: 'Recusar inscrição' }));
    await user.click(screen.getByRole('button', { name: 'Recusar inscrição' }));
    await user.keyboard('{Escape}');

    expect(screen.getByRole('button', { name: 'Recusar inscrição' })).toHaveAttribute('aria-busy', 'true');
    expect(aoConfirmar).toHaveBeenCalledOnce();
    expect(aoFechar).not.toHaveBeenCalled();
    await act(async () => resolver());
  });
});
