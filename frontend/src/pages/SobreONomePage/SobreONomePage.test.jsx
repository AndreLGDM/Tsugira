import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';

// UC-35: a página é estática; se tentasse a rede, a chamada falharia como API fora do ar.
const apiClient = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn(), put: vi.fn(), delete: vi.fn() }));
vi.mock('../../services/apiClient', () => ({ default: apiClient }));

import SobreONomePage from './SobreONomePage';

const FRASE = 'Não podemos construir uma sociedade justa ignorando as rupturas que existem nela.';

function renderizar() {
  return render(
    <MemoryRouter initialEntries={['/sobre-o-nome']}>
      <SobreONomePage />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  vi.resetAllMocks();
  const foraDoAr = () => Promise.reject(Object.assign(new Error('Não foi possível conectar.'), { status: 0 }));
  Object.values(apiClient).forEach((fn) => fn.mockImplementation(foraDoAr));
});

describe('SobreONomePage', () => {
  it('RF-28 / CA-3: mostra o título "Sobre o nome"', () => {
    renderizar();

    expect(screen.getByRole('heading', { level: 1, name: 'Sobre o nome' })).toBeInTheDocument();
  });

  it('RF-28 / CA-3: mostra a frase de destaque', () => {
    renderizar();

    expect(screen.getByText(FRASE)).toBeInTheDocument();
  });

  it('RF-28 / CA-3: os textos citam Kintsugi, Libra, ODS 5 e ODS 10', () => {
    renderizar();

    expect(screen.getAllByText(/Kintsugi/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Libra/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/ODS 5\b/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/ODS 10\b/).length).toBeGreaterThan(0);
  });

  it('RF-28 / CA-5: com a API fora do ar, mostra o conteúdo completo sem chamar a API e sem mensagem de erro', () => {
    renderizar();

    expect(screen.getByRole('heading', { level: 1, name: 'Sobre o nome' })).toBeInTheDocument();
    expect(screen.getByText(FRASE)).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    Object.values(apiClient).forEach((fn) => expect(fn).not.toHaveBeenCalled());
  });
});
