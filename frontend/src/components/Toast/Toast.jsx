import { useEffect, useRef, useState } from 'react';
import styles from './Toast.module.css';

const DURACAO = 5000;

// RNF-10 / CA-15: sucesso passageiro. Fecha sozinho em 5 s (temporizador do JS, nunca o fim da animação), pausa com o mouse
// em cima ou o foco no botão e continua de onde parou. Nunca chama focus(). `aoFechar` recebe o evento do clique em "Fechar aviso"
// e nada no fechamento automático: a página só leva o foco ao título quando a pessoa fechou.
export default function Toast({ aoFechar, children }) {
  const [mouse, setMouse] = useState(false);
  const [foco, setFoco] = useState(false);
  const pausado = mouse || foco;
  const restante = useRef(DURACAO);
  const ultimo = useRef(aoFechar);
  useEffect(() => {
    ultimo.current = aoFechar;
  });

  useEffect(() => {
    if (pausado) return;
    const inicio = Date.now();
    const temporizador = setTimeout(() => ultimo.current(), restante.current);
    return () => {
      clearTimeout(temporizador);
      restante.current -= Date.now() - inicio;
    };
  }, [pausado]);

  return (
    <div className={styles.aviso} onMouseEnter={() => setMouse(true)} onMouseLeave={() => setMouse(false)}>
      <div role="status" aria-live="polite" className={styles.mensagem}>
        {children}
      </div>
      <button type="button" aria-label="Fechar aviso" className={styles.fechar} onClick={aoFechar} onFocus={() => setFoco(true)} onBlur={() => setFoco(false)}>
        <span aria-hidden="true">×</span>
      </button>
      <div className={styles.barra} aria-hidden="true" />
    </div>
  );
}
