import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Input from './Input';

describe('Input', () => {
  it('RNF-02: o rótulo associado pelo id dá nome acessível ao campo', () => {
    render(
      <>
        <label htmlFor="email">E-mail</label>
        <Input id="email" type="email" />
      </>,
    );

    expect(screen.getByRole('textbox', { name: 'E-mail' })).toBeInTheDocument();
  });

  it('repassa o que a pessoa digita para onChange', async () => {
    const onChange = vi.fn();
    render(
      <>
        <label htmlFor="nome">Nome</label>
        <Input id="nome" onChange={onChange} />
      </>,
    );

    await userEvent.type(screen.getByLabelText('Nome'), 'Maria');

    expect(onChange).toHaveBeenCalled();
    expect(screen.getByLabelText('Nome')).toHaveValue('Maria');
  });

  it('RNF-02: a mensagem de erro fica ligada ao campo por aria-describedby', () => {
    render(
      <>
        <label htmlFor="senha">Senha</label>
        <Input id="senha" type="password" aria-describedby="senha-erro" aria-invalid="true" />
        <span id="senha-erro">A senha deve ter pelo menos 8 caracteres.</span>
      </>,
    );

    expect(screen.getByLabelText('Senha')).toHaveAccessibleDescription('A senha deve ter pelo menos 8 caracteres.');
  });
});
