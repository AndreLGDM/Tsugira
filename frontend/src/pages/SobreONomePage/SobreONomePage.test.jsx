import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';

// UC-35: a página é estática; se tentasse a rede, a chamada falharia como API fora do ar.
const apiClient = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn(), put: vi.fn(), delete: vi.fn() }));
vi.mock('../../services/apiClient', () => ({ default: apiClient }));

import SobreONomePage from './SobreONomePage';

const FRASE = 'Não podemos construir uma sociedade justa ignorando as rupturas que existem nela.';
const SLOGAN = 'A reconstrução de uma sociedade mais justa.';
// texto exato da tabela do RF-28 em docs/02-requisitos.md
const SECOES = {
  Tsugi:
    'Vem do Kintsugi, a arte japonesa de reparar cerâmicas quebradas com ouro. Em vez de esconder as rachaduras, o Kintsugi as destaca: a peça reparada carrega a própria história e se torna ainda mais valiosa.',
  Ra: 'Vem de Libra, a balança, símbolo de equilíbrio e justiça.',
  'Reconstruir sem esconder':
    'Toda sociedade tem rupturas: oportunidades que não chegam a todos, direitos que ficam pelo caminho, portas que se fecham para alguns. O Tsugira nasce da ideia de que nada se reconstrói fingindo que elas não existem. É olhando para cada fratura que se descobre onde colocar o ouro.',
};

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

  it.each(Object.entries(SECOES))('RF-28 / CA-3: a seção "%s" tem o título e o texto exato', (titulo, texto) => {
    renderizar();

    const cabecalho = screen.getByRole('heading', { level: 2, name: titulo });
    expect(within(cabecalho.parentElement).getByText(texto)).toBeInTheDocument();
  });

  it('RF-28 / CA-3: o fechamento mostra a marca "TSUGIRA" e, abaixo, o slogan', () => {
    renderizar();

    const marca = screen.getByRole('img', { name: 'Tsugira' });
    const slogan = screen.getByText(SLOGAN);
    expect(marca).toHaveTextContent(/^TSUGIRA$/);
    expect(marca.compareDocumentPosition(slogan) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('RF-28 / CA-3: nenhum texto da página contém "ODS"', () => {
    const { container } = renderizar();

    expect(container.textContent).not.toMatch(/ODS/);
  });

  it('RF-28 / CA-5: com a API fora do ar, mostra o conteúdo completo sem chamar a API e sem mensagem de erro', () => {
    renderizar();

    expect(screen.getByRole('heading', { level: 1, name: 'Sobre o nome' })).toBeInTheDocument();
    expect(screen.getByText(FRASE)).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    Object.values(apiClient).forEach((fn) => expect(fn).not.toHaveBeenCalled());
  });
});
