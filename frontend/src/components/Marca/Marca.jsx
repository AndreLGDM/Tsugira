import styles from './Marca.module.css';

// RF-28 / CA-1: "TSUGIRA" escrito em maiúsculas aqui (não por text-transform); o leitor de tela ouve "Tsugira".
// Duas metades e o fio de ouro entre elas (Kintsugi): o fio é decorativo e não tem texto.
export default function Marca() {
  return (
    <span role="img" aria-label="Tsugira" className={styles.marca}>
      <span className={styles.esquerda}>TSU</span>
      <span className={styles.fio} aria-hidden="true" />
      <span className={styles.direita}>GIRA</span>
    </span>
  );
}
