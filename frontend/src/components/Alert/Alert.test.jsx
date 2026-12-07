import { readFileSync } from 'node:fs';
import { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import Alert from './Alert';

// RNF-10 / CA-4: a mensagem é anunciada por leitor de tela e pode receber o foco (tabIndex="-1" e ref).
describe('Alert', () => {
  it('RNF-10 / CA-4: o erro é anunciado como alerta e pode receber o foco pela ref', () => {
    const ref = createRef();
    render(
      <Alert tipo="erro" ref={ref}>
        E-mail ou senha incorretos. Confira os dados e tente de novo.
      </Alert>,
    );

    const mensagem = screen.getByRole('alert');
    expect(mensagem).toHaveTextContent('E-mail ou senha incorretos. Confira os dados e tente de novo.');
    expect(mensagem).toHaveAttribute('tabindex', '-1');

    ref.current.focus();

    expect(mensagem).toHaveFocus();
  });

  it('RNF-10 / CA-4: o sucesso é anunciado como status e pode receber o foco pela ref', () => {
    const ref = createRef();
    render(
      <Alert tipo="sucesso" ref={ref}>
        Você saiu da sua conta.
      </Alert>,
    );

    const mensagem = screen.getByRole('status');
    expect(mensagem).toHaveTextContent('Você saiu da sua conta.');
    expect(mensagem).toHaveAttribute('tabindex', '-1');

    ref.current.focus();

    expect(mensagem).toHaveFocus();
  });
});

// Fase 7 (RNF-10 / CA-23; classes.md, Alert e IconeDoAviso): o ícone deixa de vir do CSS (::before) e passa a ser o IconeDoAviso do mesmo
// tipo, antes do texto; o tipo novo `alerta` tem role="alert", como o erro. O desenho é reconhecido pelo data-icone do svg.
describe('Alert, ícone por tipo (Fase 7; RNF-10 / CA-23)', () => {
  const TIPOS = ['erro', 'alerta', 'informativo', 'sucesso'];
  const iconeDe = (tipo) => {
    const { container, unmount } = render(<Alert tipo={tipo}>Mensagem de teste.</Alert>);
    const icones = container.querySelectorAll('svg');
    const resultado = { quantos: icones.length, svg: icones[0]?.cloneNode(true), texto: container.firstChild.textContent };
    unmount();
    return resultado;
  };

  it('RNF-10 / CA-23: cada tipo mostra um svg com aria-hidden, diferente dos outros três, sem nome acessível', () => {
    const icones = TIPOS.map(iconeDe);

    icones.forEach(({ quantos, svg, texto }, i) => {
      expect(quantos, `${TIPOS[i]}: um svg só`).toBe(1);
      expect(svg).toHaveAttribute('aria-hidden', 'true');
      expect(svg).toHaveAttribute('data-icone', TIPOS[i]);
      expect(svg).not.toHaveAttribute('aria-label');
      expect(svg.querySelector('title')).toBeNull();
      // nenhum caractere como ícone: o texto do aviso é só a mensagem
      expect(texto).toBe('Mensagem de teste.');
    });
    // o desenho muda com o tipo (o formato, não só a cor)
    const desenhos = icones.map(({ svg }) => [...svg.children].map((filho) => new XMLSerializer().serializeToString(filho)).join(''));
    expect(new Set(desenhos).size).toBe(4);
  });

  it('RNF-10 / CA-23: o ícone vem antes do texto', () => {
    const { container } = render(<Alert tipo="erro">Mensagem de teste.</Alert>);

    const svg = container.querySelector('svg');
    expect(svg).not.toBeNull();
    expect(Boolean(svg.compareDocumentPosition(screen.getByText('Mensagem de teste.')) & Node.DOCUMENT_POSITION_FOLLOWING)).toBe(true);
  });

  it('RNF-10 / CA-23: o tipo alerta tem role alert', () => {
    render(<Alert tipo="alerta">Não sabemos se a conta foi criada. Tente entrar com este e-mail antes de enviar de novo.</Alert>);

    const mensagem = screen.getByRole('alert');
    expect(mensagem).toHaveTextContent('Não sabemos se a conta foi criada.');
    expect(mensagem).toHaveAttribute('tabindex', '-1');
    expect(mensagem.querySelector('svg')).toHaveAttribute('data-icone', 'alerta');
  });

  it('RNF-10 / CA-23: nenhum ícone vem de caractere do CSS (content de ::before com "!", "✓" ou "i")', () => {
    // o jsdom não aplica CSS: lê o texto, como Toast.test.jsx (caminho a partir de frontend/)
    const css = readFileSync('src/components/Alert/Alert.module.css', 'utf8');

    expect(css).not.toMatch(/content\s*:\s*['"][^'"]+['"]/);
  });

  // 1ª rodada do /gate da Fase 7 (gov.br, WCAG 1.4.3): o alerta tem cores próprias, superfície amarela e texto escuro, para não ser lido
  // como erro; o triângulo continua sendo o sinal além da cor. O jsdom não aplica CSS: lê o texto, como Toast.test.jsx.
  it('RNF-10 / CA-23: a classe alerta usa --cor-alerta-fundo (amarelo claro) e --cor-alerta (escuro, 4,5:1 ou mais), diferentes das do erro', () => {
    const semComentarios = (texto) => texto.replace(/\/\*[\s\S]*?\*\//g, '');
    const css = semComentarios(readFileSync('src/components/Alert/Alert.module.css', 'utf8'));
    const variaveis = semComentarios(readFileSync('src/styles/variaveis.css', 'utf8'));
    const corpoDe = (classe) => css.match(new RegExp(`\\.${classe}\\s*\\{([^}]*)\\}`))?.[1] ?? '';
    const valor = (nome) => variaveis.match(new RegExp(`${nome}\\s*:\\s*(#[0-9a-fA-F]{6})\\s*;`))?.[1];
    const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
    const luminancia = (hex) => {
      const [r, g, b] = rgb(hex).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const contraste = (a, b) => {
      const [claro, escuro] = [luminancia(a), luminancia(b)].sort((x, y) => y - x);
      return (claro + 0.05) / (escuro + 0.05);
    };
    const matiz = (hex) => {
      const [r, g, b] = rgb(hex);
      const max = Math.max(r, g, b);
      const delta = max - Math.min(r, g, b);
      if (delta === 0) return 0;
      const h = max === r ? ((g - b) / delta) % 6 : max === g ? (b - r) / delta + 2 : (r - g) / delta + 4;
      return (h * 60 + 360) % 360;
    };

    const alerta = corpoDe('alerta');
    expect(alerta).toMatch(/background(-color)?\s*:\s*var\(--cor-alerta-fundo\)/);
    expect(alerta).toMatch(/(^|[;\s])color\s*:\s*var\(--cor-alerta\)/);
    const fundo = valor('--cor-alerta-fundo');
    const texto = valor('--cor-alerta');
    expect(fundo, 'variaveis.css não define --cor-alerta-fundo em #rrggbb').toBeDefined();
    expect(texto, 'variaveis.css não define --cor-alerta em #rrggbb').toBeDefined();
    // amarelo: matiz entre 40° e 65°, e claro (superfície)
    expect(matiz(fundo)).toBeGreaterThanOrEqual(40);
    expect(matiz(fundo)).toBeLessThanOrEqual(65);
    expect(luminancia(fundo)).toBeGreaterThan(0.75);
    // texto escuro, legível sobre a superfície amarela
    expect(luminancia(texto)).toBeLessThan(0.1);
    expect(contraste(texto, fundo)).toBeGreaterThanOrEqual(4.5);
    // não é o par do erro
    expect(fundo.toLowerCase()).not.toBe(valor('--cor-erro-fundo').toLowerCase());
    expect(texto.toLowerCase()).not.toBe(valor('--cor-erro').toLowerCase());
  });
});
