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
});
