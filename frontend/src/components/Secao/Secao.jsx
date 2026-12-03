import styles from './Secao.module.css';

// RNF-10 (Nielsen 2): agrupa campos de um formulário sob um título (fieldset com legend: papel "group" para leitor de tela).
export default function Secao({ titulo, children }) {
  return (
    <fieldset className={styles.secao}>
      <legend className={styles.titulo}>{titulo}</legend>
      {children}
    </fieldset>
  );
}
