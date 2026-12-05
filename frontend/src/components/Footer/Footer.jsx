import { Link } from 'react-router';
import styles from './Footer.module.css';

export default function Footer() {
  return (
    <footer className={styles.rodape}>
      <div className={styles.conteudo}>
        <p>Tsugira: oportunidades gratuitas de documentação, orientação jurídica, qualificação e renda, publicadas por organizações verificadas.</p>
        <div className={styles.links}>
          <Link to="/sobre-o-nome" className={styles.link}>
            Sobre o nome
          </Link>
          <Link to="/como-funciona" className={styles.link}>
            Como funciona
          </Link>
          <Link to="/indicadores" className={styles.link}>
            Indicadores
          </Link>
          <Link to="/ajuda" className={styles.link}>
            Ajuda
          </Link>
        </div>
      </div>
    </footer>
  );
}
