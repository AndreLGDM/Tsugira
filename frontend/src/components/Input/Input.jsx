import { useState } from 'react';
import styles from './Input.module.css';

// RNF-10 / CA-23: o ícone de toda mensagem (desenhos do Design System do gov.br, de traço), de 20 px como os da lista de regras, decorativos:
// o sentido vem no texto. `tipo` usa os nomes do Alert; o `data-icone` é como os testes reconhecem o desenho.
const DESENHOS = {
  erro: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M9 9l6 6M15 9l-6 6" />
    </>
  ),
  alerta: (
    <>
      <path d="M12 3.5l9.5 16.5h-19z" />
      <path d="M12 10v4.5M12 17.5v.01" />
    </>
  ),
  informativo: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v6M12 7.5v.01" />
    </>
  ),
  sucesso: <path d="M5 12.5l4.5 4.5L19 7.5" />,
};

export function IconeDoAviso({ tipo = 'erro' }) {
  return (
    <svg className={styles.iconeAviso} data-icone={tipo} viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {DESENHOS[tipo]}
    </svg>
  );
}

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

export default function Input({ type = 'text', confirmacao = false, ...rest }) {
  const [senhaVisivel, setSenhaVisivel] = useState(false);
  const [colou, setColou] = useState(false);

  if (type === 'checkbox') return <input type="checkbox" className={styles.caixa} {...rest} />;
  // textarea e select são do mesmo campo de formulário: a aparência e o rótulo vêm do FormField
  if (type === 'textarea') return <textarea className={styles.campo} {...rest} />;
  if (type === 'select') return <select className={styles.campo} {...rest} />;
  if (type !== 'password') return <input type={type} className={styles.campo} {...rest} />;

  // RS-46, RNF-09 / CA-5: copiar e recortar são cancelados, com a senha oculta ou à mostra; colar também, só na confirmação.
  // Os tratadores vêm depois de {...rest}: um onCopy, onCut ou onPaste de fora não desliga o bloqueio.
  const bloquear = (evento) => evento.preventDefault();
  const bloquearColar = (evento) => {
    evento.preventDefault();
    setColou(true);
  };
  const idAviso = rest.id && `${rest.id}-colar`;
  const descricao = [rest['aria-describedby'], colou && idAviso].filter(Boolean).join(' ') || undefined;
  const aoAlterar = (evento) => {
    setColou(false);
    rest.onChange?.(evento);
  };

  // RNF-09 / CA-1: o botão só troca o tipo do campo; não envia o formulário nem mexe no valor.
  return (
    <>
      <div className={styles.senha}>
        <input
          type={senhaVisivel ? 'text' : 'password'}
          className={`${styles.campo} ${styles.campoSenha}`}
          {...rest}
          aria-describedby={descricao}
          onChange={aoAlterar}
          onCopy={bloquear}
          onCut={bloquear}
          onPaste={confirmacao ? bloquearColar : rest.onPaste}
        />
        <button type="button" className={styles.olho} aria-label={senhaVisivel ? 'Ocultar senha' : 'Mostrar senha'} onClick={() => setSenhaVisivel(!senhaVisivel)}>
          <Olho riscado={senhaVisivel} />
        </button>
      </div>
      {/* RF-01 / CA-12: a região existe sempre (vazia sem aviso) para o leitor de tela anunciar a mudança */}
      {confirmacao && (
        <p id={idAviso} className={styles.aviso} aria-live="polite">
          {colou && (
            <>
              <IconeDoAviso />
              Digite a senha de novo para confirmar.
            </>
          )}
        </p>
      )}
    </>
  );
}
