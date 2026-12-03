import { useEffect, useRef } from 'react';
import Button from '../Button/Button';
import styles from './Pagination.module.css';

// RNF-10 / CA-12: sem estado próprio; `pagina` conta a partir de 1 e a página que usa muda no `aoMudar`.
// Com uma página só (ou nenhuma), não aparece. Ao mudar de página, o foco vai para "Página N de M", sem rolar a tela.
export default function Pagination({ pagina, totalPaginas, aoMudar }) {
  const texto = useRef(null);
  const anterior = useRef(pagina);

  useEffect(() => {
    if (anterior.current !== pagina) texto.current?.focus({ preventScroll: true });
    anterior.current = pagina;
  }, [pagina]);

  if (totalPaginas <= 1) return null;

  return (
    <nav aria-label="Paginação" className={styles.paginacao}>
      <Button variant="secondary" disabled={pagina <= 1} onClick={() => aoMudar(pagina - 1)}>
        Anterior
      </Button>
      <span ref={texto} tabIndex="-1" className={styles.texto}>
        Página {pagina} de {totalPaginas}
      </span>
      <Button variant="secondary" disabled={pagina >= totalPaginas} onClick={() => aoMudar(pagina + 1)}>
        Próxima
      </Button>
    </nav>
  );
}
