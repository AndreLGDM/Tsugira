import { IconeDoAviso } from '../Input/Input';
import styles from './Alert.module.css';

// RNF-10 / CA-23: o ícone é o IconeDoAviso do tipo (decorativo): informação nunca só por cor. `alerta` pede atenção sem barrar, como o erro.
const PAPEL = { erro: 'alert', alerta: 'alert', sucesso: 'status', informativo: 'status' };

// RNF-10 / CA-4: tabIndex="-1" e `ref` deixam a página pôr o foco na mensagem (React 19: `ref` chega como prop).
export default function Alert({ tipo = 'erro', ref, children, ...rest }) {
  return (
    <div ref={ref} tabIndex="-1" role={PAPEL[tipo]} {...rest} className={`${styles.caixa} ${styles[tipo]}`}>
      <IconeDoAviso tipo={tipo} />
      <span>{children}</span>
    </div>
  );
}
