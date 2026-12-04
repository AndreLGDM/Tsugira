import { Link } from 'react-router';
import styles from '../Button/Button.module.css';

// Navegação com a cara de botão (o visual vem do Button): "Inscrever-se", "Editar", "Nova oportunidade". Sempre um link: leva a outra tela.
export default function LinkComoBotao({ variant = 'primary', ...rest }) {
  return <Link className={`${styles.button} ${styles[variant]}`} {...rest} />;
}
