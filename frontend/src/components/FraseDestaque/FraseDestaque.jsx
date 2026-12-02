import styles from './FraseDestaque.module.css';

// RF-28 / CA-2 e CA-3: a frase em evidência; a cor do texto vem de quem a envolve.
export default function FraseDestaque() {
  return <p className={styles.frase}>Não podemos construir uma sociedade justa ignorando as rupturas que existem nela.</p>;
}
