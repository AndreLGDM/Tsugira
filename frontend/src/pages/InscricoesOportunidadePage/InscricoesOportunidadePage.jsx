import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useParams, useSearchParams } from 'react-router';
import inscricaoService from '../../services/inscricaoService';
import Alert from '../../components/Alert/Alert';
import Button from '../../components/Button/Button';
import Card from '../../components/Card/Card';
import ErroAoCarregar from '../../components/ErroAoCarregar/ErroAoCarregar';
import Pagination from '../../components/Pagination/Pagination';
import TituloDaLista from '../../components/TituloDaLista/TituloDaLista';
import formatarData from '../../formatarData';
import { STATUS_INSCRICAO } from '../../textosDeLista';
import JanelaDeRecusa from './JanelaDeRecusa';
import styles from './InscricoesOportunidadePage.module.css';

const VAZIA = 'Ainda não há inscrições nesta oportunidade.';
const AVISO_DADOS = 'Nome, e-mail e mensagem são informados por quem se inscreve. O Tsugira não confirma o e-mail e nunca pede sua senha.';

// UC-19, UC-20, RF-23, RF-24: as inscrições de uma oportunidade da própria organização, da mais antiga para a mais recente; aceitar ou recusar não muda
// a ordem. O título da oportunidade vem no estado da navegação ("Ver inscrições" da lista), sem chamada nova à API. A página fica no endereço.
export default function InscricoesOportunidadePage() {
  const { id } = useParams();
  const { state } = useLocation();
  const [parametros, setParametros] = useSearchParams();
  const pagina = Math.max(1, Number.parseInt(parametros.get('pagina'), 10) || 1);
  const [dados, setDados] = useState(null); // { vagas, vagasPreenchidas, inscricoes }
  const [estado, setEstado] = useState('carregando'); // carregando | erro | recusado | pronto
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
    setParametros(nova > 1 ? { pagina: nova } : {}, { replace });
  }

  // RF-24 / CA-1, CA-2, RF-23 / CA-6: depois do 200, a lista (e as vagas) é pedida de novo na mesma página, e o foco vai para a linha. O erro volta
  // para quem chamou, que o mostra junto da linha ou dentro da janela.
  async function alterar(inscrito, status) {
    await inscricaoService.alterarStatus(inscrito.id, { status });
    await carregar(true);
    document.getElementById(`inscrito-${inscrito.id}`)?.focus();
  }

  async function aceitar(inscrito) {
    setErroDaLinha(null);
    setAlterando({ id: inscrito.id, status: 'ACEITA' });
    try {
      await alterar(inscrito, 'ACEITA');
    } catch (erro) {
      setErroDaLinha({ id: inscrito.id, texto: erro.message });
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
      <title>{nomeDaTela} · Tsugira</title>
      <p>
        <Link to="/minhas-oportunidades">Voltar para Minhas oportunidades</Link>
      </p>
      <h1 ref={h1} tabIndex="-1">
        {nomeDaTela}
      </h1>
      {!idValido && <Alert tipo="erro">Oportunidade não encontrada.</Alert>}
      {/* W3C ARIA22: a região viva já está na página quando o texto entra: "Carregando..." ou a lista vazia */}
      <div role="status">{estado === 'carregando' && !dados ? 'Carregando...' : estado === 'pronto' && lista.totalElementos === 0 && VAZIA}</div>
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
      {idValido && estado !== 'erro' && estado !== 'recusado' && dados && (
        <p className={styles.vagas}>
          {dados.vagasPreenchidas} de {dados.vagas} {dados.vagas === 1 ? 'vaga preenchida' : 'vagas preenchidas'}
        </p>
      )}
      {comInscritos && (
        <>
          <Alert tipo="informativo">{AVISO_DADOS}</Alert>
          <TituloDaLista ref={tituloDaLista} rotulo="Inscritos" pagina={pagina} totalPaginas={lista.totalPaginas} />
          <ul className={styles.lista}>
            {lista.conteudo.map((inscrito) => {
              const naLinha = alterando?.id === inscrito.id;
              return (
                <li key={inscrito.id} id={`inscrito-${inscrito.id}`} tabIndex="-1" className={styles.item}>
                  <Card>
                    <h2 className={styles.nome}>{inscrito.nome}</h2>
                    <p className={styles.texto}>{inscrito.email}</p>
                    <p className={styles.texto}>Inscrição feita em {formatarData(inscrito.criadoEm.slice(0, 10))}</p>
                    <p className={styles.texto}>
                      Status: <strong aria-live="polite">{STATUS_INSCRICAO[inscrito.status]}</strong>
                    </p>
                    {inscrito.mensagem && (
                      <>
                        <p className={styles.rotulo}>Mensagem</p>
                        <p className={styles.mensagem}>{inscrito.mensagem}</p>
                      </>
                    )}
                    {erroDaLinha?.id === inscrito.id && <Alert tipo="erro">{erroDaLinha.texto}</Alert>}
                    <div className={styles.acoes}>
                      {inscrito.status !== 'ACEITA' && (
                        <Button
                          aria-label={`Aceitar inscrição de ${inscrito.nome}`}
                          carregando={naLinha && alterando.status === 'ACEITA'}
                          disabled={naLinha}
                          onClick={() => aceitar(inscrito)}
                        >
                          Aceitar
                        </Button>
                      )}
                      {inscrito.status !== 'RECUSADA' && (
                        <Button variant="secondary" aria-label={`Recusar inscrição de ${inscrito.nome}`} disabled={naLinha} onClick={() => setJanela(inscrito)}>
                          Recusar
                        </Button>
                      )}
                    </div>
                  </Card>
                </li>
              );
            })}
          </ul>
        </>
      )}
      {janela && <JanelaDeRecusa inscrito={janela} aoRecusar={recusar} aoFechar={() => setJanela(null)} />}
      {/* fica montada enquanto a página carrega: o foco que ela põe no título da lista depende disso */}
      {lista && estado !== 'erro' && estado !== 'recusado' && <Pagination pagina={pagina} totalPaginas={lista.totalPaginas} aoMudar={irParaPagina} titulo={tituloDaLista} />}
    </div>
  );
}
