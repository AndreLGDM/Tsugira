import { useState } from 'react';
import { lerDataColada, NAO_ENTENDEMOS, segueOCampo } from '../../dataColada';
import Input, { IconeDoAviso } from '../Input/Input';
import styles from './CampoDataDeNascimento.module.css';

// [nome, rótulo, autocomplete, tamanho máximo, campo seguinte, campo anterior]
const CAMPOS = [
  ['dia', 'Dia', 'bday-day', 2, 'mes', undefined],
  ['mes', 'Mês', 'bday-month', 2, 'ano', 'dia'],
  ['ano', 'Ano', 'bday-year', 4, undefined, 'mes'],
];

// RF-01 / CA-13, RNF-10 / CA-9 e CA-10: dia, mês e ano em campos de texto com teclado numérico, sem calendário nativo.
// Só algarismos, até o tamanho do campo, ao digitar e ao colar. Não valida nem monta a data: isso é de validarData e
// montarData. A página recebe sempre os três valores em `aoMudar({ dia, mes, ano }, colada)` (`colada` só na colagem) e, ao sair do grupo, `aoSairDoGrupo()`.
export default function CampoDataDeNascimento({ dia, mes, ano, aoMudar, aoSairDoGrupo, erro: erroDaPagina }) {
  // colagem recusada (RS-34): mensagem local, que sai na próxima mudança e, enquanto está na tela, ocupa o lugar do erro da página
  const [recusada, setRecusada] = useState(false);
  const erro = recusada ? NAO_ENTENDEMOS : erroDaPagina;
  const valores = { dia, mes, ano };
  const descricao = ['data-nascimento-dica', erro && 'data-nascimento-erro'].filter(Boolean).join(' ');
  // com erro, o destaque vai só para os campos vazios; sem campo vazio, para os três
  const destacar = (nome) => erro && (!valores[nome] || [dia, mes, ano].every(Boolean));
  const focar = (nome) => document.getElementById(nome).focus();

  const alterar = (nome, limite, seguinte) => (evento) => {
    const limpo = evento.target.value.replace(/[^0-9]/g, '').slice(0, limite);
    setRecusada(false);
    aoMudar({ ...valores, [nome]: limpo });
    // o foco só avança na passagem de menos de 2 algarismos para 2; o conteúdo do seguinte fica selecionado, e o que se digita o substitui
    if (seguinte && limpo.length === 2 && valores[nome].length < 2) {
      focar(seguinte);
      document.getElementById(seguinte).select();
    }
  };

  // data inteira, em qualquer campo, preenche os três; só algarismos seguem a regra do campo; outro texto é recusado, sem preencher nada
  const colar = (evento) => {
    const texto = evento.clipboardData.getData('text').trim();
    const data = lerDataColada(texto, [0, 9999]);
    if (!data && segueOCampo(texto)) return;
    evento.preventDefault();
    setRecusada(!data);
    if (data) aoMudar(data, true);
  };

  // Backspace em campo vazio volta ao anterior, sem apagar nada
  const teclar = (nome, anterior) => (evento) => {
    if (evento.key === 'Backspace' && anterior && valores[nome] === '') {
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
        Data de nascimento
        <span className={styles.obrigatorio} aria-hidden="true">
          {' '}
          (obrigatório)
        </span>
      </legend>
      <div className={styles.campos}>
        {CAMPOS.map(([nome, rotulo, autocomplete, limite, seguinte, anterior]) => (
          <div key={nome} className={`${styles.campo} ${styles[nome]}`}>
            <label htmlFor={nome}>{rotulo}</label>
            <Input
              id={nome}
              name={nome}
              inputMode="numeric"
              autoComplete={autocomplete}
              aria-required="true"
              aria-invalid={destacar(nome) ? 'true' : undefined}
              aria-describedby={descricao}
              value={valores[nome]}
              onChange={alterar(nome, limite, seguinte)}
              onPaste={colar}
              onKeyDown={teclar(nome, anterior)}
            />
          </div>
        ))}
      </div>
      <p id="data-nascimento-dica" className={styles.dica}>
        Só para confirmar que você tem 18 anos ou mais.
      </p>
      {/* a região existe sempre (vazia sem erro): o leitor de tela só anuncia o que muda numa região já presente */}
      <p id="data-nascimento-erro" className={styles.erro} aria-live="polite">
        {erro && (
          <>
            <IconeDoAviso />
            <span className={styles.oculto}>Erro:</span>{' '}
            <span>{erro}</span>
          </>
        )}
      </p>
    </fieldset>
  );
}
