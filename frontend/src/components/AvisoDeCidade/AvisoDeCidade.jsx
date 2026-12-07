import { AVISO_DE_CIDADE } from '../../textosDeLista';
import { IconeDoAviso } from '../Input/Input';
import styles from './AvisoDeCidade.module.css';

// RF-08 / CA-40, RF-12 / CA-7: o aviso do dado antigo, junto da cidade, em texto com ícone (informação nunca só por cor). Sem ação sobre a cidade.
export default function AvisoDeCidade({ children = AVISO_DE_CIDADE }) {
  return (
    <p className={styles.aviso}>
      <IconeDoAviso tipo="alerta" />
      {children}
    </p>
  );
}
