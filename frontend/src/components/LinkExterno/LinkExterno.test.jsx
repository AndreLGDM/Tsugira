import { render, screen } from '@testing-library/react';
import LinkExterno from './LinkExterno';

// classes.md, "Frontend da fatia 4": o LinkDaOrganizacao de PecasDaOrganizacao.jsx, movido para components/LinkExterno, sem mudar o
// que mostra. Usado pela AdminOrganizacoesPage e pela OportunidadeDetalhePage (UC-11, RF-16 / CA-7, RF-08 / CA-22, RS-21).
const AVISO_DE_SAIDA = 'Este link sai do Tsugira. O Tsugira nunca pede sua senha em outro site.';
const contem = (texto) => new RegExp(texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));

describe('LinkExterno', () => {
  it('RS-21: o link externo abre em nova aba com rel noopener noreferrer', () => {
    render(<LinkExterno link="https://www.coletivotravessia.org/inscricao" />);

    const link = screen.getByRole('link', { name: contem('https://www.coletivotravessia.org/inscricao') });
    expect(link).toHaveAttribute('href', 'https://www.coletivotravessia.org/inscricao');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('RF-16 / CA-7, RS-21: o nome do servidor aparece em destaque antes do endereço completo, com o aviso de saída logo abaixo', () => {
    const { container } = render(<LinkExterno link="https://www.coletivotravessia.org/inscricao" />);

    const servidor = screen.getByText('www.coletivotravessia.org');
    expect(servidor.tagName).toBe('STRONG');
    const link = screen.getByRole('link');
    expect(Boolean(servidor.compareDocumentPosition(link) & Node.DOCUMENT_POSITION_FOLLOWING)).toBe(true);
    const aviso = screen.getByText(AVISO_DE_SAIDA);
    expect(Boolean(link.compareDocumentPosition(aviso) & Node.DOCUMENT_POSITION_FOLLOWING)).toBe(true);
    expect(container).toHaveTextContent(AVISO_DE_SAIDA);
  });

  it('RF-16 / CA-7, RS-21: servidor com letras de outro alfabeto aparece na forma ASCII', () => {
    render(<LinkExterno link="https://аррӏе.com" />);

    expect(screen.getByText('xn--80ak6aa92e.com')).toBeInTheDocument();
  });

  it.each(['http://exemplo.org/curso', 'javascript:alert(1)', 'exemplo.org/curso'])('RS-21: valor que não começa com https não vira link (%s)', (valor) => {
    render(<LinkExterno link={valor} />);

    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    expect(screen.queryByText(AVISO_DE_SAIDA)).not.toBeInTheDocument();
  });

  it.each([null, undefined, ''])('RF-16 / CA-7: sem link (%s), nada aparece', (valor) => {
    const { container } = render(<LinkExterno link={valor} />);

    expect(container).toBeEmptyDOMElement();
  });
});
