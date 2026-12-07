import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Input, { IconeDoAviso } from './Input';

const AVISO_COLAR = 'Digite a senha de novo para confirmar.';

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

  // fireEvent devolve false quando o evento foi cancelado com preventDefault
  it('RS-46, RNF-09 / CA-5: impede copiar e recortar a senha, oculta ou à mostra, sem mudar o valor', async () => {
    const user = userEvent.setup();
    render(
      <>
        <label htmlFor="senha">Senha</label>
        <Input id="senha" type="password" />
      </>,
    );
    await user.type(screen.getByLabelText('Senha'), 'Tsugira#2026a');

    expect(fireEvent.copy(screen.getByLabelText('Senha'))).toBe(false);
    expect(fireEvent.cut(screen.getByLabelText('Senha'))).toBe(false);

    await user.click(screen.getByRole('button', { name: 'Mostrar senha' }));

    expect(screen.getByLabelText('Senha')).toHaveAttribute('type', 'text');
    expect(fireEvent.copy(screen.getByLabelText('Senha'))).toBe(false);
    expect(fireEvent.cut(screen.getByLabelText('Senha'))).toBe(false);
    expect(screen.getByLabelText('Senha')).toHaveValue('Tsugira#2026a');
  });

  it('RS-46: onCopy e onCut passados ao campo de senha não desligam o bloqueio de copiar e recortar', () => {
    render(
      <>
        <label htmlFor="senha">Senha</label>
        <Input id="senha" type="password" defaultValue="Tsugira#2026a" onCopy={vi.fn()} onCut={vi.fn()} />
      </>,
    );

    expect(fireEvent.copy(screen.getByLabelText('Senha'))).toBe(false);
    expect(fireEvent.cut(screen.getByLabelText('Senha'))).toBe(false);
  });

  it('RS-46, RNF-09 / CA-5: permite colar no campo de senha', async () => {
    const user = userEvent.setup();
    render(
      <>
        <label htmlFor="senha">Senha</label>
        <Input id="senha" type="password" />
      </>,
    );

    expect(fireEvent.paste(screen.getByLabelText('Senha'))).toBe(true);

    await user.click(screen.getByLabelText('Senha'));
    await user.paste('Tsugira#2026a');

    expect(screen.getByLabelText('Senha')).toHaveValue('Tsugira#2026a');
    expect(screen.queryByText(AVISO_COLAR)).not.toBeInTheDocument();
  });

  it('RS-46, RNF-09 / CA-5, RF-01 / CA-12: o campo de confirmação impede colar e mostra o aviso', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <>
        <label htmlFor="confirmacao">Confirmar senha</label>
        <Input id="confirmacao" type="password" confirmacao />
      </>,
    );
    const regiao = container.querySelector('[aria-live="polite"]');
    expect(regiao).not.toBeNull();
    expect(regiao).toBeEmptyDOMElement();
    const icones = container.querySelectorAll('svg[aria-hidden="true"]').length;

    expect(fireEvent.paste(screen.getByLabelText('Confirmar senha'))).toBe(false);
    await user.click(screen.getByLabelText('Confirmar senha'));
    await user.paste('Tsugira#2026a');

    expect(screen.getByLabelText('Confirmar senha')).toHaveValue('');
    expect(regiao).toHaveTextContent(AVISO_COLAR);
    // o aviso vem com ícone decorativo, além do olho do botão de mostrar
    expect(container.querySelectorAll('svg[aria-hidden="true"]').length).toBeGreaterThan(icones);
  });

  it('RNF-09 / CA-5: no campo de confirmação, digitar tira o aviso de colar e segue para o onChange de quem usa o campo', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(
      <>
        <label htmlFor="confirmacao">Confirmar senha</label>
        <Input id="confirmacao" type="password" confirmacao onChange={onChange} />
      </>,
    );
    fireEvent.paste(screen.getByLabelText('Confirmar senha'));
    expect(await screen.findByText(AVISO_COLAR)).toBeInTheDocument();

    await user.type(screen.getByLabelText('Confirmar senha'), 'T');

    expect(screen.queryByText(AVISO_COLAR)).not.toBeInTheDocument();
    expect(onChange).toHaveBeenCalled();
    expect(onChange.mock.calls.at(-1)[0].target.value).toBe('T');
  });

  it('RS-46: onPaste passado ao campo de confirmação não desliga o bloqueio de colar', () => {
    render(
      <>
        <label htmlFor="confirmacao">Confirmar senha</label>
        <Input id="confirmacao" type="password" confirmacao onPaste={vi.fn()} />
      </>,
    );

    expect(fireEvent.paste(screen.getByLabelText('Confirmar senha'))).toBe(false);
  });

  it('RS-46, RNF-09 / CA-5: o campo de confirmação também impede copiar e recortar, oculto ou à mostra', async () => {
    const user = userEvent.setup();
    render(
      <>
        <label htmlFor="confirmacao">Confirmar senha</label>
        <Input id="confirmacao" type="password" confirmacao />
      </>,
    );
    await user.type(screen.getByLabelText('Confirmar senha'), 'Tsugira#2026a');

    expect(fireEvent.copy(screen.getByLabelText('Confirmar senha'))).toBe(false);
    expect(fireEvent.cut(screen.getByLabelText('Confirmar senha'))).toBe(false);

    await user.click(screen.getByRole('button', { name: 'Mostrar senha' }));

    expect(fireEvent.copy(screen.getByLabelText('Confirmar senha'))).toBe(false);
    expect(fireEvent.cut(screen.getByLabelText('Confirmar senha'))).toBe(false);
    expect(fireEvent.paste(screen.getByLabelText('Confirmar senha'))).toBe(false);
    expect(screen.getByLabelText('Confirmar senha')).toHaveValue('Tsugira#2026a');
  });

  it('RS-46: campo que não é de senha continua deixando copiar e recortar', () => {
    render(
      <>
        <label htmlFor="email">E-mail</label>
        <Input id="email" type="email" defaultValue="maria@exemplo.com" />
      </>,
    );

    expect(fireEvent.copy(screen.getByLabelText('E-mail'))).toBe(true);
    expect(fireEvent.cut(screen.getByLabelText('E-mail'))).toBe(true);
  });

  it('RF-01 / CA-9: o campo de senha não corta o que passa de 72 caracteres', async () => {
    const user = userEvent.setup();
    const senha73 = 'Aa1!' + 'b'.repeat(69);
    render(
      <>
        <label htmlFor="senha">Senha</label>
        <Input id="senha" type="password" />
      </>,
    );

    await user.click(screen.getByLabelText('Senha'));
    await user.paste(senha73);

    expect(screen.getByLabelText('Senha')).toHaveValue(senha73);
    expect(screen.getByLabelText('Senha')).not.toHaveAttribute('maxlength');
  });
});

// O ícone é decorativo (aria-hidden): não tem papel nem nome, então o SVG é lido direto.
// Fase 7 (RNF-10 / CA-23; classes.md, IconeDoAviso): a prop booleana `sucesso` deu lugar a `tipo` (`erro`, `alerta`, `informativo` ou
// `sucesso`, os nomes do Alert), com os quatro desenhos de um conjunto só, no mesmo tamanho; até a Fase 7, estes testes usavam
// `<IconeDoAviso />` (círculo com "!") e `<IconeDoAviso sucesso />`. O desenho é reconhecido pelo atributo data-icone, com o valor do tipo.
describe('IconeDoAviso', () => {
  const TIPOS = ['erro', 'alerta', 'informativo', 'sucesso'];

  it.each(TIPOS)('RNF-10 / CA-23: o tipo %s tem 20 px, data-icone com o tipo e fica escondido do leitor de tela, sem nome acessível', (tipo) => {
    const { container } = render(<IconeDoAviso tipo={tipo} />);
    const svg = container.querySelector('svg');

    expect(svg).toHaveAttribute('width', '20');
    expect(svg).toHaveAttribute('height', '20');
    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(svg).toHaveAttribute('data-icone', tipo);
    expect(svg).not.toHaveAttribute('aria-label');
    expect(svg.querySelector('title')).toBeNull();
  });

  it('RNF-10 / CA-23: os quatro desenhos são diferentes entre si; o erro e a informação são círculos, o alerta não', () => {
    const desenho = (tipo) => render(<IconeDoAviso tipo={tipo} />).container.querySelector('svg');
    const [erro, alerta, informativo, sucesso] = TIPOS.map(desenho);

    expect(new Set([erro, alerta, informativo, sucesso].map((svg) => [...svg.children].map((filho) => new XMLSerializer().serializeToString(filho)).join(''))).size).toBe(4);
    expect(erro.querySelector('circle')).not.toBeNull();
    expect(informativo.querySelector('circle')).not.toBeNull();
    expect(alerta.querySelector('circle')).toBeNull();
  });
});

// Fase 7 (RNF-10 / CA-23, CA-20): "Digite a senha de novo para confirmar." é aviso de erro, com o círculo com X
describe('Input, ícone do aviso de colar (Fase 7)', () => {
  it('RNF-10 / CA-23: o aviso do campo de confirmação mostra o ícone de erro', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <>
        <label htmlFor="confirmacao">Confirmar senha</label>
        <Input id="confirmacao" type="password" confirmacao />
      </>,
    );

    await user.click(screen.getByLabelText('Confirmar senha'));
    await user.paste('Tsugira#2026a');

    const regiao = container.querySelector('[aria-live="polite"]');
    expect(regiao).toHaveTextContent('Digite a senha de novo para confirmar.');
    const icones = regiao.querySelectorAll('svg');
    expect(icones).toHaveLength(1);
    expect(icones[0]).toHaveAttribute('data-icone', 'erro');
    expect(icones[0]).toHaveAttribute('aria-hidden', 'true');
  });
});
