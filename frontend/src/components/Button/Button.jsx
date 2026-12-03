import styles from './Button.module.css';

// RNF-09 / CA-2: com `carregando` o botão fica desabilitado e anuncia aria-busy; um segundo clique não dispara nada.
export default function Button({ variant = 'primary', type = 'button', carregando = false, disabled, children, ...rest }) {
  return (
    <button
      type={type}
      className={`${styles.button} ${styles[variant]}`}
      disabled={disabled || carregando}
      aria-busy={carregando ? 'true' : undefined}
      // o clique que sai de um campo faria a mensagem de erro dele empurrar este botão antes do mouseup e o clique se perderia:
      // sem mudar o foco no mousedown, o campo não "sai" e o envio valida tudo (o foco vai ao primeiro campo com erro)
      onMouseDown={type === 'submit' ? (evento) => evento.preventDefault() : undefined}
      {...rest}
    >
      {children}
    </button>
  );
}
