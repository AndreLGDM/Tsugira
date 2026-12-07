import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router';
import categoriaService from '../../services/categoriaService';
import oportunidadeService from '../../services/oportunidadeService';
import Alert from '../../components/Alert/Alert';
import Button from '../../components/Button/Button';
import CartaoDeOportunidade from '../../components/CartaoDeOportunidade/CartaoDeOportunidade';
import ErroAoCarregar from '../../components/ErroAoCarregar/ErroAoCarregar';
import FormField from '../../components/FormField/FormField';
import Pagination from '../../components/Pagination/Pagination';
import TituloDaLista from '../../components/TituloDaLista/TituloDaLista';
import { PUBLICO_PRIORITARIO } from '../../textosDeLista';
import styles from './BuscaPage.module.css';

const VAZIA = 'Nenhuma oportunidade encontrada. Tente palavras como curso, internet, Salvador ou mulheres.';
const OU_LIMPE = 'Ou limpe os filtros acima.';
const SEM_OPORTUNIDADES = 'Ainda não há oportunidades abertas. Volte mais tarde.';
const DICA = 'Procure pelo tema, pela cidade, pelo público ou pelo nome da organização.';
const TEXTO_CURTO = 'Digite pelo menos 2 letras ou apague o campo.'; // as mesmas mensagens da API (RF-15 / CA-14)
const TEXTO_LONGO = 'Use no máximo 80 letras.';
const DICA_GERAL = 'Veja também as oportunidades para o público geral.'; // RF-15 / CA-20

// RF-15 / CA-21: o texto aplicado fala de benefício (BPC, LOAS, auxílio e CadÚnico como palavra inteira, também "Cad Único" e "Cadastro Único",
// ou "Bolsa Família", com espaço, hífen ou junto), sem diferença de maiúsculas e acentos: a tela decide, a API não muda. "auxiliar" e "bolsa de estudos" não entram.
const AVISO_BENEFICIO =
  'O Tsugira não concede benefícios nem faz inscrição no CadÚnico. Para BPC, Bolsa Família ou CadÚnico, procure o CRAS da sua cidade. Para o BPC, também o Meu INSS ou o telefone 135.';
const FALA_DE_BENEFICIO = /\b(?:bpc|loas|auxilio|cad(?:astro)?\s*unico)\b|bolsa[\s-]?familia/;
const falaDeBeneficio = (texto) => FALA_DE_BENEFICIO.test(texto.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase());

// RF-15 / CA-15, RS-17: espelha o servidor; o campo vazio (ou só com espaços) vale e tira o filtro. Sem `maxLength`: o que passa de 80 vira o erro do campo.
function validarTexto(valor) {
  const tamanho = valor.trim().length;
  if (tamanho === 1) return TEXTO_CURTO;
  return tamanho > 80 ? TEXTO_LONGO : undefined;
}

// RF-15 / CA-13: valor inválido no endereço é ignorado, sem mensagem: a busca é feita sem esse filtro (inclusive o antigo `cidade`).
function filtrosDoEndereco(parametros) {
  const texto = (parametros.get('texto') ?? '').trim();
  const categoriaId = parametros.get('categoriaId') ?? '';
  const publico = parametros.get('publicoPrioritario') ?? '';
  return {
    texto: texto.length >= 2 && texto.length <= 80 ? texto : '',
    categoriaId: /^\d+$/.test(categoriaId) ? categoriaId : '',
    publicoPrioritario: Object.hasOwn(PUBLICO_PRIORITARIO, publico) ? publico : '',
  };
}

// UC-10, RF-15, RF-17, RNF-10 / CA-12: a busca pública. Os filtros e a página ficam no endereço (?texto=&categoriaId=&publicoPrioritario=&pagina=),
// e é ele que manda: voltar do detalhe, recarregar ou abrir em outra aba traz a mesma busca. Os campos do formulário guardam o que a pessoa
// ainda não aplicou (os três filtros só valem ao aplicar, ver `aplicar`).
export default function BuscaPage() {
  const [parametros, setParametros] = useSearchParams();
  const { search } = useLocation();
  const { texto, categoriaId, publicoPrioritario } = filtrosDoEndereco(parametros);
  const pagina = Math.max(1, Number.parseInt(parametros.get('pagina'), 10) || 1);
  const [campos, setCampos] = useState({ texto, categoriaId, publicoPrioritario }); // o formulário
  const [erroDoTexto, setErroDoTexto] = useState();
  const [categorias, setCategorias] = useState([]);
  const [lista, setLista] = useState(null); // a página de resultados da API
  const [estado, setEstado] = useState('carregando'); // carregando | erro | pronto
  const [tentativa, setTentativa] = useState(0);
  const pedido = useRef(0); // só a resposta do último pedido vale
  const campoDeTexto = useRef(null);
  const anuncio = useRef(null);
  const tentarDeNovo = useRef(null);
  const falha = useRef(null);
  const botaoBuscar = useRef(null);
  const tituloDaLista = useRef(null);
  const rolarAoChegar = useRef(false); // a pessoa agiu e espera ver o resultado: a rolagem só vem com a resposta
  const voltarAoBuscar = useRef(false); // "Buscar" estava com o foco ao enviar: desabilitado em "Buscando...", o navegador o tira dele
  const refazendo = useRef(false); // "Tentar de novo" foi acionado e a resposta ainda não chegou
  const aplicado = Boolean(texto || categoriaId || publicoPrioritario);

  // O endereço mudou (voltar do navegador, "Limpar filtros"): o formulário o acompanha. Trocar de página não mexe no que está digitado.
  useEffect(() => {
    setCampos({ texto, categoriaId, publicoPrioritario });
    setErroDoTexto(undefined);
  }, [texto, categoriaId, publicoPrioritario]);

  useEffect(() => {
    categoriaService.listar().then(setCategorias, () => {}); // sem a lista, o filtro de categoria fica só com "Todas"
  }, []);

  // RS-26: nenhum `sort` do cliente; `page` conta a partir de 0 na API; o tamanho é o padrão da API.
  useEffect(() => {
    const meu = ++pedido.current;
    setEstado('carregando');
    oportunidadeService
      .buscar({ ...(texto && { texto }), ...(categoriaId && { categoriaId }), ...(publicoPrioritario && { publicoPrioritario }), page: pagina - 1 })
      .then((resultado) => {
        if (meu !== pedido.current) return;
        // RNF-10 / CA-12: a página pedida passou da última: vai à última, sem nova entrada no histórico; a leitura normal do endereço faz o 2º pedido
        if (resultado.conteudo.length === 0 && pagina > 1 && resultado.totalPaginas > 0) {
          irParaPagina(resultado.totalPaginas, true);
          return;
        }
        setLista(resultado);
        setEstado('pronto');
      })
      .catch(() => meu === pedido.current && setEstado('erro'));
  }, [texto, categoriaId, publicoPrioritario, pagina, tentativa]);

  // RNF-10 / CA-4: depois de "Tentar de novo" o botão some; quando a resposta chega, o foco vai ao botão "Buscar" (ou ao novo "Tentar de novo")
  // RNF-10 / CA-12: a rolagem até a linha do total espera a resposta, com a lista nova já na tela
  useEffect(() => {
    if (estado === 'erro' && refazendo.current) tentarDeNovo.current.focus();
    if (estado === 'pronto' && refazendo.current) botaoBuscar.current.focus();
    if (estado === 'pronto' && rolarAoChegar.current) anuncio.current.scrollIntoView?.({ block: 'start' });
    if (estado === 'erro' && rolarAoChegar.current) falha.current.scrollIntoView?.({ block: 'start' }); // RF-15 / CA-12: o aviso de falha também é o resultado
    // RF-15 / CA-12, RNF-10 / CA-4: Tab até "Buscar" e Enter ou espaço: com a resposta (lista, vazia ou falha) o foco volta a ele, se está no body
    if (estado !== 'carregando' && voltarAoBuscar.current && document.activeElement === document.body) botaoBuscar.current.focus();
    if (estado !== 'carregando') {
      voltarAoBuscar.current = false;
      refazendo.current = false;
      rolarAoChegar.current = false;
    }
  }, [estado]);

  function irParaPagina(nova, replace = false) {
    const atuais = Object.fromEntries(parametros);
    delete atuais.pagina;
    setParametros(nova > 1 ? { ...atuais, pagina: nova } : atuais, { replace, preventScrollReset: true });
  }

  // RF-15 / CA-10, CA-11, CA-15: aplica os filtros no endereço, sem `pagina` (volta à página 1). O texto perde os espaços das pontas; fora de 2 a 80
  // caracteres, a tela mostra a mensagem junto ao campo, leva o foco a ele, não busca e não muda o endereço. `rolar`: abaixo de 768 px, "Buscar"
  // e Enter levam ao resultado.
  function aplicar(novos, rolar = false) {
    const aparados = { ...novos, texto: novos.texto.trim() };
    const erro = validarTexto(aparados.texto);
    setErroDoTexto(erro);
    if (erro) {
      setCampos(novos); // a escolha de categoria ou público continua marcada e vale na próxima aplicação válida
      campoDeTexto.current.focus();
      return;
    }
    setCampos(aparados);
    const novoEndereco = new URLSearchParams(Object.entries(aparados).filter(([, valor]) => valor));
    // sem mudar o endereço não há nova busca, e a rolagem ficaria pendente para a próxima
    const mudou = rolar && novoEndereco.toString() !== parametros.toString();
    voltarAoBuscar.current = mudou && document.activeElement === botaoBuscar.current;
    rolarAoChegar.current = mudou && Boolean(window.matchMedia?.('(max-width: 767px)').matches);
    setParametros(novoEndereco, { preventScrollReset: true }); // RNF-10 / CA-12: a página fica parada até a resposta; a rolagem até o total vem depois dela
  }

  // RF-15 / CA-15: com mensagem na tela, ela é recalculada a cada mudança; sem ela, o texto curto só é conferido ao sair do campo, mas passar de 80
  // letras (o campo não corta) é dito na hora
  const mudarTexto = (valor) => {
    setCampos({ ...campos, texto: valor });
    if (erroDoTexto || valor.trim().length > 80) setErroDoTexto(validarTexto(valor));
  };
  // RF-15 / CA-15: o foco que vai a um botão ou link (mousedown em "Limpar filtros", no título de um cartão, em "Próxima") não mostra a mensagem agora:
  // ela empurraria o alvo antes do mouseup e o clique se perderia; o envio por "Buscar" a mostra do mesmo jeito
  const sairDoTexto = ({ relatedTarget }) => {
    if (relatedTarget?.matches('button, a')) return;
    const erro = validarTexto(campos.texto);
    if (erro) setErroDoTexto(erro);
  };
  // RF-15 / CA-11: com "Buscando..." o botão fica desabilitado e o Enter do formulário não envia; o Enter do próprio campo faz o pedido seguinte
  const teclarNoTexto = (evento) => {
    if (evento.key !== 'Enter') return;
    evento.preventDefault();
    aplicar(campos, true);
  };
  const escolher = (nome) => ({ target }) => setCampos({ ...campos, [nome]: target.value }); // RF-15 / CA-11: só vale em "Buscar" ou Enter
  const limpar = () => {
    aplicar({ texto: '', categoriaId: '', publicoPrioritario: '' });
    campoDeTexto.current.focus(); // o botão que foi clicado some com a nova busca; o foco não pode ir parar no body
  };

  // RF-15 / CA-5: a mensagem da lista vazia; "Ou limpe os filtros acima." só com categoria ou público aplicados
  const mensagemVazia = categoriaId || publicoPrioritario ? `${VAZIA} ${OU_LIMPE}` : VAZIA;
  const anunciar = () =>
    estado === 'carregando'
      ? 'Carregando...'
      : estado === 'pronto' && (lista.totalElementos === 0 ? (aplicado ? mensagemVazia : SEM_OPORTUNIDADES) : `${lista.totalElementos} ${lista.totalElementos === 1 ? 'oportunidade encontrada' : 'oportunidades encontradas'}.`);

  return (
    <div className={styles.pagina}>
      <title>Buscar oportunidades · Tsugira</title>
      <h1>Buscar oportunidades</h1>
      <form
        className={styles.filtros}
        noValidate
        onSubmit={(evento) => {
          evento.preventDefault();
          aplicar(campos, true);
        }}
      >
        <FormField
          ref={campoDeTexto}
          id="texto"
          label="O que você procura?"
          dica={DICA}
          placeholder="Ex.: informática em Recife"
          autoComplete="off"
          enterKeyHint="search"
          value={campos.texto}
          onChange={({ target }) => mudarTexto(target.value)}
          onBlur={sairDoTexto}
          onKeyDown={teclarNoTexto}
          erro={erroDoTexto}
        />
        <FormField id="categoriaId" label="Categoria" type="select" value={campos.categoriaId} onChange={escolher('categoriaId')}>
          <option value="">Todas as categorias</option>
          {categorias.map(({ id, nome }) => (
            <option key={id} value={id}>
              {nome}
            </option>
          ))}
        </FormField>
        <FormField id="publicoPrioritario" label="Público prioritário" type="select" value={campos.publicoPrioritario} onChange={escolher('publicoPrioritario')}>
          <option value="">Todos os públicos</option>
          {Object.entries(PUBLICO_PRIORITARIO).map(([codigo, texto]) => (
            <option key={codigo} value={codigo}>
              {texto}
            </option>
          ))}
        </FormField>
        <div className={styles.botoes}>
          <Button type="submit" ref={botaoBuscar} carregando={estado === 'carregando'}>
            {estado === 'carregando' ? 'Buscando...' : 'Buscar'}
          </Button>
          {aplicado && (
            <Button variant="secondary" onClick={limpar}>
              Limpar filtros
            </Button>
          )}
        </div>
      </form>
      <div>
        {/* W3C ARIA22: a região viva já está na página quando o texto entra: "Carregando...", o total ou a lista vazia */}
        <div ref={anuncio} role="status" className={styles.anuncio}>
          {anunciar()}
        </div>
        {/* RF-15 / CA-21: fixo e fora da região viva (a contagem acima já é anunciada); role="note" no lugar do "status" do Alert informativo */}
        {estado === 'pronto' && falaDeBeneficio(texto) && (
          <Alert tipo="informativo" role="note">
            {AVISO_BENEFICIO}
          </Alert>
        )}
        {/* RF-15 / CA-20: com um público escolhido (que não é o geral) e resultado, o link repete a busca com o público geral (a mesma operação de busca, sem `pagina`); fora da região viva */}
        {estado === 'pronto' && lista.totalElementos > 0 && publicoPrioritario && publicoPrioritario !== 'GERAL' && (
          <Link
            to={{ search: new URLSearchParams(Object.entries({ texto, categoriaId, publicoPrioritario: 'GERAL' }).filter(([, valor]) => valor)).toString() }}
            preventScrollReset
            onClick={() => (voltarAoBuscar.current = true)} // o link some com a nova busca: o foco que ele tinha volta a "Buscar" com a resposta
            className={styles.dicaGeral}
          >
            {DICA_GERAL}
          </Link>
        )}
        {estado === 'erro' && (
          <div ref={falha}>
            <ErroAoCarregar
              botao={tentarDeNovo}
              aoTentarDeNovo={() => {
                refazendo.current = true;
                setTentativa(tentativa + 1);
              }}
            />
          </div>
        )}
        {/* a lista anterior fica na tela enquanto a nova carrega: a página não pisca nem encolhe */}
        {lista && estado !== 'erro' && lista.conteudo.length > 0 && <TituloDaLista ref={tituloDaLista} rotulo="Resultados" pagina={pagina} totalPaginas={lista.totalPaginas} />}
        {lista && estado !== 'erro' && lista.conteudo.length > 0 && (
          <ul className={styles.lista}>
            {lista.conteudo.map((oportunidade) => (
              <li key={oportunidade.id}>
                <CartaoDeOportunidade oportunidade={oportunidade} linkDoTitulo={{ to: `/oportunidades/${oportunidade.id}`, state: { busca: search } }} />
              </li>
            ))}
          </ul>
        )}
        {/* fica montada enquanto a página carrega: o foco que ela põe no título da lista depende disso */}
        {lista && estado !== 'erro' && <Pagination pagina={pagina} totalPaginas={lista.totalPaginas} titulo={tituloDaLista} aoMudar={irParaPagina} />}
      </div>
    </div>
  );
}
