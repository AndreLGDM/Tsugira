import styles from './Alert.module.css';

// O ícone vem do CSS (::before) e o tipo vira texto para leitor de tela: informação nunca só por cor.
const PAPEL = { erro: 'alert', sucesso: 'status', aviso: 'status', info: 'status' };

export default function Alert({ tipo = 'info', children }) {
  return (
    <div role={PAPEL[tipo]} className={`${styles.alerta} ${styles[tipo]}`}>
      {children}
    </div>
  );
}
