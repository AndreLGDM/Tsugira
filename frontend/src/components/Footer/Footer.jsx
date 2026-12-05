import { Link } from 'react-router';
import { IR_AO_TITULO } from '../Navbar/Navbar';
import styles from './Footer.module.css';

export default function Footer() {
  return (
    <footer className={styles.rodape}>
      <div className={styles.conteudo}>
        <p>Tsugira: oportunidades gratuitas de documentação, orientação jurídica, qualificação e renda, publicadas por organizações verificadas.</p>
        <div className={styles.links}>
          <Link to="/sobre-o-nome" state={IR_AO_TITULO} className={styles.link}>
            Sobre o nome
          </Link>
          <Link to="/como-funciona" state={IR_AO_TITULO} className={styles.link}>
            Como funciona
          </Link>
          <Link to="/indicadores" state={IR_AO_TITULO} className={styles.link}>
            Indicadores
          </Link>
          <Link to="/ajuda" state={IR_AO_TITULO} className={styles.link}>
            Ajuda
          </Link>
        </div>
      </div>
    </footer>
  );
}
