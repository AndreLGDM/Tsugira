import Input from '../Input/Input';
import styles from './FormField.module.css';

// Rótulo, campo, dica e erro ligados por id: o erro chega ao leitor de tela por aria-describedby.
// RNF-09 / CA-3: com `obrigatorio`, o rótulo mostra "(obrigatório)" (fora do nome acessível; quem anuncia é o aria-required).
export default function FormField({ id, label, dica, erro, obrigatorio = false, type = 'text', ...rest }) {
  const idDica = `${id}-dica`;
  const idErro = `${id}-erro`;
  const descricao = [dica && idDica, erro && idErro].filter(Boolean).join(' ') || undefined;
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
      {erro && (
        <p id={idErro} className={styles.erro}>
          {erro}
        </p>
      )}
    </div>
  );
}
