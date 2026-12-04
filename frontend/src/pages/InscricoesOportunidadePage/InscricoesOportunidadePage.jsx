import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useParams, useSearchParams } from 'react-router';
import inscricaoService from '../../services/inscricaoService';
import Alert from '../../components/Alert/Alert';
import ErroAoCarregar from '../../components/ErroAoCarregar/ErroAoCarregar';
import JanelaDeConfirmacao from '../../components/JanelaDeConfirmacao/JanelaDeConfirmacao';
import Pagination from '../../components/Pagination/Pagination';
import TituloDaLista from '../../components/TituloDaLista/TituloDaLista';
import InscritoNaLista from './InscritoNaLista';
import styles from './InscricoesOportunidadePage.module.css';

const VAZIA = 'Ainda não há inscrições nesta oportunidade.';
// RF-24 / CA-3: o 409 de vagas diz o que fazer; a API responde só a primeira frase
const SEM_VAGAS = 'Todas as vagas desta oportunidade já foram preenchidas. Para aceitar esta pessoa, recuse uma inscrição aceita ou aumente as vagas em Editar.';
const AVISO_DADOS = 'Nome, e-mail e mensagem são informados por quem se inscreve. O Tsugira não confirma o e-mail e nunca pede sua senha.';

// UC-19, UC-20, RF-23, RF-24: as inscrições de uma oportunidade da própria organização, da mais antiga para a mais recente; aceitar ou recusar não muda
// a ordem. O título da oportunidade vem no estado da navegação ("Ver inscrições" da lista), sem chamada nova à API. A página fica no endereço.
export default function InscricoesOportunidadePage() {
  const { id } = useParams();
  const { state } = useLocation();
  const [parametros, setParametros] = useSearchParams();
  const pagina = Math.max(1, Number.parseInt(parametros.get('pagina'), 10) || 1);
  const [dadosDaApi, setDados] = useState(null); // { vagas, vagasPreenchidas, inscricoes }
  const [situacao, setEstado] = useState('carregando'); // carregando | erro | recusado | pronto
  const [mensagemDoErro, setMensagemDoErro] = useState('');
  const [tentativa, setTentativa] = useState(0);
  const [alterando, setAlterando] = useState(null); // { id, status }: a linha cuja alteração está em andamento
  const [erroDaLinha, setErroDaLinha] = useState(null); // { id, texto }
  const [janela, setJanela] = useState(null); // o inscrito da janela de recusa
  const h1 = useRef(null);
  const tituloDaLista = useRef(null);
  const tentarDeNovo = useRef(null);
  const refazendo = useRef(false); // "Tentar de novo" foi acionado e a resposta ainda não chegou
  const pedido = useRef(0); // só a resposta do último pedido vale
  const nomeDaTela = state?.titulo ? `Inscrições em "${state.titulo}"` : 'Inscrições da oportunidade';
  const idValido = /^[0-9]+$/.test(id); // RS-17: o que não for número nunca chega à API
  // RS-17: com um id que não é número, nada do id anterior (lista, vagas, erro) fica na tela
  const estado = idValido ? situacao : 'invalido';
  const dados = idValido ? dadosDaApi : null;

  // RS-26: nenhum `sort` do cliente; `page` conta a partir de 0 na API. `silencioso`: refaz a lista depois de uma alteração, sem tirá-la da tela.
  function carregar(silencioso = false) {
    const meu = ++pedido.current;
    if (!silencioso) setEstado('carregando');
    return inscricaoService
      .listarPorOportunidade({ oportunidadeId: id, page: pagina - 1 })
      .then((resultado) => {
        if (meu !== pedido.current) return null;
        // RNF-10 / CA-12: o endereço além da última página vai à última, sem nova entrada no histórico
        if (resultado.inscricoes.conteudo.length === 0 && pagina > 1 && resultado.inscricoes.totalPaginas > 0) {
          setEstado('carregando');
          irParaPagina(resultado.inscricoes.totalPaginas, true);
          return resultado;
        }
        setDados(resultado);
        setEstado('pronto');
        return resultado;
      })
      .catch((erro) => {
        if (meu !== pedido.current) return null;
        // RF-23 / CA-4, CA-8: 403 e 404 não passam com nova tentativa; a mensagem da API explica
        setMensagemDoErro(erro.status === 403 || erro.status === 404 ? erro.message : '');
        setEstado(erro.status === 403 || erro.status === 404 ? 'recusado' : 'erro');
        return null;
      });
  }

  useEffect(() => {
    if (idValido) carregar();
  }, [id, pagina, tentativa]);

  // RNF-10 / CA-4: depois de "Tentar de novo" o botão some; quando a resposta chega, o foco vai ao título (ou ao novo "Tentar de novo", se falhou)
  useEffect(() => {
    if (estado === 'pronto' && refazendo.current) h1.current.focus();
    if (estado === 'erro' && refazendo.current) tentarDeNovo.current.focus();
    if (estado !== 'carregando') refazendo.current = false;
  }, [estado]);

  function irParaPagina(nova, replace = false) {
    setParametros(nova > 1 ? { pagina: nova } : {}, { replace, state }); // o título da oportunidade (estado da navegação) segue na troca de página
  }

  // RF-24 / CA-1, CA-2, RF-23 / CA-6: depois do 200, a lista (e as vagas) é pedida de novo na mesma página, e o foco vai para a linha. O erro volta
  // para quem chamou, que o mostra junto da linha ou dentro da janela. Se a recarga falha, o foco vai a "Tentar de novo" (efeito de `estado`).
  async function alterar(inscrito, status) {
    await inscricaoService.alterarStatus(inscrito.id, { status });
    refazendo.current = true;
    const recarregada = await carregar(true);
    if (!recarregada) return;
    refazendo.current = false;
    document.getElementById(`inscrito-${inscrito.id}`)?.focus();
  }

  async function aceitar(inscrito) {
    setErroDaLinha(null);
    setAlterando({ id: inscrito.id, status: 'ACEITA' });
    try {
      await alterar(inscrito, 'ACEITA');
    } catch (erro) {
      setErroDaLinha({ id: inscrito.id, texto: erro.status === 409 ? SEM_VAGAS : erro.message });
    } finally {
      setAlterando(null);
    }
  }

  async function recusar() {
    setErroDaLinha(null);
    await alterar(janela, 'RECUSADA');
    setJanela(null);
  }

  const lista = dados?.inscricoes;
  const comInscritos = estado !== 'erro' && estado !== 'recusado' && lista && lista.conteudo.length > 0;

  return (
    <div className={styles.pagina}>
      <title>{`${nomeDaTela} · Tsugira`}</title>
      <p>
        <Link to="/minhas-oportunidades">Voltar para Minhas oportunidades</Link>
      </p>
      <h1 ref={h1} tabIndex="-1">
        {nomeDaTela}
      </h1>
      {!idValido && <Alert tipo="erro">Oportunidade não encontrada.</Alert>}
      {estado === 'recusado' && <Alert tipo="erro">{mensagemDoErro}</Alert>}
      {estado === 'erro' && (
        <ErroAoCarregar
          botao={tentarDeNovo}
          aoTentarDeNovo={() => {
            refazendo.current = true;
            setTentativa(tentativa + 1);
          }}
        />
      )}
      {estado !== 'erro' && estado !== 'recusado' && dados && (
        <p className={styles.vagas}>
          {dados.vagasPreenchidas} de {dados.vagas} {dados.vagas === 1 ? 'vaga preenchida' : 'vagas preenchidas'}
        </p>
      )}
      {/* W3C ARIA22: a região viva já está na página quando o texto entra: "Carregando..." ou a lista vazia (depois das vagas preenchidas) */}
      <div role="status">{estado === 'carregando' && !dados ? 'Carregando...' : estado === 'pronto' && lista.totalElementos === 0 && VAZIA}</div>
      {comInscritos && (
        <>
          <Alert tipo="informativo">{AVISO_DADOS}</Alert>
          <TituloDaLista ref={tituloDaLista} rotulo="Inscritos" pagina={pagina} totalPaginas={lista.totalPaginas} />
          <ul className={styles.lista}>
            {lista.conteudo.map((inscrito) => (
              <InscritoNaLista
                key={inscrito.id}
                inscrito={inscrito}
                alterando={alterando?.id === inscrito.id ? alterando.status : null}
                erro={erroDaLinha?.id === inscrito.id ? erroDaLinha : null}
                aoAceitar={() => aceitar(inscrito)}
                aoRecusar={() => setJanela(inscrito)}
              />
            ))}
          </ul>
        </>
      )}
      {janela && (
        <JanelaDeConfirmacao
          titulo={`Recusar a inscrição de "${janela.nome}"?`}
          textoDoBotao="Recusar inscrição"
          textoDeVoltar="Cancelar"
          aoConfirmar={recusar}
          aoFechar={() => setJanela(null)}
        >
          <p>A pessoa verá que a inscrição não foi aceita. Você pode aceitá-la depois, se mudar de ideia.</p>
        </JanelaDeConfirmacao>
      )}
      {/* fica montada enquanto a página carrega: o foco que ela põe no título da lista depende disso */}
      {lista && estado !== 'erro' && estado !== 'recusado' && <Pagination pagina={pagina} totalPaginas={lista.totalPaginas} aoMudar={irParaPagina} titulo={tituloDaLista} desativada={Boolean(alterando)} />}
    </div>
  );
}
