import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router';
import organizacaoService from '../../services/organizacaoService';
import Alert from '../../components/Alert/Alert';
import ErroAoCarregar from '../../components/ErroAoCarregar/ErroAoCarregar';
import formatarData from '../../formatarData';
import { CONFERENCIA_APROVACAO, STATUS_ORGANIZACAO } from '../../textosDeLista';
import layout from '../../styles/pagina-formulario.module.css';
import styles from './HistoricoOrganizacaoPage.module.css';

const VOLTAR = <Link to="/admin/organizacoes">Voltar para Organizações</Link>;

// Dados da organização como estavam na decisão: texto puro, e o link nunca é clicável (é registro, não navegação; RF-08 / CA-24).
function DadosAnalisados({ decisao }) {
  return (
    <section>
      <h3 className={styles.subtitulo}>Dados analisados</h3>
      <dl className={styles.dados}>
        <dt>Nome</dt>
        <dd>{decisao.nome}</dd>
        <dt>Descrição</dt>
        <dd>{decisao.descricao}</dd>
        <dt>Local</dt>
        <dd>
          {decisao.cidade}, {decisao.uf}
        </dd>
        <dt>Link</dt>
        <dd>{decisao.link ?? 'Sem link'}</dd>
      </dl>
    </section>
  );
}

// UC-43, RF-08 / CA-17, CA-18, CA-24: o histórico de decisões de uma organização, só leitura, para o ADMIN.
export default function HistoricoOrganizacaoPage() {
  const { id } = useParams();
  const { state } = useLocation();
  const [estado, setEstado] = useState('carregando'); // carregando | erro | naoEncontrada | pronto
  const [decisoes, setDecisoes] = useState([]); // só leitura e sem id na resposta (RS-22): a posição identifica cada item
  const [tentativa, setTentativa] = useState(0);
  const h1 = useRef(null);
  const refazendo = useRef(false); // "Tentar de novo" foi acionado e a resposta ainda não chegou
  const tentarDeNovo = useRef(null);

  useEffect(() => {
    let ativo = true;
    setEstado('carregando');
    organizacaoService
      .listarDecisoes(id)
      .then((lista) => {
        if (!ativo) return;
        setDecisoes(lista);
        setEstado('pronto');
      })
      // 404, e o 400 do id que não é número, são a organização que não existe; o resto, falha de carga
      .catch((erro) => ativo && setEstado(erro.status === 404 || erro.status === 400 ? 'naoEncontrada' : 'erro'));
    return () => {
      ativo = false;
    };
  }, [id, tentativa]);

  // RNF-10 / CA-4: depois de "Tentar de novo" o botão some; o foco vai ao título (ou ao novo "Tentar de novo") em vez de cair no body
  useEffect(() => {
    if (estado === 'pronto' && refazendo.current) h1.current.focus();
    if (estado === 'erro' && refazendo.current) tentarDeNovo.current.focus();
    if (estado !== 'carregando') refazendo.current = false;
  }, [estado]);

  return (
    <div className={layout.pagina}>
      <title>Histórico de decisões · Tsugira</title>
      <h1 ref={h1} tabIndex="-1">
        Histórico de decisões
      </h1>
      {state?.nome && <p className={styles.nome}>{state.nome}</p>}
      {/* RF-08 / CA-25: o status vem no estado da navegação, como o nome (RS-33); a lista só mostra "Rejeitada" e "Ver histórico" */}
      {state?.status === 'REJEITADA' && <p>Ela volta para análise se a organização corrigir os dados.</p>}
      {/* W3C ARIA22: a região viva já está na página quando o texto entra */}
      <div role="status">{estado === 'carregando' && 'Carregando...'}</div>
      {estado === 'erro' && (
        <ErroAoCarregar
          botao={tentarDeNovo}
          aoTentarDeNovo={() => {
            refazendo.current = true;
            setTentativa(tentativa + 1);
          }}
        />
      )}
      {estado === 'naoEncontrada' && <Alert tipo="erro">Organização não encontrada.</Alert>}
      {estado === 'pronto' && decisoes.length === 0 && <p>Nenhuma decisão registrada ainda.</p>}
      {estado === 'pronto' && decisoes.length > 0 && (
        <ol className={styles.lista}>
          {decisoes.map((decisao, posicao) => (
            <li key={posicao} className={styles.decisao}>
              <h2 className={styles.titulo}>
                {STATUS_ORGANIZACAO[decisao.decisao]} em {formatarData(decisao.decididoEm)}, por {decisao.autorNome}
              </h2>
              {decisao.conferencias.length > 0 && (
                <ul>
                  {Object.entries(CONFERENCIA_APROVACAO)
                    .filter(([codigo]) => decisao.conferencias.includes(codigo))
                    .map(([codigo, texto]) => (
                      <li key={codigo}>{texto}</li>
                    ))}
                </ul>
              )}
              {decisao.observacao && <p className={styles.texto}>{decisao.observacao}</p>}
              {decisao.motivo && (
                <p className={styles.texto}>
                  <strong>Motivo:</strong> {decisao.motivo}
                </p>
              )}
              {decisao.nome && <DadosAnalisados decisao={decisao} />}
            </li>
          ))}
        </ol>
      )}
      <p className={layout.alternativa}>{VOLTAR}</p>
    </div>
  );
}
