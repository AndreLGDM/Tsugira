import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router';
import { useSessao } from '../../SessaoProvider';
import inscricaoService from '../../services/inscricaoService';
import Alert from '../../components/Alert/Alert';
import ErroAoCarregar from '../../components/ErroAoCarregar/ErroAoCarregar';
import JanelaDeConfirmacao from '../../components/JanelaDeConfirmacao/JanelaDeConfirmacao';
import LinkComoBotao from '../../components/LinkComoBotao/LinkComoBotao';
import Pagination from '../../components/Pagination/Pagination';
import TituloDaLista from '../../components/TituloDaLista/TituloDaLista';
import Toast from '../../components/Toast/Toast';
import { semConfirmacao } from '../../mensagens';
import useTituloDoFormulario from '../../useTituloDoFormulario';
import InscricaoNaLista from './InscricaoNaLista';
import styles from './MinhasInscricoesPage.module.css';

const VAZIA = 'Você ainda não se inscreveu em nenhuma oportunidade.';
// RF-20 / CA-5: o aviso de gratuidade aparece uma vez, no topo da lista, e não em cada inscrição aceita
const GRATUITA = 'A participação é gratuita. Desconfie de quem pedir pagamento, senha ou foto de documento.';

// UC-22, UC-23, UC-24, RF-20 a RF-22: as inscrições da própria pessoa (a da sessão; a rota não leva identificador, RS-11), da mais recente para a
// mais antiga. A página fica no endereço (?pagina=2). O resultado de salvar a mensagem e de cancelar aparece junto da inscrição.
export default function MinhasInscricoesPage() {
  const [parametros, setParametros] = useSearchParams();
  const { search } = useLocation();
  const { usuario } = useSessao();
  const pagina = Math.max(1, Number.parseInt(parametros.get('pagina'), 10) || 1);
  const [lista, setLista] = useState(null); // a página de resultados da API
  const [estado, setEstado] = useState('carregando'); // carregando | erro | pronto
  const [tentativa, setTentativa] = useState(0);
  const [janela, setJanela] = useState(null); // a inscrição da janela de cancelamento
  const [aviso, setAviso] = useState(null); // { depoisDe, antes, texto }: `depoisDe` é o id da inscrição ou null (junto do título da lista)
  const [erros, setErros] = useState({}); // o erro do campo de mensagem de cada inscrição aberta para edição, por id: põe "Erro: " na aba
  const [titulo, recusar] = useTituloDoFormulario('Minhas inscrições', erros);
  const mudarErro = useCallback((id, erro) => setErros((atuais) => ({ ...atuais, [id]: erro })), []);
  const [foco, setFoco] = useState(null); // id da inscrição, 'titulo' ou 'tentar'
  const h1 = useRef(null);
  const tituloDaLista = useRef(null);
  const tentarDeNovo = useRef(null);
  const refazendo = useRef(false); // "Tentar de novo" foi acionado e a resposta ainda não chegou
  const pedido = useRef(0); // só a resposta do último pedido vale
  const semConfirmar = useRef(null); // id da inscrição cuja tentativa de cancelar terminou sem confirmação (RF-22 / CA-8)

  // RS-26: nenhum `sort` do cliente; `page` conta a partir de 0 na API; o tamanho é o padrão da API. `silencioso`: refaz a lista depois de uma
  // ação, sem tirá-la da tela. Devolve a página, ou null se a chamada falhou.
  function carregar(silencioso = false) {
    const meu = ++pedido.current;
    if (!silencioso) setEstado('carregando');
    return inscricaoService
      .listarMinhas({ page: pagina - 1 })
      .then((resultado) => {
        if (meu !== pedido.current) return null;
        // RNF-10 / CA-12: a página deixou de existir (última inscrição dela cancelada, ou endereço além da última): vai à última, sem nova entrada no histórico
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

  // RNF-10 / CA-4: o foco vai ao alvo quando a página dele já está na tela. "titulo" é o título da lista (ou o h1, se a lista ficou vazia).
  useEffect(() => {
    if (foco === null) return;
    if (foco === 'tentar') {
      if (estado !== 'erro') return;
      tentarDeNovo.current.focus();
    } else {
      if (estado !== 'pronto' || lista.pagina !== pagina - 1) return;
      const alvo = foco === 'titulo' ? null : document.getElementById(`inscricao-${foco}`);
      (alvo ?? tituloDaLista.current ?? h1.current).focus();
      // RNF-10 / CA-15: o aviso vai junto da inscrição; o topo dela vai ao alto da tela, para o aviso não ficar de fora a 360 px
      alvo?.scrollIntoView?.({ block: 'start' });
    }
    setFoco(null);
  }, [foco, estado, lista, pagina]);

  function irParaPagina(nova, replace = false) {
    setParametros(nova > 1 ? { pagina: nova } : {}, { replace });
  }

  // RF-22 / CA-1, CA-7, CA-8: depois do 204, a lista é pedida de novo; "Inscrição cancelada." fica onde a inscrição estava (acima da seguinte, que
  // recebe o foco); sem seguinte, o foco vai ao título da lista. O 404 que vem depois de uma tentativa sem confirmação é sucesso: o primeiro
  // pedido já tinha cancelado. O erro volta para a janela, que sabe mostrá-lo.
  async function cancelar() {
    const { id } = janela;
    try {
      await inscricaoService.cancelar(id);
    } catch (erro) {
      if (erro.status !== 404 || semConfirmar.current !== id) {
        if (semConfirmacao(erro)) semConfirmar.current = id;
        throw erro;
      }
    }
    semConfirmar.current = null;
    const antes = lista.conteudo.map((i) => i.id);
    const recarregada = await carregar(true);
    const depois = (recarregada?.conteudo ?? []).map((i) => i.id);
    const posicao = antes.indexOf(id);
    const anterior = antes.slice(0, posicao).reverse().find((outra) => depois.includes(outra));
    const seguinte = antes.slice(posicao + 1).find((outra) => depois.includes(outra));
    const sumiuAPagina = recarregada?.conteudo.length === 0 && pagina > 1 && recarregada.totalPaginas > 0;
    setJanela(null);
    // RF-22 / CA-7: sem a página (foi à última), o aviso fica junto do título da lista, antes dela
    setAviso({ depoisDe: sumiuAPagina ? null : (seguinte ?? anterior ?? null), antes: !sumiuAPagina && Boolean(seguinte), texto: 'Inscrição cancelada.' });
    setFoco(!recarregada ? 'tentar' : (sumiuAPagina ? 'titulo' : (seguinte ?? 'titulo')));
  }

  // RF-21 / CA-7: a resposta da API troca a inscrição na lista, sem pedir a lista de novo
  function salvou(nova) {
    setLista((atual) => ({ ...atual, conteudo: atual.conteudo.map((i) => (i.id === nova.id ? nova : i)) }));
    setAviso({ depoisDe: nova.id, antes: false, texto: 'Mensagem salva.' });
  }

  const depoisDe = aviso?.depoisDe;
  const avisoNaLista = aviso && lista?.conteudo.some((i) => i.id === depoisDe);
  const comInscricoes = lista && estado !== 'erro' && lista.conteudo.length > 0;
  // o aviso que não cabe numa inscrição espera a lista: fica junto do título dela, ou, sem lista, logo abaixo do h1
  const avisoNoTopo = aviso && !avisoNaLista && estado !== 'carregando' && (
    <Toast noLugar aoFechar={() => setAviso(null)}>
      {aviso.texto}
    </Toast>
  );

  return (
    <div className={styles.pagina}>
      <title>{titulo}</title>
      <h1 ref={h1} tabIndex="-1">
        Minhas inscrições
      </h1>
      {!comInscricoes && avisoNoTopo}
      {/* W3C ARIA22: a região viva já está na página quando o texto entra: "Carregando..." ou a lista vazia */}
      <div role="status">{estado === 'carregando' && !lista ? 'Carregando...' : estado === 'pronto' && lista.totalElementos === 0 && VAZIA}</div>
      {estado === 'pronto' && lista.totalElementos === 0 && (
        <p>
          <LinkComoBotao to="/oportunidades">Buscar oportunidades</LinkComoBotao>
        </p>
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
      {comInscricoes && (
        <>
          <Alert tipo="informativo">{GRATUITA}</Alert>
          <TituloDaLista ref={tituloDaLista} rotulo="Inscrições" pagina={pagina} totalPaginas={lista.totalPaginas} />
          {avisoNoTopo}
          <ul className={styles.lista}>
            {lista.conteudo.map((inscricao) => (
              <InscricaoNaLista
                key={inscricao.id}
                inscricao={inscricao}
                email={usuario.email}
                origem={search}
                aviso={avisoNaLista && depoisDe === inscricao.id ? aviso.texto : undefined}
                avisoAntes={aviso?.antes}
                fecharAviso={() => setAviso(null)}
                aoCancelar={() => setJanela(inscricao)}
                aoSalvar={salvou}
                aoMudarErro={mudarErro}
                aoRecusar={recusar}
              />
            ))}
          </ul>
        </>
      )}
      {janela && (
        <JanelaDeConfirmacao
          titulo={`Cancelar a inscrição em "${janela.oportunidadeTitulo}"?`}
          textoDoBotao="Cancelar inscrição"
          textoDeVoltar="Voltar"
          aoConfirmar={cancelar}
          aoFechar={() => setJanela(null)}
        >
          <p>Se sua inscrição já foi aceita, você perde a vaga.</p>
          <p>A organização deixa de ver seu nome, seu e-mail e sua mensagem.</p>
          <p>Não dá para desfazer. Enquanto as inscrições estiverem abertas, você pode se inscrever de novo.</p>
        </JanelaDeConfirmacao>
      )}
      {/* fica montada enquanto a página carrega: o foco que ela põe no título da lista depende disso */}
      {lista && estado !== 'erro' && <Pagination pagina={pagina} totalPaginas={lista.totalPaginas} aoMudar={irParaPagina} titulo={tituloDaLista} />}
    </div>
  );
}
