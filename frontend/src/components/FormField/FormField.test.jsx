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
});
