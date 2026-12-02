import { Link } from 'react-router';
import styles from './Footer.module.css';

export default function Footer() {
  return (
    <footer className={styles.rodape}>
      <div className={styles.conteudo}>
        <p>Tsugira: oportunidades gratuitas de documentação, orientação jurídica, qualificação e renda, publicadas por organizações verificadas.</p>
        <Link to="/sobre-o-nome" className={styles.link}>
          Sobre o nome
        </Link>
      </div>
    </footer>
  );
}
