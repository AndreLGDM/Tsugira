import { useState } from 'react';
import { lerDataColada, NAO_ENTENDEMOS, SO_ALGARISMOS } from '../../dataColada';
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

// hh:mm ou hhhmm ("14h30"), só com `comHora`; DATA_E_HORA separa "data hh:mm"
const HORA_INTEIRA = /^([0-9]{1,2})[:h]([0-9]{2})$/;
const DATA_E_HORA = /^(.*\S)\s+([0-9]{1,2}[:h][0-9]{2})$/;
const doisDigitos = (n) => n.padStart(2, '0');

// RNF-10 / CA-11: data (e, com `comHora`, horário) em campos de texto com teclado numérico, sem calendário nativo, no padrão do
// CampoDataDeNascimento. Só algarismos, ao digitar e ao colar. Não valida nem monta a data: quem faz isso é a página, que recebe
// sempre o objeto inteiro em `aoMudar` e, ao sair do grupo, `aoSairDoGrupo()`. Os ids são `{nome}-dia`, `{nome}-mes`...
export default function CampoDeDataEHora({ nome, legenda, dica, desativado = false, comHora = false, valores, aoMudar, aoSairDoGrupo, erro: erroDaPagina }) {
  // colagem recusada (RS-34): mensagem local, que sai na próxima mudança e, enquanto está na tela, ocupa o lugar do erro da página
  const [recusada, setRecusada] = useState(false);
  const erro = recusada ? NAO_ENTENDEMOS : erroDaPagina;
  const campos = comHora ? CAMPOS : CAMPOS.slice(0, 3);
  const idDe = (campo) => `${nome}-${campo}`;
  const descricao = [dica && `${nome}-dica`, erro && `${nome}-erro`].filter(Boolean).join(' ') || undefined;
  // com erro, o destaque vai só para os campos vazios; sem campo vazio, para todos
  const destacar = (campo) => erro && (!valores[campo] || campos.every(([c]) => valores[c]));
  const focar = (campo) => document.getElementById(idDe(campo)).focus();

  const alterar = (campo, limite, seguinte) => (evento) => {
    const limpo = evento.target.value.replace(/[^0-9]/g, '').slice(0, limite);
    setRecusada(false);
    aoMudar({ ...valores, [campo]: limpo });
    // o foco só avança quando o campo acaba de ficar cheio; o conteúdo do seguinte fica selecionado, e o que se digita o substitui
    if (seguinte && limpo.length === limite && valores[campo].length < limite) {
      focar(seguinte);
      document.getElementById(idDe(seguinte)).select();
    }
  };

  // data inteira, em qualquer campo, preenche dia, mês e ano (e, com hora, o foco segue para ela); com hora, "data hh:mm" preenche os
  // cinco, e hh:mm sozinho, hora e minuto; só algarismos seguem a regra do campo; outro texto é recusado, sem preencher nada
  const colar = (evento) => {
    const texto = evento.clipboardData.getData('text').trim();
    const [, textoData, textoHora] = (comHora && DATA_E_HORA.exec(texto)) || [null, texto];
    const data = lerDataColada(textoData);
    const hora = comHora ? HORA_INTEIRA.exec(textoHora ?? textoData) : null;
    const aceita = textoHora ? data && hora : data || hora;
    if (!aceita && (!texto || SO_ALGARISMOS.test(texto))) return;
    evento.preventDefault();
    setRecusada(!aceita);
    if (!aceita) return;
    aoMudar({ ...valores, ...data, ...(hora && { hora: doisDigitos(hora[1]), minuto: hora[2] }) });
    if (data && !hora && comHora) focar('hora');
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
