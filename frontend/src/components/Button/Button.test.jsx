import { render, screen } from '@testing-library/react';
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
});
