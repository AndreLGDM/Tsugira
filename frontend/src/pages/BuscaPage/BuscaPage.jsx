import { useEffect, useRef, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router';
import categoriaService from '../../services/categoriaService';
import oportunidadeService from '../../services/oportunidadeService';
import Button from '../../components/Button/Button';
import CartaoDeOportunidade from '../../components/CartaoDeOportunidade/CartaoDeOportunidade';
import ErroAoCarregar from '../../components/ErroAoCarregar/ErroAoCarregar';
import FormField from '../../components/FormField/FormField';
import Pagination from '../../components/Pagination/Pagination';
import TituloDaLista from '../../components/TituloDaLista/TituloDaLista';
import { PUBLICO_PRIORITARIO } from '../../textosDeLista';
import CampoDeCidade from './CampoDeCidade';
import styles from './BuscaPage.module.css';

const VAZIA = 'Nenhuma oportunidade encontrada. Tente mudar os filtros.';
const SEM_OPORTUNIDADES = 'Ainda não há oportunidades abertas. Volte mais tarde.';
const TEXTO_INVALIDO = 'O texto da busca deve ter de 2 a 80 caracteres.';
const CIDADE_CURTA = 'A cidade precisa ter pelo menos 2 letras. Digite mais letras ou apague o campo.';

// RF-15 / CA-13: valor inválido no endereço é ignorado, sem mensagem: a busca é feita sem esse filtro.
function filtrosDoEndereco(parametros) {
  const texto = (parametros.get('texto') ?? '').trim();
  const cidade = (parametros.get('cidade') ?? '').trim();
  const categoriaId = parametros.get('categoriaId') ?? '';
  const publico = parametros.get('publicoPrioritario') ?? '';
  return {
    texto: texto.length >= 2 && texto.length <= 80 ? texto : '',
    cidade: cidade.length >= 2 && cidade.length <= 80 ? cidade : '',
    categoriaId: /^\d+$/.test(categoriaId) ? categoriaId : '',
    publicoPrioritario: Object.hasOwn(PUBLICO_PRIORITARIO, publico) ? publico : '',
  };
}

// UC-10, RF-15, RF-17, RNF-10 / CA-12: a busca pública. Os filtros e a página ficam no endereço (?texto=&cidade=&categoriaId=&publicoPrioritario=&pagina=),
// e é ele que manda: voltar do detalhe, recarregar ou abrir em outra aba traz a mesma busca. Os campos do formulário guardam o que a pessoa
// ainda não aplicou (o texto e a cidade só valem ao aplicar, ver `aplicar`).
export default function BuscaPage() {
  const [parametros, setParametros] = useSearchParams();
  const { search } = useLocation();
  const { texto, cidade, categoriaId, publicoPrioritario } = filtrosDoEndereco(parametros);
  const pagina = Math.max(1, Number.parseInt(parametros.get('pagina'), 10) || 1);
  const [campos, setCampos] = useState({ texto, cidade, categoriaId, publicoPrioritario }); // o formulário
  const [erroDoTexto, setErroDoTexto] = useState();
  const [erroDaCidade, setErroDaCidade] = useState();
  const [categorias, setCategorias] = useState([]);
  const [lista, setLista] = useState(null); // a página de resultados da API
  const [estado, setEstado] = useState('carregando'); // carregando | erro | pronto
  const [tentativa, setTentativa] = useState(0);
  const pedido = useRef(0); // só a resposta do último pedido vale
  const campoDeTexto = useRef(null);
  const campoDeCidade = useRef(null);
  const anuncio = useRef(null);
  const tentarDeNovo = useRef(null);
  const botaoBuscar = useRef(null);
  const tituloDaLista = useRef(null);
  const rolarAoChegar = useRef(false); // a pessoa agiu e espera ver o resultado: a rolagem só vem com a resposta
  const refazendo = useRef(false); // "Tentar de novo" foi acionado e a resposta ainda não chegou
  const aplicado = Boolean(texto || cidade || categoriaId || publicoPrioritario);

  // O endereço mudou (voltar do navegador, "Limpar filtros"): o formulário o acompanha. Trocar de página não mexe no que está digitado.
  useEffect(() => {
    setCampos({ texto, cidade, categoriaId, publicoPrioritario });
    setErroDoTexto(undefined);
    setErroDaCidade(undefined);
  }, [texto, cidade, categoriaId, publicoPrioritario]);

  useEffect(() => {
    categoriaService.listar().then(setCategorias, () => {}); // sem a lista, o filtro de categoria fica só com "Todas"
  }, []);

  // RS-26: nenhum `sort` do cliente; `page` conta a partir de 0 na API; o tamanho é o padrão da API.
  useEffect(() => {
    const meu = ++pedido.current;
    setEstado('carregando');
    oportunidadeService
      .buscar({ ...(texto && { texto }), ...(cidade && { cidade }), ...(categoriaId && { categoriaId }), ...(publicoPrioritario && { publicoPrioritario }), page: pagina - 1 })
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
  }, [texto, cidade, categoriaId, publicoPrioritario, pagina, tentativa]);

  // RNF-10 / CA-4: depois de "Tentar de novo" o botão some; quando a resposta chega, o foco vai ao botão "Buscar" (ou ao novo "Tentar de novo")
  // RNF-10 / CA-12: a rolagem até a linha do total espera a resposta, com a lista nova já na tela
  useEffect(() => {
    if (estado === 'erro' && refazendo.current) tentarDeNovo.current.focus();
    if (estado === 'pronto' && refazendo.current) botaoBuscar.current.focus();
    if (estado === 'pronto' && rolarAoChegar.current) anuncio.current.scrollIntoView?.({ block: 'start' });
    if (estado !== 'carregando') {
      refazendo.current = false;
      rolarAoChegar.current = false;
    }
  }, [estado]);

  function irParaPagina(nova, replace = false) {
    const atuais = Object.fromEntries(parametros);
    delete atuais.pagina;
    setParametros(nova > 1 ? { ...atuais, pagina: nova } : atuais, { replace, preventScrollReset: true });
  }

  // RF-15 / CA-10, CA-11, CA-15: aplica os filtros no endereço, sem `pagina` (volta à página 1). O texto e a cidade perdem os espaços das pontas; com
  // o texto fora de 2 a 80 caracteres ou a cidade com uma só letra, a tela mostra a mensagem junto ao campo, leva o foco ao primeiro inválido, não
  // busca e não muda o endereço. `rolar`: abaixo de 768 px, "Buscar", Enter e sugestão levam ao resultado.
  function aplicar(novos, rolar = false) {
    const aparados = { ...novos, texto: novos.texto.trim(), cidade: novos.cidade.trim() };
    const textoInvalido = aparados.texto.length === 1 || aparados.texto.length > 80;
    const cidadeInvalida = aparados.cidade.length === 1;
    setErroDoTexto(textoInvalido ? TEXTO_INVALIDO : undefined);
    setErroDaCidade(cidadeInvalida ? CIDADE_CURTA : undefined);
    if (textoInvalido || cidadeInvalida) {
      setCampos(novos); // a escolha de categoria ou público continua marcada e vale na próxima aplicação válida
      (textoInvalido ? campoDeTexto : campoDeCidade).current.focus();
      return;
    }
    setCampos(aparados);
    const novoEndereco = new URLSearchParams(Object.entries(aparados).filter(([, valor]) => valor));
    // sem mudar o endereço não há nova busca, e a rolagem ficaria pendente para a próxima
    rolarAoChegar.current = rolar && novoEndereco.toString() !== parametros.toString() && Boolean(window.matchMedia?.('(max-width: 767px)').matches);
    setParametros(novoEndereco, { preventScrollReset: true }); // RNF-10 / CA-12: a página fica parada até a resposta; a rolagem até o total vem depois dela
  }

  const mudarTexto = (valor) => {
    setCampos({ ...campos, texto: valor });
    setErroDoTexto(undefined); // a mensagem some quando a pessoa volta a digitar
  };
  const mudarCidade = (texto) => {
    setCampos({ ...campos, cidade: texto });
    setErroDaCidade(undefined); // a mensagem some quando a pessoa volta a digitar
  };
  const escolher = (nome) => ({ target }) => aplicar({ ...campos, [nome]: target.value });
  const limpar = () => {
    aplicar({ texto: '', cidade: '', categoriaId: '', publicoPrioritario: '' });
    campoDeTexto.current.focus(); // o botão que foi clicado some com a nova busca; o foco não pode ir parar no body
  };

  // RF-15 / CA-5, CA-9: com a lista vazia, o "Limpar filtros" fica só abaixo da mensagem
  const listaVazia = lista?.totalElementos === 0 && estado !== 'erro';

  const anunciar = () =>
    estado === 'carregando'
      ? 'Carregando...'
      : estado === 'pronto' && (lista.totalElementos === 0 ? (aplicado ? VAZIA : SEM_OPORTUNIDADES) : `${lista.totalElementos} ${lista.totalElementos === 1 ? 'oportunidade encontrada' : 'oportunidades encontradas'}.`);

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
          autoComplete="off"
          enterKeyHint="search"
          value={campos.texto}
          onChange={({ target }) => mudarTexto(target.value)}
          erro={erroDoTexto}
        />
        <CampoDeCidade valor={campos.cidade} aoMudar={mudarCidade} aoEscolher={(nome) => aplicar({ ...campos, cidade: nome }, true)} erro={erroDaCidade} campo={campoDeCidade} />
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
          <Button type="submit" ref={botaoBuscar}>
            Buscar
          </Button>
          {aplicado && !listaVazia && (
            <Button variant="secondary" onClick={limpar}>
              Limpar filtros
            </Button>
          )}
        </div>
      </form>
      {/* W3C ARIA22: a região viva já está na página quando o texto entra: "Carregando...", o total ou a lista vazia */}
      <div ref={anuncio} role="status" className={styles.anuncio}>
        {anunciar()}
      </div>
      {listaVazia && aplicado && (
        <Button variant="secondary" onClick={limpar}>
          Limpar filtros
        </Button>
      )}
      {estado === 'erro' && (
        <ErroAoCarregar
          botao={tentarDeNovo}
          aoTentarDeNovo={() => {
            refazendo.current = true;
            setTentativa(tentativa + 1);
          }}
        />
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
      {lista && estado !== 'erro' && (
        <Pagination
          pagina={pagina}
          totalPaginas={lista.totalPaginas}
          titulo={tituloDaLista}
          aoMudar={irParaPagina}
        />
      )}
    </div>
  );
}
