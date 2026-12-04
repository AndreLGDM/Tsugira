import styles from './TituloDaLista.module.css';

// RNF-10 / CA-12: título do topo da lista, alvo do foco da `Pagination` (prop `titulo`, a `ref` daqui) e das páginas que levam o foco
// "ao título da lista" depois de uma ação. Com mais de uma página, o texto anunciado traz "Página N de M".
export default function TituloDaLista({ ref, rotulo, pagina, totalPaginas }) {
  return (
    <h2 ref={ref} tabIndex="-1" className={styles.titulo}>
      {totalPaginas > 1 ? `${rotulo}: Página ${pagina} de ${totalPaginas}` : rotulo}
    </h2>
  );
}
