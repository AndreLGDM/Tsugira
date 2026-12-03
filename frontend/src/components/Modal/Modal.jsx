import { useEffect, useId, useRef } from 'react';
import styles from './Modal.module.css';

const FOCAVEIS = 'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])';

// RNF-02, RNF-10 / CA-7: janela que prende o foco, fecha com Esc e devolve o foco a quem a abriu.
// A página só a monta enquanto ela deve aparecer; `aoFechar` é o que acontece com Esc (o mesmo de "cancelar").
// shortcut: <div role="dialog"> com foco tratado à mão, porque o jsdom dos testes não tem <dialog>.showModal(); trocar pelo nativo se isso mudar.
export default function Modal({ titulo, aoFechar, children }) {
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
        <h2 id={idDoTitulo} className={styles.titulo}>
          {titulo}
        </h2>
        {children}
      </div>
    </div>
  );
}
