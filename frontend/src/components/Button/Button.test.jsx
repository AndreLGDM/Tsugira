import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Button from './Button';

describe('Button', () => {
  it('chama onClick ao ser acionado', async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Criar conta</Button>);

    await userEvent.click(screen.getByRole('button', { name: 'Criar conta' }));

    expect(onClick).toHaveBeenCalledOnce();
  });

  it('por padrão não envia o formulário em que está', async () => {
    const onSubmit = vi.fn((evento) => evento.preventDefault());
    render(
      <form onSubmit={onSubmit}>
        <Button>Ação</Button>
      </form>,
    );

    await userEvent.click(screen.getByRole('button', { name: 'Ação' }));

    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('com type="submit" envia o formulário', async () => {
    const onSubmit = vi.fn((evento) => evento.preventDefault());
    render(
      <form onSubmit={onSubmit}>
        <Button type="submit">Enviar</Button>
      </form>,
    );

    await userEvent.click(screen.getByRole('button', { name: 'Enviar' }));

    expect(onSubmit).toHaveBeenCalledOnce();
  });

  it('desabilitado, não chama onClick', async () => {
    const onClick = vi.fn();
    render(
      <Button onClick={onClick} disabled>
        Enviar
      </Button>,
    );

    await userEvent.click(screen.getByRole('button', { name: 'Enviar' }));

    expect(screen.getByRole('button', { name: 'Enviar' })).toBeDisabled();
    expect(onClick).not.toHaveBeenCalled();
  });

  it('RNF-09 / CA-2: com carregando, fica desabilitado, com aria-busy="true" e o mesmo nome, e não chama onClick', async () => {
    const onClick = vi.fn();
    render(
      <Button onClick={onClick} carregando>
        Entrar
      </Button>,
    );

    const botao = screen.getByRole('button', { name: 'Entrar' });
    await userEvent.click(botao);

    expect(botao).toBeDisabled();
    expect(botao).toHaveAttribute('aria-busy', 'true');
    expect(onClick).not.toHaveBeenCalled();
  });

  it('RNF-09 / CA-2: sem carregando, não há aria-busy e o botão fica habilitado', () => {
    render(<Button>Entrar</Button>);

    const botao = screen.getByRole('button', { name: 'Entrar' });
    expect(botao).not.toHaveAttribute('aria-busy');
    expect(botao).toBeEnabled();
  });

  // RNF-10 / CA-13: o mousedown do botão de envio não tira o foco do campo (a mensagem de erro dele empurraria o botão e o
  // clique se perderia); os demais botões seguem o padrão do navegador
  it('RNF-10 / CA-13: o mousedown em type="submit" tem o padrão prevenido; em type="button", não', () => {
    render(
      <>
        <Button type="submit">Enviar</Button>
        <Button>Outra ação</Button>
      </>,
    );

    expect(fireEvent.mouseDown(screen.getByRole('button', { name: 'Enviar' }))).toBe(false);
    expect(fireEvent.mouseDown(screen.getByRole('button', { name: 'Outra ação' }))).toBe(true);
  });

  it('RNF-10 / CA-13: pressionar o botão de envio não tira o foco do campo que o tinha', async () => {
    const user = userEvent.setup();
    render(
      <form onSubmit={(evento) => evento.preventDefault()}>
        <label htmlFor="nome-ficticio">Nome</label>
        <input id="nome-ficticio" />
        <Button type="submit">Enviar</Button>
      </form>,
    );
    await user.click(screen.getByLabelText('Nome'));

    await user.pointer({ keys: '[MouseLeft>]', target: screen.getByRole('button', { name: 'Enviar' }) });

    expect(screen.getByLabelText('Nome')).toHaveFocus();
  });
});
