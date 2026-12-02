import { render, screen } from '@testing-library/react';
import Marca from './Marca';

describe('Marca', () => {
  it('RF-28 / CA-1: mostra "TSUGIRA" em maiúsculas e o leitor de tela ouve "Tsugira"', () => {
    render(<Marca />);

    const marca = screen.getByRole('img', { name: 'Tsugira' });
    // escrito em maiúsculas no componente, não por text-transform: o texto do DOM já é "TSUGIRA"
    expect(marca).toHaveTextContent(/^TSUGIRA$/);
  });

  it('RF-28 / CA-1: não é link nem título; quem a envolve decide', () => {
    render(<Marca />);

    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    expect(screen.queryByRole('heading')).not.toBeInTheDocument();
  });
});
