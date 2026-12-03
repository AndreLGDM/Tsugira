import styles from './Alert.module.css';

// O ícone vem do CSS (::before) e o tipo vira texto para leitor de tela: informação nunca só por cor.
const PAPEL = { erro: 'alert', sucesso: 'status', informativo: 'status' };

// RNF-10 / CA-4: tabIndex="-1" e `ref` deixam a página pôr o foco na mensagem (React 19: `ref` chega como prop).
export default function Alert({ tipo = 'erro', ref, children, ...rest }) {
  return (
    <div ref={ref} tabIndex="-1" role={PAPEL[tipo]} {...rest} className={`${styles.alerta} ${styles[tipo]}`}>
      <span>{children}</span>
    </div>
  );
}
