import { Link } from 'react-router';
import botao from '../Button/Button.module.css';
import styles from './LinkComoBotao.module.css';

// Navegação com a cara de botão (o visual vem do Button): "Inscrever-se", "Editar", "Nova oportunidade". Sempre um link: leva a outra tela.
export default function LinkComoBotao({ variant = 'primary', ...rest }) {
  return <Link className={`${botao.button} ${botao[variant]} ${styles.link}`} {...rest} />;
}
