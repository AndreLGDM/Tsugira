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

// jsdom não tem IntersectionObserver: o simulado guarda o callback, as opções e a instância criada.
describe('SobreONomePage: revelar ao rolar', () => {
  const tinhaObserver = 'IntersectionObserver' in window;
  const original = window.IntersectionObserver;
  let observador;
  let IntersectionObserverSimulado;

  beforeEach(() => {
    observador = undefined;
    IntersectionObserverSimulado = vi.fn(function (callback, opcoes) {
      this.callback = callback;
      this.opcoes = opcoes;
      this.observe = vi.fn();
      this.unobserve = vi.fn();
      this.disconnect = vi.fn();
      observador = this;
    });
    window.IntersectionObserver = IntersectionObserverSimulado;
  });

  afterEach(() => {
    if (tinhaObserver) window.IntersectionObserver = original;
    else delete window.IntersectionObserver;
  });

  // painéis que se revelam: as seções do nome e o fechamento com a marca e o slogan
  const paineis = (container) => [...container.querySelectorAll('section'), screen.getByText(SLOGAN).parentElement];

  it('RNF-02: com o observer disponível, a raiz recebe data-pronto e cada seção é observada', () => {
    const { container } = renderizar();

    expect(container.firstChild).toHaveAttribute('data-pronto', 'true');
    const alvos = paineis(container);
    expect(alvos).toHaveLength(Object.keys(SECOES).length + 1);
    alvos.forEach((alvo) => expect(observador.observe).toHaveBeenCalledWith(alvo));
  });

  it('RNF-02: a seção que entra na tela recebe data-visivel="true" e sai da observação', () => {
    const { container } = renderizar();
    const [entrou, foraDaTela] = paineis(container);

    observador.callback(
      [
        { target: entrou, isIntersecting: true },
        { target: foraDaTela, isIntersecting: false },
      ],
      observador,
    );

    expect(entrou).toHaveAttribute('data-visivel', 'true');
    expect(observador.unobserve).toHaveBeenCalledWith(entrou);
    expect(foraDaTela).not.toHaveAttribute('data-visivel');
    expect(observador.unobserve).not.toHaveBeenCalledWith(foraDaTela);
  });

  it('RNF-02: desconecta o observer ao sair da página', () => {
    const { unmount } = renderizar();

    unmount();

    expect(observador.disconnect).toHaveBeenCalled();
  });

  it('RF-28 / CA-5: sem IntersectionObserver, nada fica escondido e todo o texto está no documento', () => {
    delete window.IntersectionObserver;

    const { container } = renderizar();

    expect(container.firstChild).not.toHaveAttribute('data-pronto');
    expect(screen.getByText(FRASE)).toBeInTheDocument();
    Object.entries(SECOES).forEach(([titulo, texto]) => {
      expect(screen.getByRole('heading', { level: 2, name: titulo })).toBeInTheDocument();
      expect(screen.getByText(texto)).toBeInTheDocument();
    });
    expect(screen.getByText(SLOGAN)).toBeInTheDocument();
  });

  it('RF-28 / CA-5, RNF-02: revela com limiar 0, para uma seção mais alta que a janela (zoom alto) não ficar apagada', () => {
    renderizar();

    expect(IntersectionObserverSimulado).toHaveBeenCalledTimes(1);
    expect(observador.opcoes).toEqual({ threshold: 0, rootMargin: '0px 0px -15% 0px' });
  });
});

describe('SobreONomePage, fatia 2', () => {
  it('RNF-10 / CA-14: o título da aba é "Sobre o nome · Tsugira", com um só <title>', () => {
    renderizar();

    expect(document.title).toBe('Sobre o nome · Tsugira');
    expect(document.querySelectorAll('title')).toHaveLength(1);
  });
});
