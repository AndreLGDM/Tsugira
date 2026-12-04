import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router';
import organizacaoService from '../../services/organizacaoService';
import oportunidadeService from '../../services/oportunidadeService';
import Alert from '../../components/Alert/Alert';
import ErroAoCarregar from '../../components/ErroAoCarregar/ErroAoCarregar';
import JanelaDeRemocao from '../../components/JanelaDeRemocao/JanelaDeRemocao';
import LinkComoBotao from '../../components/LinkComoBotao/LinkComoBotao';
import Pagination from '../../components/Pagination/Pagination';
import TituloDaLista from '../../components/TituloDaLista/TituloDaLista';
import Toast from '../../components/Toast/Toast';
import { semConfirmacao } from '../../mensagens';
import OportunidadeNaLista from './OportunidadeNaLista';
import styles from './MinhasOportunidadesPage.module.css';

const VAZIA = 'Você ainda não publicou oportunidades.';
const EM_ANALISE = 'Sua organização está em análise. Depois que ela for aprovada, você poderá publicar e suas oportunidades aparecerão na busca. Acompanhe o resultado em'; // RF-12 / CA-6
const NAO_APROVADA = 'Suas oportunidades não aparecem na busca enquanto a organização não for aprovada. Veja o motivo em';

// UC-16, UC-18, RF-12, RF-14: a lista das oportunidades da própria organização (a da sessão; a rota não leva identificador, RS-11). A página
// fica no endereço (?pagina=2). O resultado de publicar, editar e remover aparece junto do cartão, que recebe o foco.
export default function MinhasOportunidadesPage() {
  const [parametros, setParametros] = useSearchParams();
  const { pathname, search, state } = useLocation();
  const navigate = useNavigate();
  const pagina = Math.max(1, Number.parseInt(parametros.get('pagina'), 10) || 1);
  const [lista, setLista] = useState(null); // a página de resultados da API
  const [estado, setEstado] = useState('carregando'); // carregando | erro | pronto
  const [tentativa, setTentativa] = useState(0);
  const [statusDaOrganizacao, setStatusDaOrganizacao] = useState(null);
  const [janela, setJanela] = useState(null); // a oportunidade da janela de remoção
  // RF-11 / CA-17, RF-13 / CA-10: a tela de publicar e a de editar chegam com a mensagem e o id da oportunidade no estado da navegação
  const [aviso, setAviso] = useState(state?.mensagem ? { depoisDe: state.oportunidadeId, antes: true, texto: state.mensagem } : null); // `depoisDe`: id do cartão, 'ultimo' ou null (acima da lista); `antes`: o aviso vai acima do cartão
  const [foco, setFoco] = useState(state?.mensagem ? state.oportunidadeId : null); // id do cartão, 'ultimo', 'titulo' ou 'tentar'
  const h1 = useRef(null);
  const tituloDaLista = useRef(null);
  const tentarDeNovo = useRef(null);
  const refazendo = useRef(false); // "Tentar de novo" foi acionado e a resposta ainda não chegou
  const pedido = useRef(0); // só a resposta do último pedido vale

  // a mensagem vale uma vez: recarregar a tela não a mostra de novo
  useEffect(() => {
    if (state?.mensagem) navigate(`${pathname}${search}`, { replace: true, state: null });
  }, []);

  // shortcut: se a consulta do status falhar, a lista segue como de organização aprovada; quem barra a edição é a API (403).
  useEffect(() => {
    organizacaoService.buscarMinha().then(({ status }) => setStatusDaOrganizacao(status), () => {});
  }, []);

  // RS-26: nenhum `sort` do cliente; `page` conta a partir de 0 na API; o tamanho é o padrão da API. `silencioso`: refaz a lista depois de uma
  // ação, sem tirá-la da tela. Devolve a página, ou null se a chamada falhou.
  function carregar(silencioso = false) {
    const meu = ++pedido.current;
    if (!silencioso) setEstado('carregando');
    return organizacaoService
      .listarMinhasOportunidades({ page: pagina - 1 })
      .then((resultado) => {
        if (meu !== pedido.current) return null;
        // RNF-10 / CA-12: a página deixou de existir (último cartão dela removido, ou endereço além da última): vai à última, sem nova entrada no histórico
        if (resultado.conteudo.length === 0 && pagina > 1 && resultado.totalPaginas > 0) {
          setEstado('carregando'); // a lista velha sai da tela, e o foco espera a página nova
          irParaPagina(resultado.totalPaginas, true);
          return resultado;
        }
        setLista(resultado);
        setEstado('pronto');
        return resultado;
      })
      .catch(() => {
        if (meu === pedido.current) setEstado('erro');
        return null;
      });
  }

  useEffect(() => {
    carregar();
  }, [pagina, tentativa]);

  // RNF-10 / CA-4: depois de "Tentar de novo" o botão some; quando a resposta chega, o foco vai ao título (ou ao novo "Tentar de novo", se falhou)
  useEffect(() => {
    if (estado === 'pronto' && refazendo.current) h1.current.focus();
    if (estado === 'erro' && refazendo.current) tentarDeNovo.current.focus();
    if (estado !== 'carregando') refazendo.current = false;
  }, [estado]);

  // RNF-10 / CA-4: o foco vai ao alvo quando a página dele já está na tela (a lista da página pedida), em vez de cair no body.
  // Alvo que não está na página (outra página, ou a lista vazia) leva o foco ao título.
  useEffect(() => {
    if (foco === null) return;
    if (foco === 'tentar') {
      if (estado !== 'erro') return;
      tentarDeNovo.current.focus();
    } else {
      if (estado !== 'pronto' || lista.pagina !== pagina - 1) return;
      const id = foco === 'ultimo' ? lista.conteudo.at(-1)?.id : foco;
      const cartao = document.getElementById(`oportunidade-${id}`);
      (cartao ?? h1.current).focus();
      // RNF-10 / CA-15: o item leva o aviso junto. Aviso antes do cartão: o topo do item vai ao alto da tela (a 360 px o cartão é mais alto que
      // ela, e assim o aviso não fica de fora). Aviso depois (último cartão removido): o fim do item vai ao pé da tela, pelo mesmo motivo.
      cartao?.scrollIntoView?.({ block: aviso?.antes ? 'start' : 'end' });
    }
    setFoco(null);
  }, [foco, estado, lista, pagina]);

  function irParaPagina(nova, replace = false) {
    setParametros(nova > 1 ? { pagina: nova } : {}, { replace });
  }

  // RF-14 / CA-1, CA-7: depois do 204, a lista é pedida de novo; o aviso fica no lugar do cartão (depois do anterior) e o foco vai ao seguinte,
  // ou ao anterior se era o último. A janela fecha antes de o foco ir ao resultado; o erro volta para a janela, que sabe mostrá-lo.
  async function remover() {
    const { id, titulo } = janela;
    try {
      await oportunidadeService.remover(id);
    } catch (erro) {
      if (semConfirmacao(erro)) carregar(true); // RNF-10 / CA-16: confere o que o servidor gravou
      throw erro;
    }
    const antes = lista.conteudo.map((o) => o.id);
    const recarregada = await carregar(true);
    const depois = (recarregada?.conteudo ?? []).map((o) => o.id);
    const posicao = antes.indexOf(id);
    const anterior = antes.slice(0, posicao).reverse().find((outro) => depois.includes(outro));
    const seguinte = antes.slice(posicao + 1).find((outro) => depois.includes(outro));
    const sumiuAPagina = recarregada?.conteudo.length === 0 && pagina > 1 && recarregada.totalPaginas > 0;
    setJanela(null);
    // o aviso fica no lugar do cartão removido: acima do que recebe o foco (o seguinte) ou, se era o último, abaixo do anterior
    setAviso({ depoisDe: sumiuAPagina ? 'ultimo' : (seguinte ?? anterior ?? null), antes: !sumiuAPagina && Boolean(seguinte), texto: `Oportunidade "${titulo}" removida.` });
    setFoco(!recarregada ? 'tentar' : sumiuAPagina ? 'ultimo' : (seguinte ?? anterior ?? 'titulo'));
  }

  const semAprovacao = statusDaOrganizacao !== null && statusDaOrganizacao !== 'APROVADA';
  const idDoUltimo = lista?.conteudo.at(-1)?.id;
  const depoisDe = aviso?.depoisDe === 'ultimo' ? idDoUltimo : aviso?.depoisDe;
  const avisoNaLista = aviso && lista?.conteudo.some((o) => o.id === depoisDe);

  return (
    <div className={styles.pagina}>
      <title>Minhas oportunidades · Tsugira</title>
      <h1 ref={h1} tabIndex="-1">
        Minhas oportunidades
      </h1>
      <div className={styles.nova}>
        <LinkComoBotao to="/minhas-oportunidades/nova">Nova oportunidade</LinkComoBotao>
      </div>
      {/* RF-12 / CA-6: a organização sem aprovação não tem oportunidade na busca; o texto orienta o próximo passo, por isso é fixo */}
      {semAprovacao && (
        <Alert tipo="informativo">
          {statusDaOrganizacao === 'PENDENTE' ? EM_ANALISE : NAO_APROVADA} <Link to="/minha-organizacao">Minha organização</Link>.
        </Alert>
      )}
      {aviso && !avisoNaLista && estado !== 'carregando' && ( // o aviso espera a lista: ele fica no lugar do cartão, não acima dela
        <Toast noLugar aoFechar={() => setAviso(null)}>
          {aviso.texto}
        </Toast>
      )}
      {/* W3C ARIA22: a região viva já está na página quando o texto entra: "Carregando..." ou a lista vazia */}
      <div role="status">{estado === 'carregando' ? 'Carregando...' : estado === 'pronto' && lista.totalElementos === 0 && VAZIA}</div>
      {estado === 'erro' && (
        <ErroAoCarregar
          botao={tentarDeNovo}
          aoTentarDeNovo={() => {
            refazendo.current = true;
            setTentativa(tentativa + 1);
          }}
        />
      )}
      {lista && estado !== 'erro' && lista.conteudo.length > 0 && <TituloDaLista ref={tituloDaLista} rotulo="Oportunidades" pagina={pagina} totalPaginas={lista.totalPaginas} />}
      {estado === 'pronto' && lista.conteudo.length > 0 && (
        <ul className={styles.lista}>
          {lista.conteudo.map((oportunidade) => (
            <OportunidadeNaLista
              key={oportunidade.id}
              oportunidade={oportunidade}
              podeEditar={!semAprovacao}
              origem={search}
              aviso={avisoNaLista && depoisDe === oportunidade.id ? aviso.texto : undefined}
              avisoAntes={aviso?.antes}
              fecharAviso={() => setAviso(null)}
              aoRemover={() => setJanela(oportunidade)}
            />
          ))}
        </ul>
      )}
      {janela && (
        <JanelaDeRemocao
          oportunidade={janela}
          aoRemover={remover}
          aoFechar={(recarregar) => {
            setJanela(null);
            if (recarregar) carregar(true); // 404: a oportunidade já não existe, a lista é recarregada
          }}
        />
      )}
      {/* fica montada enquanto a página carrega: o foco que ela põe no título da lista depende disso */}
      {lista && estado !== 'erro' && <Pagination pagina={pagina} totalPaginas={lista.totalPaginas} aoMudar={irParaPagina} titulo={tituloDaLista} />}
    </div>
  );
}
