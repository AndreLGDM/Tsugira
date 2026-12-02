import { render, screen } from '@testing-library/react';
import FraseDestaque from './FraseDestaque';

const FRASE = 'Não podemos construir uma sociedade justa ignorando as rupturas que existem nela.';

describe('FraseDestaque', () => {
  it('RF-28 / CA-2: mostra a frase de destaque exata em um parágrafo', () => {
    render(<FraseDestaque />);

    expect(screen.getByText(FRASE).tagName).toBe('P');
  });
});
