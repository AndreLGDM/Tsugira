import Input from '../Input/Input';
import styles from './CampoDataDeNascimento.module.css';

const CAMPOS = [
  ['dia', 'Dia', 'bday-day', 'dia'],
  ['mes', 'Mês', 'bday-month', 'mes'],
  ['ano', 'Ano', 'bday-year', 'ano'],
];

// RF-01 / CA-13, RNF-10 / CA-9 e CA-10: dia, mês e ano em campos de texto com teclado numérico, sem calendário nativo.
// Não valida nem monta a data: isso é de validarCadastro e montarData. `erro` vale para os três campos.
export default function CampoDataDeNascimento({ dia, mes, ano, onChange, erro }) {
  const valores = { dia, mes, ano };
  const descricao = ['data-nascimento-dica', erro && 'data-nascimento-erro'].filter(Boolean).join(' ');

  return (
    <fieldset className={styles.grupo}>
      <legend className={styles.legenda}>
        Data de nascimento
        <span className={styles.obrigatorio} aria-hidden="true">
          {' '}
          (obrigatório)
        </span>
      </legend>
      <div className={styles.campos}>
        {CAMPOS.map(([nome, rotulo, autocomplete]) => (
          <div key={nome} className={`${styles.campo} ${styles[nome]}`}>
            <label htmlFor={nome}>{rotulo}</label>
            <Input
              id={nome}
              name={nome}
              inputMode="numeric"
              autoComplete={autocomplete}
              aria-required="true"
              aria-invalid={erro ? 'true' : undefined}
              aria-describedby={descricao}
              value={valores[nome]}
              onChange={onChange}
            />
          </div>
        ))}
      </div>
      <p id="data-nascimento-dica" className={styles.dica}>
        Só para confirmar que você tem 18 anos ou mais.
      </p>
      {erro && (
        <p id="data-nascimento-erro" className={styles.erro}>
          {erro}
        </p>
      )}
    </fieldset>
  );
}
