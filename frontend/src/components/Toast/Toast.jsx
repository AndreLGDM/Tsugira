import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import styles from './Toast.module.css';

const DURACAO = 5000;

// Contêiner de avisos do Layout, logo abaixo do cabeçalho (regra 12 de interface): o Toast entra nele por portal.
// Fora do Layout (testes das páginas isoladas) o valor é null e o Toast fica onde foi chamado.
export const AvisosContext = createContext(null);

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

  const avisos = useContext(AvisosContext);
  const aviso = (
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
  return avisos ? createPortal(aviso, avisos) : aviso;
}
