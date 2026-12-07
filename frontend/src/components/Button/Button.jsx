import styles from './Button.module.css';

// RNF-09 / CA-2: com `carregando` o botão anuncia aria-busy e aria-disabled, sem `disabled` (o foco não se perde); clique e Enter são
// recusados, inclusive o envio do formulário, e o visual de desativado vem do [aria-disabled].
export default function Button({ variant = 'primary', type = 'button', carregando = false, onClick, children, ...rest }) {
  const recusar = (evento) => (carregando ? evento.preventDefault() : onClick?.(evento));
  return (
    <button
      type={type}
      className={`${styles.button} ${styles[variant]}`}
      aria-disabled={carregando ? 'true' : undefined}
      aria-busy={carregando ? 'true' : undefined}
      // o clique que sai de um campo faria a mensagem de erro dele empurrar este botão antes do mouseup e o clique se perderia:
      // sem mudar o foco no mousedown, o campo não "sai" e o envio valida tudo (o foco vai ao primeiro campo com erro)
      onMouseDown={type === 'submit' ? (evento) => evento.preventDefault() : undefined}
      {...rest}
      onClick={recusar}
    >
      {children}
    </button>
  );
}
