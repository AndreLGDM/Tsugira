import styles from './Button.module.css';

// RNF-09 / CA-2: com `carregando` o botão fica desabilitado e anuncia aria-busy; um segundo clique não dispara nada.
export default function Button({ variant = 'primary', type = 'button', carregando = false, disabled, children, ...rest }) {
  return (
    <button
      type={type}
      className={`${styles.button} ${styles[variant]}`}
      disabled={disabled || carregando}
      aria-busy={carregando ? 'true' : undefined}
      {...rest}
    >
      {children}
    </button>
  );
}
