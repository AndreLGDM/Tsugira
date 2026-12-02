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

  it('RNF-09 / CA-1: o campo de senha começa oculto, com o botão "Mostrar senha" de ícone decorativo', () => {
    render(
      <>
        <label htmlFor="senha">Senha</label>
        <Input id="senha" type="password" />
      </>,
    );

    const botao = screen.getByRole('button', { name: 'Mostrar senha' });
    expect(screen.getByLabelText('Senha')).toHaveAttribute('type', 'password');
    expect(botao).toHaveAttribute('type', 'button');
    expect(botao).not.toHaveAttribute('aria-pressed');
    expect(botao.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  });

  it('RNF-09 / CA-1: "Mostrar senha" deixa a senha legível sem mudar o valor nem enviar; "Ocultar senha" volta a ocultar', async () => {
    const onSubmit = vi.fn((evento) => evento.preventDefault());
    const user = userEvent.setup();
    render(
      <form onSubmit={onSubmit}>
        <label htmlFor="senha">Senha</label>
        <Input id="senha" type="password" />
      </form>,
    );
    await user.type(screen.getByLabelText('Senha'), 'Tsugira#2026a');

    await user.click(screen.getByRole('button', { name: 'Mostrar senha' }));

    expect(screen.getByLabelText('Senha')).toHaveAttribute('type', 'text');
    expect(screen.getByLabelText('Senha')).toHaveValue('Tsugira#2026a');
    expect(screen.queryByRole('button', { name: 'Mostrar senha' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Ocultar senha' }));

    expect(screen.getByLabelText('Senha')).toHaveAttribute('type', 'password');
    expect(screen.getByLabelText('Senha')).toHaveValue('Tsugira#2026a');
    expect(screen.getByRole('button', { name: 'Mostrar senha' })).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('RNF-09 / CA-1: campo que não é de senha não tem o botão de mostrar', () => {
    render(
      <>
        <label htmlFor="email">E-mail</label>
        <Input id="email" type="email" />
      </>,
    );

    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});
