import { useLayoutEffect, useRef } from 'react';
import FraseDestaque from '../../components/FraseDestaque/FraseDestaque';
import Marca from '../../components/Marca/Marca';
import styles from './SobreONomePage.module.css';

// Texto exato do RF-28. `fio` é a linha da rachadura (x, y em 0 a 100) que separa o caco pequeno do painel; o texto fica na peça grande.
const SECOES = [
  {
    titulo: 'Tsugi',
    texto:
      'Vem do Kintsugi, a arte japonesa de reparar cerâmicas quebradas com ouro. Em vez de esconder as rachaduras, o Kintsugi as destaca: a peça reparada carrega a própria história e se torna ainda mais valiosa.',
    fio: [[12, 0], [6, 24], [13, 50], [7, 76], [11, 100]],
    lado: 'esquerda',
    canto: 'canto-esq',
  },
  {
    titulo: 'Ra',
    texto: 'Vem de Libra, a balança, símbolo de equilíbrio e justiça.',
    fio: [[89, 0], [94, 32], [87, 62], [92, 100]],
    lado: 'direita',
    canto: 'canto-dir',
  },
  {
    titulo: 'Reconstruir sem esconder',
    texto:
      'Toda sociedade tem rupturas: oportunidades que não chegam a todos, direitos que ficam pelo caminho, portas que se fecham para alguns. O Tsugira nasce da ideia de que nada se reconstrói fingindo que elas não existem. É olhando para cada fratura que se descobre onde colocar o ouro.',
    fio: [[11, 0], [5, 22], [12, 48], [6, 74], [10, 100]],
    lado: 'esquerda',
    canto: 'canto-esq',
  },
];

const junta = (pontos) => pontos.map((p) => p.join(',')).join(' ');

// UC-35: página estática, sem chamada à API.
export default function SobreONomePage() {
  const raiz = useRef(null);

  // "Ao rolar": cada painel recebe data-visivel quando entra na tela e só então as peças se encaixam.
  // Sem IntersectionObserver (navegador antigo, testes) nada é escondido: o conteúdo já aparece completo.
  useLayoutEffect(() => {
    if (!('IntersectionObserver' in window)) return undefined;
    const no = raiz.current;
    const observador = new IntersectionObserver(
      (entradas) =>
        entradas.forEach((entrada) => {
          if (!entrada.isIntersecting) return;
          entrada.target.dataset.visivel = 'true';
          observador.unobserve(entrada.target);
        }),
      { threshold: 0.3 },
    );
    no.querySelectorAll('[data-revelar]').forEach((alvo) => observador.observe(alvo));
    no.dataset.pronto = 'true';
    return () => observador.disconnect();
  }, []);

  return (
    <div className={styles.pagina} ref={raiz}>
      <div className={styles.linha} aria-hidden="true" />
      <div className={styles.abertura}>
        <h1>Sobre o nome</h1>
        <FraseDestaque />
      </div>
      {SECOES.map(({ titulo, texto, fio, lado, canto }) => (
        <section key={titulo} className={`${styles.secao} ${styles[lado]} ${styles[canto]}`} data-revelar>
          <svg className={styles.fundo} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">
            <polygon className={styles.pecaEsq} points={`0,0 ${junta(fio)} 0,100`} />
            <polygon className={styles.pecaDir} points={`100,0 ${junta(fio)} 100,100`} />
            <polyline className={styles.fio} points={junta(fio)} pathLength="1" />
          </svg>
          <div className={styles.texto}>
            <h2>{titulo}</h2>
            <p>{texto}</p>
          </div>
        </section>
      ))}
      <div className={styles.fechamento} data-revelar>
        <div className={styles.marca}>
          <Marca />
        </div>
        <p className={styles.slogan}>A reconstrução de uma sociedade mais justa.</p>
      </div>
    </div>
  );
}
