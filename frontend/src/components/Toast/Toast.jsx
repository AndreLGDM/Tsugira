import { Children, createContext, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { IconeDoAviso } from '../Input/Input';
import styles from './Toast.module.css';

// Contêiner de avisos do Layout, logo abaixo do cabeçalho (regra 12 de interface): o Toast de navegação entra nele por portal.
// Fora do Layout (testes das páginas isoladas) o valor é null e o Toast fica onde foi chamado.
export const AvisosContext = createContext(null);

const CONTROLES = 'button, a, input, select, textarea';
const CONTROLES_E_TITULO = `${CONTROLES}, h1`; // abaixo de 768 px o aviso também não pode cobrir o título da tela

// 2 s mais 1 s a cada 6 palavras, de 3 a 6 s (RNF-10 / CA-15); a barra usa o mesmo tempo.
const segundosDe = (texto) => Math.min(6, Math.max(3, 2 + texto.split(/\s+/).filter(Boolean).length / 6));

const seCruzam = (a, b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;

// Temporizador do JS (nunca o fim da animação). Pausa e continua de onde parou; o `key` do Toast o reinicia a cada mensagem nova.
function Contagem({ ms, pausado, aoFechar }) {
  const restante = useRef(ms);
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
  return null;
}

// RNF-10 / CA-15: sucesso passageiro. A região `role="status"` existe desde que a tela monta o Toast (vazia, sem `children`): só o texto
// entra e sai dela (ARIA22). Nunca recebe o foco ao aparecer; "Fechar aviso" leva o foco ao título da tela. `noLugar` renderiza o aviso
// onde foi montado (resultado de uma ação); sem ele, no contêiner de avisos do Layout (resultado de navegação).
export default function Toast({ aoFechar, noLugar = false, children }) {
  const texto = Children.toArray(children).join('');
  const [mouse, setMouse] = useState(false);
  const [foco, setFoco] = useState(false);
  const [toque, setToque] = useState(false); // RNF-10 / CA-15: no celular não há hover; o toque no aviso pausa até o toque fora dele ou a saída do foco
  const [textoAnterior, setTextoAnterior] = useState(texto);
  if (textoAnterior !== texto) {
    // o aviso pode sumir com o mouse ou o foco em cima, sem mouseleave nem blur: a próxima mensagem começa livre
    setTextoAnterior(texto);
    setMouse(false);
    setFoco(false);
    setToque(false);
  }

  const conteiner = useContext(AvisosContext);
  const destino = noLugar ? null : conteiner;
  const caixa = useRef(null);

  // Regra 12: o contêiner sobrepõe o conteúdo sem altura; se o aviso cruzar um controle (e, abaixo de 768 px, o título da tela, RNF-10 / CA-15),
  // passa a ocupar a altura dele enquanto está na tela.
  // shortcut: mede só ao aparecer, não ao girar ou redimensionar a tela, e olha os controles que já estão na página.
  useLayoutEffect(() => {
    if (!destino || !texto) return;
    const aviso = caixa.current.getBoundingClientRect();
    const cruza = [...document.querySelectorAll(window.matchMedia?.('(max-width: 767px)').matches ? CONTROLES_E_TITULO : CONTROLES)].some((c) => !caixa.current.contains(c) && seCruzam(c.getBoundingClientRect(), aviso));
    if (!cruza) return;
    const folga = Number.parseFloat(getComputedStyle(caixa.current).marginBottom) || 0;
    destino.style.height = `${aviso.bottom - destino.getBoundingClientRect().top + folga}px`;
    return () => {
      destino.style.height = '';
    };
  }, [destino, texto]);

  useEffect(() => {
    if (!toque) return;
    const fora = (evento) => {
      if (!caixa.current?.contains(evento.target)) setToque(false);
    };
    document.addEventListener('pointerdown', fora);
    return () => document.removeEventListener('pointerdown', fora);
  }, [toque]);

  // critério 1: o aviso de uma ação entra na área visível, mesmo no celular (o jsdom não tem scrollIntoView)
  useEffect(() => {
    if (noLugar && texto) caixa.current.scrollIntoView?.({ block: 'nearest' });
  }, [noLugar, texto]);

  const fechar = () => {
    aoFechar();
    const titulo = document.querySelector('h1');
    if (!titulo) return;
    if (!titulo.hasAttribute('tabindex')) titulo.setAttribute('tabindex', '-1');
    titulo.focus();
  };

  const aviso = (
    <div ref={caixa} className={texto ? styles.aviso : undefined} onMouseEnter={() => setMouse(true)} onMouseLeave={() => setMouse(false)} onPointerDown={({ pointerType }) => (pointerType === 'touch' || pointerType === 'pen') && setToque(true)}>
      <div role="status" aria-live="polite" className={texto ? styles.mensagem : undefined}>
        {texto && <IconeDoAviso tipo="sucesso" />}
        {children}
      </div>
      {texto && (
        <>
          <button type="button" aria-label="Fechar aviso" className={styles.fechar} onClick={fechar} onFocus={() => setFoco(true)} onBlur={() => {
              setFoco(false);
              setToque(false);
            }}>
            <span aria-hidden="true">×</span>
          </button>
          <div className={styles.barra} style={{ animationDuration: `${segundosDe(texto)}s`, ...(toque && { animationPlayState: 'paused' }) }} aria-hidden="true" />
          <Contagem key={texto} ms={segundosDe(texto) * 1000} pausado={mouse || foco || toque} aoFechar={aoFechar} />
        </>
      )}
    </div>
  );
  return destino ? createPortal(aviso, destino) : aviso;
}
