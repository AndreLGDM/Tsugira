import { act, fireEvent, render, screen } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import Toast from './Toast';

const MENSAGEM = 'Dados atualizados.';

// relógio simulado (RNF-10 / CA-15): os testes usam fireEvent e act, que não esperam por temporizador,
// porque o waitFor da Testing Library não avança o relógio simulado do Vitest
beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const passar = (ms) => act(() => vi.advanceTimersByTime(ms));
// o aviso é o elemento que reúne os três filhos: a mensagem, o botão e a barra (classes.md)
const aviso = () => screen.getByRole('status').parentElement;
const fechar = () => screen.getByRole('button', { name: 'Fechar aviso' });
// o navegador dispara os eventos de ponteiro e de mouse ao entrar e ao sair
const mouseEntra = (elemento) => {
  fireEvent.pointerEnter(elemento);
  fireEvent.mouseEnter(elemento);
};
const mouseSai = (elemento) => {
  fireEvent.pointerLeave(elemento);
  fireEvent.mouseLeave(elemento);
};

function renderizar() {
  const aoFechar = vi.fn();
  const resultado = render(
    <>
      <button type="button">Antes do aviso</button>
      <Toast aoFechar={aoFechar}>{MENSAGEM}</Toast>
    </>,
  );
  return { aoFechar, ...resultado };
}

describe('Toast', () => {
  it('RNF-10 / CA-15: mostra a mensagem com role status e aria-live polite, sem receber o foco, com o botão Fechar aviso fora da região anunciada e a barra com aria-hidden', () => {
    const aoFechar = vi.fn();
    const { rerender } = render(<button type="button">Antes do aviso</button>);
    const antes = screen.getByRole('button', { name: 'Antes do aviso' });
    antes.focus();

    rerender(
      <>
        <button type="button">Antes do aviso</button>
        <Toast aoFechar={aoFechar}>{MENSAGEM}</Toast>
      </>,
    );

    const mensagem = screen.getByRole('status');
    expect(mensagem).toHaveTextContent(MENSAGEM);
    expect(mensagem).toHaveAttribute('aria-live', 'polite');
    expect(mensagem).not.toHaveAttribute('tabindex');
    // o foco fica onde estava
    expect(antes).toHaveFocus();

    const botao = fechar();
    expect(botao).toHaveAttribute('type', 'button');
    expect(mensagem).not.toContainElement(botao);
    expect(mensagem).not.toHaveTextContent('Fechar aviso');

    const filhos = [...aviso().children];
    expect(filhos).toContain(mensagem);
    expect(filhos).toContain(botao);
    expect(filhos.some((filho) => filho.getAttribute('aria-hidden') === 'true')).toBe(true);
    expect(aviso()).not.toHaveAttribute('tabindex');
    expect(aoFechar).not.toHaveBeenCalled();
  });

  it('RNF-10 / CA-15: com o relógio simulado, continua aos 4,9 s e chama aoFechar aos 5 s, uma vez só', () => {
    const { aoFechar } = renderizar();

    passar(4900);
    expect(aoFechar).not.toHaveBeenCalled();

    passar(100);
    expect(aoFechar).toHaveBeenCalledOnce();

    passar(10000);
    expect(aoFechar).toHaveBeenCalledOnce();
  });

  it('RNF-10 / CA-15: a contagem pausa com o mouse sobre o aviso e continua de onde parou quando o mouse sai', () => {
    const { aoFechar } = renderizar();

    passar(3000);
    mouseEntra(aviso());
    passar(10000);
    expect(aoFechar).not.toHaveBeenCalled();

    mouseSai(aviso());
    // faltavam 2 s quando o mouse entrou
    passar(1900);
    expect(aoFechar).not.toHaveBeenCalled();
    passar(100);
    expect(aoFechar).toHaveBeenCalledOnce();
  });

  it('RNF-10 / CA-15: a contagem pausa com o foco em Fechar aviso e continua de onde parou quando o foco sai', () => {
    const { aoFechar } = renderizar();

    passar(3000);
    act(() => fechar().focus());
    passar(10000);
    expect(aoFechar).not.toHaveBeenCalled();

    act(() => screen.getByRole('button', { name: 'Antes do aviso' }).focus());
    passar(1900);
    expect(aoFechar).not.toHaveBeenCalled();
    passar(100);
    expect(aoFechar).toHaveBeenCalledOnce();
  });

  it('RNF-10 / CA-15: Fechar aviso chama aoFechar na hora', () => {
    const { aoFechar } = renderizar();

    passar(1000);
    fireEvent.click(fechar());

    expect(aoFechar).toHaveBeenCalledOnce();
  });

  it('RNF-10 / CA-15: desmontado antes dos 5 s, não chama aoFechar', () => {
    const { aoFechar, unmount } = renderizar();

    passar(4000);
    unmount();
    passar(10000);

    expect(aoFechar).not.toHaveBeenCalled();
  });

  it('RNF-10 / CA-15: com prefers-reduced-motion: reduce, a barra não anima e o aviso fecha aos 5 s', () => {
    // o jsdom não calcula a media query nem aplica CSS: lê o texto do CSS, como styles/global.test.js (caminho a partir de frontend/)
    const css = readFileSync('src/components/Toast/Toast.module.css', 'utf8');
    // a barra diminui por animação do CSS, em 5 segundos
    expect(css).toMatch(/@keyframes\s+[\w-]+/);
    const animacoes = css.match(/animation(-[a-z-]+)?\s*:[^;}]*/g) ?? [];
    expect(animacoes.length, 'Toast.module.css não declara a animação da barra').toBeGreaterThan(0);
    expect(animacoes.join(' ')).toMatch(/\b(5s|5000ms)\b/);
    // sem !important, a regra global de styles/global.css (RNF-02) desliga a animação com prefers-reduced-motion: reduce
    animacoes.forEach((declaracao) => expect(declaracao).not.toMatch(/!important/));

    vi.stubGlobal(
      'matchMedia',
      vi.fn((consulta) => ({
        matches: consulta.includes('prefers-reduced-motion: reduce'),
        media: consulta,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    );
    // nenhum evento de animação: o fechamento vem do temporizador, nunca do animationend
    const { aoFechar } = renderizar();

    passar(4900);
    expect(aoFechar).not.toHaveBeenCalled();
    passar(100);
    expect(aoFechar).toHaveBeenCalledOnce();
  });
});
