import { Link } from 'react-router';
import LinhaDeSiteDeTeste from '../LinhaDeSiteDeTeste/LinhaDeSiteDeTeste';
import { IR_AO_TITULO } from '../Navbar/Navbar';
import styles from './Footer.module.css';

// RNF-08 / CA-5: com `demonstracao`, a linha de site de teste.
export default function Footer({ demonstracao = false }) {
  return (
    <footer className={styles.rodape}>
      <div className={styles.conteudo}>
        <p>Tsugira: oportunidades gratuitas de documentação, orientação jurídica, qualificação e renda, publicadas por organizações verificadas.</p>
        {demonstracao && <LinhaDeSiteDeTeste />}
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
