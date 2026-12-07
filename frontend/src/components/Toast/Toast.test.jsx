import { useState } from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import Toast, { AvisosContext } from './Toast';

// 2 palavras: 2 s mais 1 s a cada 6 palavras, com o mínimo de 3 s (cenários da fatia 2, classes.md, Toast)
const MENSAGEM = 'Dados atualizados.';
const palavras = (n) => Array.from({ length: n }, (_, i) => `palavra${i + 1}`).join(' ') + '.';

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
// a barra é o filho com aria-hidden do elemento que reúne a mensagem e o botão
const barra = () => [...fechar().parentElement.children].find((filho) => filho.getAttribute('aria-hidden') === 'true');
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

  it('RNF-10 / CA-15: com o relógio simulado, continua até o fim do tempo calculado pelo texto e chama aoFechar no fim, uma vez só', () => {
    const { aoFechar } = renderizar();

    passar(2900);
    expect(aoFechar).not.toHaveBeenCalled();

    passar(100);
    expect(aoFechar).toHaveBeenCalledOnce();

    passar(10000);
    expect(aoFechar).toHaveBeenCalledOnce();
  });

  it('RNF-10 / CA-15: a contagem pausa com o mouse sobre o aviso e continua de onde parou quando o mouse sai', () => {
    const { aoFechar } = renderizar();

    passar(1000);
    mouseEntra(aviso());
    passar(10000);
    expect(aoFechar).not.toHaveBeenCalled();

    mouseSai(aviso());
    // faltavam 2 s dos 3 s quando o mouse entrou
    passar(1900);
    expect(aoFechar).not.toHaveBeenCalled();
    passar(100);
    expect(aoFechar).toHaveBeenCalledOnce();
  });

  it('RNF-10 / CA-15: a contagem pausa com o foco em Fechar aviso e continua de onde parou quando o foco sai', () => {
    const { aoFechar } = renderizar();

    passar(1000);
    act(() => fechar().focus());
    passar(10000);
    expect(aoFechar).not.toHaveBeenCalled();

    act(() => screen.getByRole('button', { name: 'Antes do aviso' }).focus());
    passar(1900);
    expect(aoFechar).not.toHaveBeenCalled();
    passar(100);
    expect(aoFechar).toHaveBeenCalledOnce();
  });

  // Fase 6, item 8 (RNF-10 / CA-15, subitem "Celular"): o toque no aviso também pausa, e o toque fora dele retoma
  it('RNF-10 / CA-15: a contagem pausa com o toque no aviso (pointerdown) e continua de onde parou com o toque fora dele', () => {
    const { aoFechar } = renderizar();

    passar(1000);
    fireEvent.pointerDown(aviso(), { pointerType: 'touch' });
    passar(9000);
    // aos 10 s, continua na tela
    expect(aoFechar).not.toHaveBeenCalled();
    expect(screen.getByRole('status')).toHaveTextContent(MENSAGEM);

    fireEvent.pointerDown(screen.getByRole('button', { name: 'Antes do aviso' }), { pointerType: 'touch' });
    // faltavam 2 s dos 3 s quando a pessoa tocou no aviso
    passar(1900);
    expect(aoFechar).not.toHaveBeenCalled();
    passar(100);
    expect(aoFechar).toHaveBeenCalledOnce();
  });

  it('RNF-10 / CA-15: a contagem pausada pelo toque no aviso volta quando o foco sai dele', () => {
    const { aoFechar } = renderizar();

    passar(1000);
    fireEvent.pointerDown(fechar(), { pointerType: 'touch' });
    act(() => fechar().focus());
    passar(9000);
    expect(aoFechar).not.toHaveBeenCalled();

    act(() => screen.getByRole('button', { name: 'Antes do aviso' }).focus());
    passar(2000);
    expect(aoFechar).toHaveBeenCalledOnce();
  });

  // correção do /gate da Fase 6: só o toque pausa; o clique do mouse não, senão o aviso clicado e depois deixado ficaria parado para sempre
  it('RNF-10 / CA-15: o pointerdown do mouse (pointerType "mouse") não pausa: depois que o mouse sai, a contagem continua de onde parou', () => {
    const { aoFechar } = renderizar();

    passar(1000);
    mouseEntra(aviso());
    fireEvent.pointerDown(aviso(), { pointerType: 'mouse' });
    passar(5000);
    expect(aoFechar).not.toHaveBeenCalled();

    mouseSai(aviso());
    // faltavam 2 s dos 3 s quando o mouse entrou
    passar(1900);
    expect(aoFechar).not.toHaveBeenCalled();
    passar(100);
    expect(aoFechar).toHaveBeenCalledOnce();
  });

  it('RNF-10 / CA-15: o pointerdown do mouse sobre "Fechar aviso", sem o mouse em cima, não segura a contagem', () => {
    const { aoFechar } = renderizar();

    passar(1000);
    fireEvent.pointerDown(fechar(), { pointerType: 'mouse' });
    passar(2000);

    expect(aoFechar).toHaveBeenCalledOnce();
  });

  it('RNF-10 / CA-15: Fechar aviso chama aoFechar na hora', () => {
    const { aoFechar } = renderizar();

    passar(1000);
    fireEvent.click(fechar());

    expect(aoFechar).toHaveBeenCalledOnce();
  });

  it('RNF-10 / CA-15: desmontado antes do fim do tempo calculado, não chama aoFechar', () => {
    const { aoFechar, unmount } = renderizar();

    passar(2000);
    unmount();
    passar(10000);

    expect(aoFechar).not.toHaveBeenCalled();
  });

  it('RNF-10 / CA-15: com prefers-reduced-motion: reduce, a barra não anima e o aviso fecha no tempo calculado pelo texto', () => {
    // o jsdom não calcula a media query nem aplica CSS: lê o texto do CSS, como styles/global.test.js (caminho a partir de frontend/)
    const css = readFileSync('src/components/Toast/Toast.module.css', 'utf8');
    // a barra diminui por animação do CSS; a duração segue o texto e vem do componente (teste do tempo, abaixo)
    expect(css).toMatch(/@keyframes\s+[\w-]+/);
    const animacoes = css.match(/animation(-[a-z-]+)?\s*:[^;}]*/g) ?? [];
    expect(animacoes.length, 'Toast.module.css não declara a animação da barra').toBeGreaterThan(0);
    // sem a duração fixa de 5 s de antes: a barra usa o mesmo tempo da contagem
    expect(animacoes.join(' ')).not.toMatch(/\b(5s|5000ms)\b/);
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

    passar(2900);
    expect(aoFechar).not.toHaveBeenCalled();
    passar(100);
    expect(aoFechar).toHaveBeenCalledOnce();
  });
});

// Cenários da fatia 2 (decisões do usuário em 2026-12-03, itens 10 e 18; classes.md, Toast): tempo pelo texto, região de
// anúncio que já existe, "Fechar aviso" que leva o foco ao título e os dois modos (prop noLugar)
describe('Toast, cenários da fatia 2', () => {
  it.each([
    // 2 s + 5/6 s = 2,83 s, com o mínimo de 3 s
    ['5 palavras', 'Você saiu da sua conta.', 3000],
    // 2 s + 18/6 s
    ['18 palavras', palavras(18), 5000],
    // 2 s + 30/6 s = 7 s, com o máximo de 6 s
    ['30 palavras', palavras(30), 6000],
  ])('RNF-10 / CA-15: o tempo segue o texto: 5 palavras ficam 3 s, 18 ficam 5 s e 30 ficam 6 s (%s)', (_caso, texto, tempo) => {
    const aoFechar = vi.fn();
    render(<Toast aoFechar={aoFechar}>{texto}</Toast>);

    // a barra diminui no mesmo tempo da contagem: a duração vem do componente, no estilo da barra
    const estilo = barra()?.getAttribute('style') ?? '';
    expect(estilo, 'a barra não recebe a duração calculada').toMatch(new RegExp(`(^|[^\\d.])(${tempo / 1000}s|${tempo}ms)\\b`));

    passar(tempo - 100);
    expect(aoFechar).not.toHaveBeenCalled();
    passar(100);
    expect(aoFechar).toHaveBeenCalledOnce();
  });

  // W3C ARIA22: o leitor de tela só anuncia o texto que entra numa região viva que já estava na página
  it('RNF-10 / CA-15: a região de anúncio existe antes do aviso e continua depois que ele some', () => {
    const aoFechar = vi.fn();
    const { rerender } = render(<Toast aoFechar={aoFechar}>{null}</Toast>);

    const regiao = screen.getByRole('status');
    expect(regiao).toHaveAttribute('aria-live', 'polite');
    expect(regiao.textContent.trim()).toBe('');
    expect(screen.queryByRole('button', { name: 'Fechar aviso' })).not.toBeInTheDocument();

    rerender(<Toast aoFechar={aoFechar}>{MENSAGEM}</Toast>);

    expect(screen.getByRole('status')).toBe(regiao);
    expect(regiao).toHaveTextContent(MENSAGEM);

    passar(3000);
    expect(aoFechar).toHaveBeenCalledOnce();
    rerender(<Toast aoFechar={aoFechar}>{null}</Toast>);

    expect(screen.getByRole('status')).toBe(regiao);
    expect(regiao.textContent.trim()).toBe('');
    expect(screen.queryByRole('button', { name: 'Fechar aviso' })).not.toBeInTheDocument();
  });

  it('RNF-10 / CA-15: Fechar aviso leva o foco ao título principal da tela', () => {
    const aoFechar = vi.fn();
    render(
      <main>
        <h1 tabIndex="-1">Minha organização</h1>
        <button type="button">Salvar</button>
        <Toast aoFechar={aoFechar}>{MENSAGEM}</Toast>
      </main>,
    );

    fireEvent.click(fechar());

    expect(aoFechar).toHaveBeenCalledOnce();
    expect(screen.getByRole('heading', { level: 1, name: 'Minha organização' })).toHaveFocus();
  });

  // critério 1 (1ª rodada do /gate da fatia 6): "Dados atualizados." e "Senha alterada." ficam fora da tela em 360 × 780 sem a rolagem
  it('RNF-10 / CA-15, critério 1: com noLugar, quando o texto entra, o aviso é rolado para a área visível com block nearest', () => {
    const rolagens = [];
    const original = Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView = function (opcoes) {
      rolagens.push({ elemento: this, opcoes });
    };
    try {
      const { rerender } = render(<Toast noLugar aoFechar={() => {}} />);
      expect(rolagens).toHaveLength(0);

      rerender(
        <Toast noLugar aoFechar={() => {}}>
          {MENSAGEM}
        </Toast>,
      );

      expect(rolagens.length).toBeGreaterThan(0);
      const { elemento, opcoes } = rolagens.at(-1);
      expect(elemento).toBe(aviso());
      expect(opcoes).toEqual(expect.objectContaining({ block: 'nearest' }));
    } finally {
      if (original) Element.prototype.scrollIntoView = original;
      else delete Element.prototype.scrollIntoView;
    }
  });

  it('RNF-10 / CA-15: com noLugar, o aviso é renderizado onde foi montado', () => {
    function Tela() {
      const [conteiner, setConteiner] = useState(null);
      return (
        <AvisosContext value={conteiner}>
          <header>Cabeçalho</header>
          <div data-testid="avisos" ref={setConteiner} />
          <main>
            <div data-testid="linha">
              <p>Coletivo Travessia</p>
              {conteiner && (
                <Toast noLugar aoFechar={() => {}}>
                  Organização aprovada.
                </Toast>
              )}
            </div>
            <div data-testid="topo">
              {conteiner && <Toast aoFechar={() => {}}>Você saiu da sua conta.</Toast>}
            </div>
          </main>
        </AvisosContext>
      );
    }
    render(<Tela />);

    // resultado de uma ação: no lugar, junto dela
    expect(screen.getByTestId('linha')).toContainElement(screen.getByText('Organização aprovada.'));
    expect(screen.getByTestId('avisos')).not.toContainElement(screen.getByText('Organização aprovada.'));
    // resultado de navegação: no contêiner de avisos do Layout, logo abaixo do cabeçalho
    expect(screen.getByTestId('avisos')).toContainElement(screen.getByText('Você saiu da sua conta.'));
    expect(screen.getByTestId('topo')).not.toContainElement(screen.getByText('Você saiu da sua conta.'));
  });
});

// correção do /gate da Fase 6 (RNF-10 / CA-15, subitem "Celular"; regra 12): abaixo de 768 px, o aviso do topo que cruzaria o título
// principal da tela faz o contêiner de avisos ocupar a altura dele; de 768 px para cima, só os controles contam. O jsdom não calcula
// posição nem media query: getBoundingClientRect e matchMedia são simulados.
describe('Toast, espaço aberto pelo aviso do topo', () => {
  afterEach(() => vi.restoreAllMocks());

  const retangulo = (top, bottom) => ({ top, bottom, left: 0, right: 360, width: 360, height: bottom - top, x: 0, y: top, toJSON: () => ({}) });

  function simularTela({ celular }) {
    vi.stubGlobal(
      'matchMedia',
      vi.fn((consulta) => ({
        matches: celular && consulta === '(max-width: 767px)',
        media: consulta,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    );
    // o contêiner fica logo abaixo do cabeçalho, sem altura; o aviso desce sobre o título; os controles ficam longe dele
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function medir() {
      if (this.dataset?.testid === 'avisos') return retangulo(56, 56);
      if (this.querySelector?.(':scope > [role="status"]')) return retangulo(56, 120);
      if (this.tagName === 'H1') return retangulo(80, 110);
      return retangulo(600, 640);
    });
  }

  function Tela() {
    const [conteiner, setConteiner] = useState(null);
    return (
      <AvisosContext value={conteiner}>
        <div data-testid="avisos" ref={setConteiner} />
        <main>
          <h1>Minha organização</h1>
          <button type="button">Editar dados</button>
          {conteiner && <Toast aoFechar={() => {}}>Você saiu da sua conta.</Toast>}
        </main>
      </AvisosContext>
    );
  }

  it('RNF-10 / CA-15: abaixo de 768 px, com o aviso cruzando o h1, o contêiner de avisos abre espaço (style.height)', () => {
    simularTela({ celular: true });

    render(<Tela />);

    expect(screen.getByTestId('avisos')).toContainElement(screen.getByText('Você saiu da sua conta.'));
    expect(screen.getByTestId('avisos').style.height).not.toBe('');
  });

  it('RNF-10 / CA-15: de 768 px para cima, com só o h1 cruzando o aviso, o contêiner não abre espaço', () => {
    simularTela({ celular: false });

    render(<Tela />);

    expect(screen.getByTestId('avisos')).toContainElement(screen.getByText('Você saiu da sua conta.'));
    expect(screen.getByTestId('avisos').style.height).toBe('');
  });
});

// Fase 7 (RNF-10 / CA-23; classes.md, Toast e IconeDoAviso): o sucesso passageiro mostra o IconeDoAviso de sucesso (o ✓, svg com
// aria-hidden e data-icone="sucesso"), no lugar do caractere do CSS
describe('Toast, ícone (Fase 7; RNF-10 / CA-23)', () => {
  it('RNF-10 / CA-23: o aviso mostra o ícone de sucesso, decorativo, e o texto anunciado é só a mensagem', () => {
    renderizar();

    const icones = aviso().querySelectorAll('svg[data-icone]');
    expect(icones).toHaveLength(1);
    expect(icones[0]).toHaveAttribute('data-icone', 'sucesso');
    expect(icones[0]).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByRole('status').textContent).toBe(MENSAGEM);
  });

  it('RNF-10 / CA-23: sem mensagem, não há ícone', () => {
    const { container } = render(<Toast aoFechar={vi.fn()} />);

    expect(container.querySelector('svg[data-icone]')).toBeNull();
  });

  it('RNF-10 / CA-23: o ícone não vem de caractere do CSS (content de ::before)', () => {
    const css = readFileSync('src/components/Toast/Toast.module.css', 'utf8');

    expect(css).not.toMatch(/content\s*:\s*['"][^'"]+['"]/);
  });
});
