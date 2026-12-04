import Input, { IconeDoAviso } from '../Input/Input';
import styles from './CampoDeDataEHora.module.css';

// [nome, rótulo, tamanho máximo]; a hora e o minuto só existem com `comHora`
const CAMPOS = [
  ['dia', 'Dia', 2],
  ['mes', 'Mês', 2],
  ['ano', 'Ano', 4],
  ['hora', 'Hora', 2],
  ['minuto', 'Minuto', 2],
];

// dd/mm/aaaa com dia e mês de 1 ou 2 algarismos e separador /, -, . ou espaço, ou ddmmaaaa
const DATA_INTEIRA = /^([0-9]{1,2})[./ -]([0-9]{1,2})[./ -]([0-9]{4})$|^([0-9]{2})([0-9]{2})([0-9]{4})$/;
// hh:mm ou hhhmm ("14h30"), só com `comHora`
const HORA_INTEIRA = /^([0-9]{1,2})[:h]([0-9]{2})$/;
const doisDigitos = (n) => n.padStart(2, '0');

// RNF-10 / CA-11: data (e, com `comHora`, horário) em campos de texto com teclado numérico, sem calendário nativo, no padrão do
// CampoDataDeNascimento. Só algarismos, ao digitar e ao colar. Não valida nem monta a data: quem faz isso é a página, que recebe
// sempre o objeto inteiro em `aoMudar` e, ao sair do grupo, `aoSairDoGrupo()`. Os ids são `{nome}-dia`, `{nome}-mes`...
export default function CampoDeDataEHora({ nome, legenda, dica, descritoPor, desativado = false, comHora = false, valores, aoMudar, aoSairDoGrupo, erro }) {
  const campos = comHora ? CAMPOS : CAMPOS.slice(0, 3);
  const idDe = (campo) => `${nome}-${campo}`;
  const descricao = [dica && `${nome}-dica`, erro && `${nome}-erro`, descritoPor].filter(Boolean).join(' ') || undefined;
  // com erro, o destaque vai só para os campos vazios; sem campo vazio, para todos
  const destacar = (campo) => erro && (!valores[campo] || campos.every(([c]) => valores[c]));
  const focar = (campo) => document.getElementById(idDe(campo)).focus();

  const alterar = (campo, limite, seguinte) => (evento) => {
    const limpo = evento.target.value.replace(/[^0-9]/g, '').slice(0, limite);
    aoMudar({ ...valores, [campo]: limpo });
    // o foco só avança quando o campo acaba de ficar cheio; o conteúdo do seguinte fica selecionado, e o que se digita o substitui
    if (seguinte && limpo.length === limite && valores[campo].length < limite) {
      focar(seguinte);
      document.getElementById(idDe(seguinte)).select();
    }
  };

  // dd/mm/aaaa ou ddmmaaaa, em qualquer campo, preenche dia, mês e ano (e, com hora, o foco segue para ela); hh:mm preenche hora e
  // minuto; outro texto segue a regra do campo
  const colar = (evento) => {
    const texto = evento.clipboardData.getData('text').trim();
    const [d, m, a] = (DATA_INTEIRA.exec(texto) ?? []).slice(1).filter(Boolean);
    if (a) {
      evento.preventDefault();
      aoMudar({ ...valores, dia: doisDigitos(d), mes: doisDigitos(m), ano: a });
      if (comHora) focar('hora');
      return;
    }
    const [h, min] = comHora ? (HORA_INTEIRA.exec(texto) ?? []).slice(1) : [];
    if (min) {
      evento.preventDefault();
      aoMudar({ ...valores, hora: doisDigitos(h), minuto: min });
    }
  };

  // Backspace em campo vazio volta ao anterior, sem apagar nada
  const teclar = (campo, anterior) => (evento) => {
    if (evento.key === 'Backspace' && anterior && valores[campo] === '') {
      evento.preventDefault();
      focar(anterior);
    }
  };

  // passar de um campo para outro do grupo não conta; só o foco que vai para fora (ou para lugar nenhum)
  const sair = (evento) => {
    if (!evento.currentTarget.contains(evento.relatedTarget)) aoSairDoGrupo();
  };

  return (
    <fieldset className={styles.grupo} onBlur={sair}>
      <legend className={styles.legenda}>
        {legenda}
        <span className={styles.obrigatorio} aria-hidden="true">
          {' '}
          (obrigatório)
        </span>
      </legend>
      <div className={styles.campos}>
        {campos.map(([campo, rotulo, limite], i) => (
          <div key={campo} className={`${styles.campo} ${styles[campo]}`}>
            <label htmlFor={idDe(campo)}>{rotulo}</label>
            <Input
              id={idDe(campo)}
              name={idDe(campo)}
              inputMode="numeric"
              autoComplete="off"
              aria-required="true"
              aria-invalid={destacar(campo) ? 'true' : undefined}
              aria-describedby={descricao}
              disabled={desativado}
              value={valores[campo]}
              onChange={alterar(campo, limite, campos[i + 1]?.[0])}
              onPaste={colar}
              onKeyDown={teclar(campo, campos[i - 1]?.[0])}
            />
          </div>
        ))}
      </div>
      {dica && (
        <p id={`${nome}-dica`} className={styles.dica}>
          {dica}
        </p>
      )}
      {/* a região existe sempre (vazia sem erro): o leitor de tela só anuncia o que muda numa região já presente */}
      <p id={`${nome}-erro`} className={styles.erro} aria-live="polite">
        {erro && (
          <>
            <IconeDoAviso />
            <span className={styles.oculto}>Erro:</span> <span>{erro}</span>
          </>
        )}
      </p>
    </fieldset>
  );
}
