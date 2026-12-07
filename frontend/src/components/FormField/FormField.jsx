import Input, { IconeDoAviso } from '../Input/Input';
import styles from './FormField.module.css';

// Rótulo, campo, dica e erro ligados por id: o erro chega ao leitor de tela por aria-describedby.
// RNF-09 / CA-3: com `obrigatorio`, o rótulo mostra "(obrigatório)" (fora do nome acessível; quem anuncia é o aria-required).
// RF-01 / CA-16: `aviso` é orientação que não impede o envio. Fica numa região aria-live="polite" que existe sempre (o leitor
// de tela só anuncia o que muda numa região já presente) e cede o lugar ao erro, para a mensagem não se repetir.
// Aparece com ícone e cor de alerta; com `sucesso`, de sucesso (RF-01 / CA-12).
// RF-01 / CA-19, RS-47: `balao` é o aviso de senha vazada, abaixo de tudo, com seta para o campo; mesma região sempre presente.
// RF-03 / CA-11: `limite` ([mínimo, máximo]) mostra o contador "N de MAX caracteres (mínimo MIN)" abaixo da dica, contando o valor aparado; ele
// compõe a descrição do campo, mas não é região viva (anunciaria cada letra) e não impede passar do máximo.
// RF-19 / CA-13: com mínimo 0 (campo opcional), o contador é só "N de MAX caracteres".
// RNF-10 / CA-4: `aria-describedby` recebido (um aviso da tela, fora do campo) entra no fim da descrição, junto dos ids do próprio campo.
// RF-09 / CA-11, CA-15: `contagem` (valor => número, junto de `limite`) troca a conta do contador, para o campo contar como o servidor.
export default function FormField({ id, label, dica, limite, contagem = (valor) => valor.trim().length, erro, aviso, balao, sucesso = false, obrigatorio = false, type = 'text', 'aria-describedby': descritoPor, ...rest }) {
  const idDica = `${id}-dica`;
  const idContador = `${id}-contador`;
  const idErro = `${id}-erro`;
  const idAviso = `${id}-aviso`;
  const idBalao = `${id}-balao`;
  const avisoVisivel = !erro && aviso;
  const descricao = [dica && idDica, limite && idContador, erro && idErro, avisoVisivel && idAviso, balao && idBalao, descritoPor].filter(Boolean).join(' ') || undefined;
  const campo = (
    <Input
      id={id}
      name={id}
      type={type}
      aria-invalid={erro ? 'true' : undefined}
      aria-required={obrigatorio ? 'true' : undefined}
      aria-describedby={descricao}
      {...rest}
    />
  );
  const rotulo = (
    <>
      {label}
      {obrigatorio && (
        <span className={styles.obrigatorio} aria-hidden="true">
          {' '}
          (obrigatório)
        </span>
      )}
    </>
  );

  return (
    <div className={styles.grupo}>
      {type === 'checkbox' ? (
        <div className={styles.linha}>
          {campo}
          <label htmlFor={id}>{rotulo}</label>
        </div>
      ) : (
        <>
          <label htmlFor={id} className={styles.rotulo}>
            {rotulo}
          </label>
          {campo}
        </>
      )}
      {dica && (
        <p id={idDica} className={styles.dica}>
          {dica}
        </p>
      )}
      {limite && (
        <p id={idContador} className={styles.dica}>
          {contagem(String(rest.value ?? ''))} de {limite[1]} caracteres{limite[0] > 0 && ` (mínimo ${limite[0]})`}
        </p>
      )}
      <p id={idAviso} className={`${styles.aviso} ${sucesso ? styles.sucesso : ''}`} aria-live="polite">
        {avisoVisivel && (
          <>
            <IconeDoAviso tipo={sucesso ? 'sucesso' : 'erro'} />
            {avisoVisivel}
          </>
        )}
      </p>
      <p id={idErro} className={styles.erro} aria-live="polite">
        {erro && (
          <>
            <IconeDoAviso />
            <span className={styles.oculto}>Erro:</span>{' '}
            <span>{erro}</span>
          </>
        )}
      </p>
      <p id={idBalao} className={styles.balao} aria-live="polite">
        {balao && (
          <>
            <IconeDoAviso tipo="alerta" />
            {balao}
          </>
        )}
      </p>
    </div>
  );
}
