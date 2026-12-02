import Input from '../Input/Input';
import styles from './CampoDataDeNascimento.module.css';

const CAMPOS = [
  ['dia', 'Dia', 'bday-day', 2],
  ['mes', 'Mês', 'bday-month', 2],
  ['ano', 'Ano', 'bday-year', 4],
];

// RF-01 / CA-13, RNF-10 / CA-9 e CA-10: dia, mês e ano em campos de texto com teclado numérico, sem calendário nativo.
// Não valida nem monta a data: isso é de validarCadastro e montarData. `erro` vale para os três campos.
export default function CampoDataDeNascimento({ dia, mes, ano, onChange, erro }) {
  // só algarismos, até o tamanho do campo, ao digitar e ao colar; o que sobra é descartado antes do onChange
  const limpar = (limite) => (evento) => {
    evento.target.value = evento.target.value.replace(/[^0-9]/g, '').slice(0, limite);
    onChange(evento);
  };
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
        {CAMPOS.map(([nome, rotulo, autocomplete, limite]) => (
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
              onChange={limpar(limite)}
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
