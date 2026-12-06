import { createContext } from 'react';
import styles from './LinhaDeSiteDeTeste.module.css';

// RNF-08 / CA-5, RS-56: com `demonstracao` verdadeiro (indicadores, consultados uma vez pelo Layout), a linha de site de teste fica no rodapé e,
// nos cadastros, logo depois do aviso de privacidade. Texto comum: sem botão, sem foco e sem região viva. Fora do Layout o valor é falso.
export const DemonstracaoContext = createContext(false);

export default function LinhaDeSiteDeTeste() {
  return <p className={styles.linha}>Site de teste: as oportunidades são exemplos e as contas podem ser apagadas. Não use seus dados verdadeiros.</p>;
}
