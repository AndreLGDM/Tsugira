import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import HomePage from './HomePage';

// se algum dos pacotes do medidor for carregado, a fábrica do mock roda e marca (RF-01 / CA-18)
const medidor = vi.hoisted(() => ({ carregados: [] }));
vi.mock('@zxcvbn-ts/core', () => {
  medidor.carregados.push('core');
  return { ZxcvbnFactory: class { check() { return { score: 0 }; } } };
});
vi.mock('@zxcvbn-ts/language-common', () => {
  medidor.carregados.push('language-common');
  return { adjacencyGraphs: {}, dictionary: {} };
});
vi.mock('@zxcvbn-ts/language-pt-br', () => {
  medidor.carregados.push('language-pt-br');
  return { dictionary: {}, translations: {} };
});

function renderizar() {
  return render(
    <MemoryRouter>
      <HomePage />
    </MemoryRouter>,
  );
}

describe('HomePage', () => {
  it('RNF-02: mostra o título principal da página', () => {
    renderizar();

    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
  });

  it('RF-28 / CA-2: mostra a frase de destaque', () => {
    renderizar();

    expect(screen.getByText('Não podemos construir uma sociedade justa ignorando as rupturas que existem nela.')).toBeInTheDocument();
  });

  it('RF-28 / CA-2: mostra a marca "TSUGIRA"', () => {
    renderizar();

    expect(screen.getByRole('img', { name: 'Tsugira' })).toHaveTextContent(/^TSUGIRA$/);
  });

  it('RF-01 / CA-18: abrir a página inicial não carrega os pacotes do medidor de força', () => {
    renderizar();

    expect(medidor.carregados).toEqual([]);
  });
});
