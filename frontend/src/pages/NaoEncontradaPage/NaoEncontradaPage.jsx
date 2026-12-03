import { Link } from 'react-router';
import layout from '../../styles/pagina-formulario.module.css';
import styles from './NaoEncontradaPage.module.css';

// RNF-10 / CA-3: rota "*". Só diz o que aconteceu e leva de volta ao começo.
export default function NaoEncontradaPage() {
  return (
    <div className={layout.pagina}>
      <title>Página não encontrada · Tsugira</title>
      <h1>Página não encontrada.</h1>
      <p>O endereço que você abriu não existe ou mudou de lugar.</p>
      <Link to="/" className={styles.link}>
        Voltar para a página inicial
      </Link>
    </div>
  );
}
