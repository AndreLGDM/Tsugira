import { render, screen } from '@testing-library/react';
import FormField from './FormField';

describe('FormField', () => {
  it('RNF-09 / CA-3: com obrigatorio, o rótulo mostra "(obrigatório)" e o campo é anunciado como obrigatório', () => {
    render(<FormField id="email" label="E-mail" type="email" obrigatorio />);

    // "(obrigatório)" fica fora do nome acessível: quem anuncia é o aria-required
    const campo = screen.getByRole('textbox', { name: 'E-mail' });
    expect(campo).toHaveAttribute('aria-required', 'true');
    expect(campo.labels[0]).toHaveTextContent('(obrigatório)');
    expect(screen.getByText('(obrigatório)')).toBeVisible();
  });

  it('RNF-09 / CA-3: sem obrigatorio, não há a indicação nem aria-required', () => {
    render(<FormField id="link" label="Link" />);

    const campo = screen.getByRole('textbox', { name: 'Link' });
    expect(campo).not.toHaveAttribute('aria-required');
    expect(screen.queryByText('(obrigatório)')).not.toBeInTheDocument();
  });

  it('RNF-02: o erro fica ligado ao campo como descrição acessível e marca o campo como inválido', () => {
    render(<FormField id="email" label="E-mail" type="email" obrigatorio erro="Informe o e-mail." />);

    const campo = screen.getByRole('textbox', { name: 'E-mail' });
    expect(campo).toHaveAccessibleDescription('Informe o e-mail.');
    expect(campo).toHaveAttribute('aria-invalid', 'true');
  });

  it('RF-01 / CA-16, RS-02: o aviso aparece junto ao campo, em região aria-live="polite", ligado por aria-describedby e sem marcar o campo como inválido', () => {
    const { container } = render(<FormField id="senha" label="Senha" type="password" aviso="A senha não pode ter acentos." />);

    const campo = screen.getByLabelText('Senha');
    expect(campo).toHaveAccessibleDescription(/A senha não pode ter acentos\./);
    expect(campo).not.toHaveAttribute('aria-invalid');
    const regiao = container.querySelector('[aria-live="polite"]');
    expect(regiao).toHaveTextContent('A senha não pode ter acentos.');
  });

  it('RF-01 / CA-12, CA-16: a região do aviso existe sempre, vazia sem aviso, e passa a anunciar o aviso quando ele chega', () => {
    const { container, rerender } = render(<FormField id="senha" label="Senha" type="password" />);
    const regiao = container.querySelector('[aria-live="polite"]');
    expect(regiao).toBeInTheDocument();
    expect(regiao).toBeEmptyDOMElement();

    rerender(<FormField id="senha" label="Senha" type="password" aviso="As senhas ainda não são iguais." />);

    expect(container.querySelector('[aria-live="polite"]')).toBe(regiao);
    expect(regiao).toHaveTextContent('As senhas ainda não são iguais.');
  });

  it('RF-01 / CA-16: com erro, o aviso não aparece, para a mensagem não se repetir', () => {
    render(
      <FormField id="senha" label="Senha" type="password" erro="A senha não pode ter acentos." aviso="A senha não pode ter acentos." />,
    );

    expect(screen.getAllByText('A senha não pode ter acentos.')).toHaveLength(1);
    expect(screen.getByLabelText('Senha')).toHaveAttribute('aria-invalid', 'true');
  });

  // o estilo vem do CSS Module: o teste confere que a aparência muda (classe e ícone), não o nome da classe
  it('RF-01 / CA-9, CA-12, CA-16, RNF-10 / CA-10: o aviso aparece com ícone de alerta decorativo e aparência diferente da dica', () => {
    const { container } = render(<FormField id="nome" label="Nome" dica="Como você quer ser chamada." aviso="A senha pode ter até 72 caracteres." />);

    const regiao = container.querySelector('[aria-live="polite"]');
    const dica = screen.getByText('Como você quer ser chamada.');
    expect(regiao).toHaveTextContent('A senha pode ter até 72 caracteres.');
    expect(container.querySelectorAll('svg[aria-hidden="true"]')).toHaveLength(1);
    expect(regiao.className).not.toBe(dica.className);
  });

  it('RF-01 / CA-12, RNF-09 / CA-5: com sucesso, o aviso aparece com outro ícone e outra aparência que a do alerta', () => {
    const { container, rerender } = render(<FormField id="confirmacao" label="Confirmar senha" aviso="As senhas ainda não são iguais." />);
    const regiao = container.querySelector('[aria-live="polite"]');
    const classeDoAlerta = regiao.className;
    const iconeDoAlerta = container.querySelector('svg[aria-hidden="true"]').cloneNode(true);

    rerender(<FormField id="confirmacao" label="Confirmar senha" aviso="As senhas são iguais." sucesso />);

    expect(container.querySelector('[aria-live="polite"]')).toBe(regiao);
    expect(regiao).toHaveTextContent('As senhas são iguais.');
    expect(screen.getByLabelText('Confirmar senha')).toHaveAccessibleDescription(/As senhas são iguais\./);
    expect(container.querySelectorAll('svg[aria-hidden="true"]')).toHaveLength(1);
    expect(container.querySelector('svg[aria-hidden="true"]').isEqualNode(iconeDoAlerta)).toBe(false);
    expect(regiao.className).not.toBe(classeDoAlerta);
  });

  it('RF-01 / CA-16: sem aviso, não há ícone de alerta nem de sucesso', () => {
    const { container } = render(<FormField id="nome" label="Nome" sucesso />);

    expect(container.querySelector('svg[aria-hidden="true"]')).toBeNull();
  });
});
