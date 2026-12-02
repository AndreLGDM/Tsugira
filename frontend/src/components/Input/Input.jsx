import { useState } from 'react';
import styles from './Input.module.css';

// Ícone de olho decorativo: o nome do botão vem do aria-label.
function Olho({ riscado }) {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
      <circle cx="12" cy="12" r="3" />
      {riscado && <path d="M4 4l16 16" />}
    </svg>
  );
}

export default function Input({ type = 'text', ...rest }) {
  const [senhaVisivel, setSenhaVisivel] = useState(false);

  if (type === 'checkbox') return <input type="checkbox" className={styles.caixa} {...rest} />;
  if (type !== 'password') return <input type={type} className={styles.campo} {...rest} />;

  // RS-46, RNF-09 / CA-5: copiar e recortar são cancelados, com a senha oculta ou à mostra; colar continua permitido.
  const bloquear = (evento) => evento.preventDefault();

  // RNF-09 / CA-1: o botão só troca o tipo do campo; não envia o formulário nem mexe no valor.
  return (
    <div className={styles.senha}>
      <input type={senhaVisivel ? 'text' : 'password'} className={`${styles.campo} ${styles.campoSenha}`} {...rest} onCopy={bloquear} onCut={bloquear} />
      <button type="button" className={styles.olho} aria-label={senhaVisivel ? 'Ocultar senha' : 'Mostrar senha'} onClick={() => setSenhaVisivel(!senhaVisivel)}>
        <Olho riscado={senhaVisivel} />
      </button>
    </div>
  );
}
