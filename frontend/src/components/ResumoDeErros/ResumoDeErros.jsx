import { useId } from 'react';
import Alert from '../Alert/Alert';
import styles from './ResumoDeErros.module.css';

// RNF-10 / CA-21: o resumo dos campos que ainda têm erro, no início do formulário. Só `id` e `rotulo`: nunca a mensagem nem o valor digitado (RS-17, RS-46).
// Sem role="alert" nem aria-live: o leitor de tela o lê ao receber o foco (a página chama `ref.current.focus()`).
export default function ResumoDeErros({ campos, ref }) {
  const idDoTitulo = useId();
  if (campos.length === 0) return null;

  // o clique é cancelado: o endereço e o histórico não mudam, e "Sair sem salvar?" não abre
  const ir = (id) => (evento) => {
    evento.preventDefault();
    document.getElementById(id)?.focus();
  };

  return (
    <Alert tipo="erro" ref={ref} role="group" aria-labelledby={idDoTitulo}>
      <span id={idDoTitulo} className={styles.titulo}>
        {campos.length === 1 ? 'Corrija 1 campo para continuar.' : `Corrija ${campos.length} campos para continuar.`}
      </span>
      <ul className={styles.lista}>
        {campos.map(({ id, rotulo }) => (
          <li key={id}>
            <a href={`#${id}`} onClick={ir(id)} className={styles.link}>
              {rotulo}
            </a>
          </li>
        ))}
      </ul>
    </Alert>
  );
}
