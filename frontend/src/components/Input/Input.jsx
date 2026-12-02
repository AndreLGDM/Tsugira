import styles from './Input.module.css';

export default function Input({ type = 'text', ...rest }) {
  return <input type={type} className={type === 'checkbox' ? styles.caixa : styles.campo} {...rest} />;
}
