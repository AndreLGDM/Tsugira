import { useEffect, useRef } from 'react';
import Button from '../Button/Button';
import styles from './Pagination.module.css';

// RNF-10 / CA-12: sem estado próprio; `pagina` conta a partir de 1 e a página que usa muda no `aoMudar`.
// Com uma página só (ou nenhuma), não aparece. Quando a troca vem de um clique, o foco vai para o título da lista
// (`titulo`, ref de um elemento com tabIndex="-1" e "Página N de M" no texto) e a tela rola até ele;
// a troca feita pela página (por exemplo, para a última que existe) não rouba o foco.
// `desativada`: a página tem uma alteração em andamento e não aceita trocar de página.
export default function Pagination({ pagina, totalPaginas, aoMudar, titulo, desativada = false }) {
  const clicou = useRef(false);

  useEffect(() => {
    if (clicou.current) titulo?.current?.focus();
    clicou.current = false;
  }, [pagina]);

  function ir(nova) {
    clicou.current = true;
    aoMudar(nova);
  }

  if (totalPaginas <= 1) return null;

  return (
    <nav aria-label="Paginação" className={styles.paginacao}>
      <Button variant="secondary" disabled={desativada || pagina <= 1} onClick={() => ir(pagina - 1)}>
        Anterior
      </Button>
      <span className={styles.texto}>
        Página {pagina} de {totalPaginas}
      </span>
      <Button variant="secondary" disabled={desativada || pagina >= totalPaginas} onClick={() => ir(pagina + 1)}>
        Próxima
      </Button>
    </nav>
  );
}
