import { useEffect, useId, useRef, useState } from 'react';
import oportunidadeService from '../../services/oportunidadeService';
import FormField from '../../components/FormField/FormField';
import styles from './BuscaPage.module.css';

const ESPERA_MS = 250; // shortcut: espera fixa antes de pedir as sugestões, ajustar se a API ficar lenta ou rápida demais

// RF-15 / CA-8, RNF-02: o campo de cidade e a lista de sugestões, no padrão ARIA de caixa de combinação (setas, Enter e Esc). Com menos de
// 2 letras não chama a API. Escolher uma sugestão chama `aoEscolher(cidade)`; Enter sem sugestão destacada envia o formulário (da página).
export default function CampoDeCidade({ valor, aoMudar, aoEscolher, erro, campo }) {
  const idDaLista = useId();
  const [sugestoes, setSugestoes] = useState([]);
  const [ativa, setAtiva] = useState(-1); // índice da sugestão destacada pelas setas
  const pedido = useRef(0); // só a resposta do último pedido vale
  const aberta = sugestoes.length > 0;

  // O texto é aplicado só pela pessoa; aqui ele só alimenta as sugestões. `escolhida`: o texto que acabou de vir de uma sugestão não pede outras.
  const escolhida = useRef(null);
  useEffect(() => {
    const termo = valor.trim();
    const meu = ++pedido.current;
    if (termo.length < 2 || termo === escolhida.current) {
      setSugestoes([]);
      return undefined;
    }
    const espera = setTimeout(() => {
      oportunidadeService
        .sugerirCidades(termo)
        .then((lista) => meu === pedido.current && (setSugestoes(lista), setAtiva(-1)))
        .catch(() => meu === pedido.current && setSugestoes([])); // sem sugestões a busca continua valendo
    }, ESPERA_MS);
    return () => clearTimeout(espera);
  }, [valor]);

  const fechar = () => {
    pedido.current += 1;
    setSugestoes([]);
    setAtiva(-1);
  };

  function escolher(cidade) {
    escolhida.current = cidade;
    fechar();
    aoEscolher(cidade);
  }

  function teclar(evento) {
    if (evento.key === 'Escape' && aberta) {
      evento.preventDefault();
      fechar();
    } else if (aberta && (evento.key === 'ArrowDown' || evento.key === 'ArrowUp')) {
      evento.preventDefault();
      const passo = evento.key === 'ArrowDown' ? 1 : -1;
      setAtiva((atual) => (atual + passo + sugestoes.length) % sugestoes.length);
    } else if (evento.key === 'Enter' && ativa >= 0) {
      evento.preventDefault();
      escolher(sugestoes[ativa]);
    }
  }

  return (
    <div className={styles.cidade}>
      <FormField
        ref={campo}
        id="cidade"
        label="Cidade"
        role="combobox"
        aria-expanded={aberta}
        aria-controls={aberta ? idDaLista : undefined}
        aria-autocomplete="list"
        aria-activedescendant={ativa >= 0 ? `${idDaLista}-${ativa}` : undefined}
        autoComplete="off"
        maxLength={80}
        value={valor}
        onChange={({ target }) => {
          escolhida.current = null;
          aoMudar(target.value);
        }}
        onKeyDown={teclar}
        onBlur={fechar}
        erro={erro}
      />
      {/* a região viva está sempre na página; só o texto entra e sai dela (ARIA22) */}
      <div role="status" className={styles.oculto}>
        {aberta && `${sugestoes.length} ${sugestoes.length === 1 ? 'sugestão' : 'sugestões'}.`}
      </div>
      {aberta && (
        <ul id={idDaLista} role="listbox" aria-label="Sugestões de cidade" className={styles.sugestoes}>
          {sugestoes.map((cidade, i) => (
            // o mouse não tira o foco do campo: o clique escolhe, e o teclado continua valendo
            <li
              key={cidade}
              id={`${idDaLista}-${i}`}
              role="option"
              aria-selected={i === ativa}
              className={styles.sugestao}
              onMouseDown={(evento) => evento.preventDefault()}
              onClick={() => escolher(cidade)}
            >
              {cidade}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
