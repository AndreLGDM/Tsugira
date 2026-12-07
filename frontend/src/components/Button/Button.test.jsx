import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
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

  // Fase 7 (RNF-09, F7-17): no carregando o botão continua focável (aria-disabled no lugar de disabled), e o clique segue recusado
  it('RNF-09 / CA-2: com carregando, fica com aria-disabled="true" e aria-busy="true", sem o atributo disabled, o mesmo nome, e não chama onClick', async () => {
    const onClick = vi.fn();
    render(
      <Button onClick={onClick} carregando>
        Entrar
      </Button>,
    );

    const botao = screen.getByRole('button', { name: 'Entrar' });
    await userEvent.click(botao);

    expect(botao).toHaveAttribute('aria-disabled', 'true');
    expect(botao).not.toHaveAttribute('disabled');
    expect(botao).toHaveAttribute('aria-busy', 'true');
    expect(onClick).not.toHaveBeenCalled();
  });

  it('RNF-09: com carregando e type="submit", o clique e o Enter não enviam o formulário', async () => {
    const onSubmit = vi.fn((evento) => evento.preventDefault());
    const user = userEvent.setup();
    render(
      <form onSubmit={onSubmit}>
        <Button type="submit" carregando>
          Enviar
        </Button>
      </form>,
    );
    const botao = screen.getByRole('button', { name: 'Enviar' });

    await user.click(botao);
    botao.focus();
    await user.keyboard('{Enter}');

    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('RNF-09: o botão que tinha o foco continua com ele ao entrar no carregando, e o segundo clique não chama a ação de novo', async () => {
    function ComEnvio({ acao }) {
      const [carregando, setCarregando] = useState(false);
      return (
        <Button
          carregando={carregando}
          onClick={() => {
            acao();
            setCarregando(true);
          }}
        >
          Salvar
        </Button>
      );
    }
    const acao = vi.fn();
    const user = userEvent.setup();
    render(<ComEnvio acao={acao} />);
    const botao = screen.getByRole('button', { name: 'Salvar' });

    await user.click(botao);

    expect(botao).toHaveAttribute('aria-busy', 'true');
    expect(botao).toHaveFocus();
    expect(botao).not.toHaveAttribute('disabled');
    await user.click(botao);
    await user.keyboard('{Enter}');
    expect(acao).toHaveBeenCalledOnce();
    expect(botao).toHaveFocus();
  });

  it('RNF-09 / CA-2: sem carregando, não há aria-busy e o botão fica habilitado', () => {
    render(<Button>Entrar</Button>);

    const botao = screen.getByRole('button', { name: 'Entrar' });
    expect(botao).not.toHaveAttribute('aria-busy');
    expect(botao).toBeEnabled();
    expect(botao).not.toHaveAttribute('aria-disabled');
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
