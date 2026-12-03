import { useEffect, useId, useRef } from 'react';
import styles from './Modal.module.css';

const FOCAVEIS = 'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])';

// RNF-02, RNF-10 / CA-7: janela que prende o foco, fecha com Esc e devolve o foco a quem a abriu.
// A página só a monta enquanto ela deve aparecer; `aoFechar` é o que acontece com Esc (o mesmo de "cancelar").
// shortcut: <div role="dialog"> com foco tratado à mão, porque o jsdom dos testes não tem <dialog>.showModal(); trocar pelo nativo se isso mudar.
// `refDoTitulo` (opcional) deixa quem a usa pôr o foco no título depois de "Tentar de novo" (RNF-10 / CA-4); `ref` chega como prop (React 19).
export default function Modal({ titulo, aoFechar, refDoTitulo, children }) {
  const janela = useRef(null);
  const idDoTitulo = useId();

  useEffect(() => {
    const quemAbriu = document.activeElement;
    janela.current.focus();
    return () => {
      if (quemAbriu?.isConnected) quemAbriu.focus();
    };
  }, []);

  function aoTeclar(evento) {
    if (evento.key === 'Escape') {
      evento.stopPropagation();
      aoFechar();
    }
    if (evento.key !== 'Tab') return;
    const itens = [...janela.current.querySelectorAll(FOCAVEIS)];
    const primeiro = itens[0];
    const ultimo = itens[itens.length - 1];
    const noLimite = evento.shiftKey ? [janela.current, primeiro] : [ultimo];
    if (!itens.length || noLimite.includes(document.activeElement)) {
      evento.preventDefault();
      (evento.shiftKey ? ultimo : primeiro)?.focus();
    }
  }

  return (
    <div className={styles.fundo}>
      <div ref={janela} role="dialog" aria-modal="true" aria-labelledby={idDoTitulo} tabIndex="-1" className={styles.janela} onKeyDown={aoTeclar}>
        <h2 id={idDoTitulo} ref={refDoTitulo} tabIndex="-1" className={styles.titulo}>
          {titulo}
        </h2>
        {children}
      </div>
    </div>
  );
}
