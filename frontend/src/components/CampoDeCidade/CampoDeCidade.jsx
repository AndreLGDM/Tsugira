import { useEffect, useId, useMemo, useRef, useState } from 'react';
import municipioService from '../../services/municipioService';
import { chaveDeComparacao } from '../../normalizarTexto';
import Button from '../Button/Button';
import FormField from '../FormField/FormField';
import styles from './CampoDeCidade.module.css';

const MAXIMO = 8;
const ESCOLHA_DA_LISTA = 'Escolha uma cidade da lista.';
const NAO_E_DO_ESTADO = `Essa cidade não fica nesse estado. ${ESCOLHA_DA_LISTA}`;
const NENHUMA = 'Nenhuma cidade com esse nome nesse estado. Bairros e distritos não aparecem: escolha o município. No Distrito Federal, escolha Brasília.';
const CONTINUE = 'Continue digitando para ver menos.';

// RF-03 / CA-17 e CA-18, RS-57: campo de cidade pela lista do IBGE, no padrão ARIA de caixa de combinação (APG), sem biblioteca. A lista da UF é
// o arquivo estático /municipios/{UF}.json (municipioService). Quem usa guarda o texto (`valor`) e recebe `aoMudar(cidade, naLista)`: `naLista` é
// true/false com a lista carregada e undefined sem ela. Não valida o envio nem chama a API. As opções e o texto são sempre texto, e as
// comparações usam a chave (sem expressão regular montada com o que a pessoa digita: RS-20). `original` ({ cidade, uf }, o valor carregado da
// edição): com a mesma UF e a mesma chave, o campo trata como "sem mudança" e não acusa erro (o dado antigo segue ao servidor, que decide).
export default function CampoDeCidade({ uf, valor, aoMudar, erro, original, opcional = false, desativado = false, ...rest }) {
  const idDaLista = useId();
  const raiz = useRef(null);
  const entrada = useRef(null);
  const [carga, setCarga] = useState({ uf: '', estado: 'sem', lista: null });
  const [tentativa, setTentativa] = useState(0);
  const [focado, setFocado] = useState(false);
  const [fechada, setFechada] = useState(true); // a lista só abre ao digitar ou com a seta para baixo, nunca só com o foco
  const [ativa, setAtiva] = useState(-1); // índice da sugestão marcada pelas setas
  const [saiu, setSaiu] = useState(false); // saiu do campo com texto: só então "Escolha uma cidade da lista."
  const [outraUf, setOutraUf] = useState(false); // o texto é de outra UF: foi digitado, escolhido ou carregado com ela

  // refs: o último texto, o que foi informado a quem usa e a UF do texto (a resposta do arquivo chega depois da renderização)
  const valorAtual = useRef(valor);
  valorAtual.current = valor;
  const aoMudarAtual = useRef(aoMudar);
  aoMudarAtual.current = aoMudar;
  const informado = useRef(undefined);
  const ufDoTexto = useRef('');
  const devolverFoco = useRef(false); // depois de "Tentar de novo", o botão some: o foco volta ao campo
  const digitou = useRef(false); // critério 3: sair do campo só confere o que a pessoa digitou; quem só passou por ele não leva mensagem

  const estado = !uf ? 'sem' : carga.uf === uf ? carga.estado : 'carregando';
  const lista = estado === 'ok' ? carga.lista : null;

  // `chaves` casa o texto inteiro; `sufixos` guarda a chave do nome a partir de cada palavra (as sugestões começam em qualquer palavra)
  const indice = useMemo(
    () =>
      (lista ?? []).map(({ nome }) => ({
        nome,
        chave: chaveDeComparacao(nome),
        sufixos: nome.split(/[\s'’-]+/u).map((_, i, palavras) => chaveDeComparacao(palavras.slice(i).join(' '))),
      })),
    [lista],
  );

  const informar = (texto, naLista) => {
    informado.current = naLista;
    aoMudarAtual.current(texto, naLista);
  };
  const naListaDe = (texto) => (lista ? indice.some(({ chave }) => chave === chaveDeComparacao(texto)) : undefined);

  useEffect(() => {
    if (!uf) {
      if (informado.current !== undefined) informar(valorAtual.current, undefined);
      return undefined;
    }
    let vale = true;
    municipioService
      .listarPorUf(uf)
      .then((recebida) => {
        if (!vale) return;
        const chave = chaveDeComparacao(valorAtual.current);
        const naLista = recebida.some(({ nome }) => chaveDeComparacao(nome) === chave);
        ufDoTexto.current ||= uf;
        setCarga({ uf, estado: 'ok', lista: recebida });
        setOutraUf(!naLista && ufDoTexto.current !== uf);
        informar(valorAtual.current, naLista);
      })
      .catch(() => {
        if (!vale) return;
        setCarga({ uf, estado: 'falha', lista: null });
        informar(valorAtual.current, undefined);
      });
    return () => {
      vale = false;
    };
    // a lista é pedida a cada UF e a cada nova tentativa; `informar` só lê refs
  }, [uf, tentativa]);

  const chaveDoTexto = chaveDeComparacao(valor);
  const todas = useMemo(() => {
    if (!chaveDoTexto) return [];
    const inicio = indice.filter(({ chave }) => chave.startsWith(chaveDoTexto));
    const meio = indice.filter(({ chave, sufixos }) => !chave.startsWith(chaveDoTexto) && sufixos.some((sufixo) => sufixo.startsWith(chaveDoTexto)));
    return [...inicio, ...meio].map(({ nome }) => nome);
  }, [indice, chaveDoTexto]);
  const sugestoes = todas.slice(0, MAXIMO);
  const aberta = focado && !fechada && sugestoes.length > 0;
  const naLista = naListaDe(valor);

  // a opção marcada pelas setas fica à vista na lista que rola
  useEffect(() => {
    if (aberta && ativa >= 0) document.getElementById(`${idDaLista}-${ativa}`)?.scrollIntoView?.({ block: 'nearest' });
  }, [aberta, ativa, idDaLista]);

  useEffect(() => {
    if (devolverFoco.current && estado !== 'carregando') {
      devolverFoco.current = false;
      entrada.current?.focus();
    }
  }, [estado]);

  function escolher(nome) {
    setFechada(true);
    setAtiva(-1);
    setSaiu(false);
    setOutraUf(false);
    ufDoTexto.current = uf;
    informar(nome, true);
  }

  function digitar({ target }) {
    digitou.current = true;
    setSaiu(false);
    setFechada(false);
    setAtiva(-1);
    setOutraUf(false);
    ufDoTexto.current = uf;
    informar(target.value, naListaDe(target.value));
  }

  function teclar(evento) {
    const { key } = evento;
    if (key === 'Escape' && aberta) {
      evento.preventDefault();
      setFechada(true);
      setAtiva(-1);
    } else if ((key === 'ArrowDown' || key === 'ArrowUp') && sugestoes.length > 0) {
      evento.preventDefault();
      if (!aberta) {
        setFechada(false);
        setAtiva(key === 'ArrowDown' ? 0 : sugestoes.length - 1);
      } else {
        const passo = key === 'ArrowDown' ? 1 : -1;
        setAtiva((atual) => (atual + passo + sugestoes.length) % sugestoes.length);
      }
    } else if (key === 'Enter' && aberta) {
      evento.preventDefault(); // com a lista aberta, Enter nunca envia o formulário
      if (ativa >= 0) escolher(sugestoes[ativa]);
      else if (sugestoes.length === 1) escolher(sugestoes[0]);
    }
  }

  function sair() {
    setFocado(false);
    setFechada(true);
    setAtiva(-1);
    if (digitou.current && valor.trim()) {
      setSaiu(true);
      const oficial = indice.find(({ chave }) => chave === chaveDoTexto)?.nome; // "sao paulo" vira "São Paulo"
      if (oficial && oficial !== valor) informar(oficial, true);
    }
  }

  function entrar() {
    setFocado(true);
    // celular (item 18 dos cenários): a lista abre abaixo do campo, então o campo sobe para o alto da área visível
    if (window.matchMedia?.('(max-width: 767px)').matches) raiz.current?.scrollIntoView?.({ block: 'start' });
  }

  // o erro de quem usa vem primeiro; a dica de quem usa passa por `...rest` e convive com o erro e o aviso, mas as mensagens do próprio campo
  // (falha da lista, carregando, sem estado e as do texto) ocupam a dica enquanto aparecem (RF-03 / CA-18).
  // Sem nenhuma sugestão, a mensagem de bairros e distritos é orientação enquanto a pessoa digita e erro ao sair e no envio; "Escolha uma
  // cidade da lista." é só para o texto que tem sugestões não escolhidas. Cidade e UF como vieram (`original`) não são conferidas.
  const semMudanca = Boolean(original) && uf === original.uf && chaveDoTexto === chaveDeComparacao(original.cidade);
  const semSugestao = naLista === false && Boolean(valor.trim()) && todas.length === 0;
  let propria; // o que o campo diz do texto
  if (!semMudanca && valor.trim()) {
    if (outraUf) propria = { erro: NAO_E_DO_ESTADO };
    else if (naLista === false && saiu) propria = { erro: semSugestao ? NENHUMA : ESCOLHA_DA_LISTA };
    else if (semSugestao) propria = { dica: NENHUMA }; // RNF-10 / CA-20: enquanto digita é orientação, dica neutra
  }
  // o erro genérico do envio ("Escolha uma cidade da lista.") dá lugar à mensagem mais específica do campo
  const generico = erro === ESCOLHA_DA_LISTA;
  const especifica = propria?.erro ?? (semSugestao && digitou.current ? NENHUMA : undefined);
  let mensagem = {};
  if (erro && !(generico && semMudanca)) mensagem = { erro: generico && especifica ? especifica : erro };
  else if (desativado) mensagem = {}; // campo travado: só valem o erro e a explicação (`dica`) de quem usa
  else if (estado === 'falha') mensagem = { aviso: 'Não foi possível carregar as cidades do estado. Confira sua internet e tente de novo.' };
  else if (estado === 'carregando') mensagem = { dica: 'Carregando as cidades do estado.' };
  else if (estado === 'sem') mensagem = { dica: 'Escolha primeiro o estado.' };
  else if (propria) mensagem = propria;

  return (
    <div ref={raiz} className={styles.campo}>
      <FormField
        label={opcional ? 'Cidade (opcional)' : 'Cidade'}
        obrigatorio={!opcional}
        autoComplete="address-level2"
        maxLength={80}
        {...rest}
        {...mensagem}
        ref={entrada}
        role="combobox"
        aria-expanded={aberta}
        aria-controls={aberta ? idDaLista : undefined}
        aria-autocomplete="list"
        aria-activedescendant={ativa >= 0 ? `${idDaLista}-${ativa}` : undefined}
        disabled={desativado}
        value={valor}
        onChange={digitar}
        onKeyDown={teclar}
        onFocus={entrar}
        onBlur={sair}
      />
      {estado === 'falha' && !desativado && (
        <Button
          variant="secondary"
          onClick={() => {
            devolverFoco.current = true;
            setCarga({ uf, estado: 'carregando', lista: null });
            setTentativa((n) => n + 1);
          }}
        >
          Tentar de novo
        </Button>
      )}
      {/* ARIA22: a região viva nasce com o foco, antes de a pessoa digitar, e só o texto entra e sai dela; fora do campo ela não existe,
          para a tela não ganhar uma segunda região de status */}
      {focado && (
        <div role="status" className={styles.oculto}>
          {aberta
            ? `${sugestoes.length} ${sugestoes.length === 1 ? 'sugestão' : 'sugestões'}.${todas.length > MAXIMO ? ` ${CONTINUE}` : ''}`
            : propria?.dica /* RNF-10 / CA-20: a dica neutra da digitação (sem sugestões) é anunciada aqui, na região que já existia */}
        </div>
      )}
      {aberta && (
        // a lista começa logo abaixo do campo, qualquer que seja a altura do rótulo acima dele
        <div className={styles.sugestoes} style={{ top: entrada.current ? entrada.current.offsetTop + entrada.current.offsetHeight + 4 : undefined }}>
          <ul id={idDaLista} role="listbox" aria-label="Sugestões de cidade" className={styles.lista}>
            {sugestoes.map((nome, i) => (
              // o toque não tira o foco do campo (mousedown cancelado): a escolha vale no clique, sem perder-se no blur
              <li key={nome} id={`${idDaLista}-${i}`} role="option" aria-selected={i === ativa} className={styles.sugestao} onMouseDown={(evento) => evento.preventDefault()} onClick={() => escolher(nome)}>
                {nome}
              </li>
            ))}
          </ul>
          {todas.length > MAXIMO && <p className={styles.mais}>{CONTINUE}</p>}
        </div>
      )}
    </div>
  );
}
