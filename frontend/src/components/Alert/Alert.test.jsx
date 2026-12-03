import { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import Alert from './Alert';

// RNF-10 / CA-4: a mensagem é anunciada por leitor de tela e pode receber o foco (tabIndex="-1" e ref).
describe('Alert', () => {
  it('RNF-10 / CA-4: o erro é anunciado como alerta e pode receber o foco pela ref', () => {
    const ref = createRef();
    render(
      <Alert tipo="erro" ref={ref}>
        E-mail ou senha incorretos. Confira os dados e tente de novo.
      </Alert>,
    );

    const mensagem = screen.getByRole('alert');
    expect(mensagem).toHaveTextContent('E-mail ou senha incorretos. Confira os dados e tente de novo.');
    expect(mensagem).toHaveAttribute('tabindex', '-1');

    ref.current.focus();

    expect(mensagem).toHaveFocus();
  });

  it('RNF-10 / CA-4: o sucesso é anunciado como status e pode receber o foco pela ref', () => {
    const ref = createRef();
    render(
      <Alert tipo="sucesso" ref={ref}>
        Você saiu da sua conta.
      </Alert>,
    );

    const mensagem = screen.getByRole('status');
    expect(mensagem).toHaveTextContent('Você saiu da sua conta.');
    expect(mensagem).toHaveAttribute('tabindex', '-1');

    ref.current.focus();

    expect(mensagem).toHaveFocus();
  });
});
