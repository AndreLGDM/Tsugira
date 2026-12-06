import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router';
import { useSessao } from '../../SessaoProvider';
import oportunidadeService from '../../services/oportunidadeService';
import Alert from '../../components/Alert/Alert';
import Button from '../../components/Button/Button';
import DadosDaOportunidade from '../../components/DadosDaOportunidade/DadosDaOportunidade';
import ErroAoCarregar from '../../components/ErroAoCarregar/ErroAoCarregar';
import JanelaDeRemocao from '../../components/JanelaDeRemocao/JanelaDeRemocao';
import LinkComoBotao from '../../components/LinkComoBotao/LinkComoBotao';
import LinkExterno from '../../components/LinkExterno/LinkExterno';
import formatarData from '../../formatarData';
import InscricaoNoDetalhe from './InscricaoNoDetalhe';
import styles from './OportunidadeDetalhePage.module.css';

const AVISO_GOLPE = 'As oportunidades do Tsugira são gratuitas: você não precisa pagar nada. Desconfie de quem pedir pagamento, senha ou foto de documento.';
const FRASE_DE_DEMONSTRACAO = 'Oportunidade fictícia, criada para demonstração.';
const CONFIRA_ENDERECO = 'Antes de ir, confira o endereço e avise alguém de confiança.';

// UC-11, UC-18, UC-21, RF-16, RF-18, RF-19: o detalhe público da oportunidade. O visitante vê "Inscrever-se" (leva ao login); o CIDADAO se inscreve
// ali mesmo (InscricaoNoDetalhe); só o ADMIN remove.
export default function OportunidadeDetalhePage() {
  const { id } = useParams();
  const { state } = useLocation();
  const navigate = useNavigate();
  const { usuario } = useSessao();
  const [estado, setEstado] = useState('carregando'); // carregando | erro | naoEncontrada | pronto
  const [tentativa, setTentativa] = useState(0);
  const [oportunidade, setOportunidade] = useState(null);
  const [removendo, setRemovendo] = useState(false); // a janela de remoção está aberta
  const [removida, setRemovida] = useState(false); // RF-18 / CA-4: o conteúdo deu lugar ao aviso
  const aviso = useRef(null);
  const titulo = useRef(null);
  const tentarDeNovo = useRef(null);
  const refazendo = useRef(false); // "Tentar de novo" foi acionado e a resposta ainda não chegou
  const voltar = { pathname: '/oportunidades', search: state?.busca ?? '' }; // aberto a partir da busca, volta a ela com os mesmos filtros e página
  // RF-16 / CA-8: vindo da busca, volta pelo histórico (a busca com a mesma rolagem), sem empilhar outra entrada dela
  const voltarPeloHistorico = state?.busca === undefined ? undefined : (evento) => {
    evento.preventDefault();
    navigate(-1);
  };
  // RNF-08 / CA-4, RS-56: o campo `demonstracao` é calculado pelo servidor; a frase é texto comum, junto do endereço e da área de inscrição
  const frase = oportunidade?.demonstracao && <p className={styles.demonstracao}>{FRASE_DE_DEMONSTRACAO}</p>;
  const nomeDaAba =
    estado === 'carregando' ? 'Carregando' : estado === 'naoEncontrada' ? 'Oportunidade não encontrada' : estado === 'pronto' ? (removida ? 'Oportunidade removida' : oportunidade.titulo) : 'Oportunidade';

  useEffect(() => {
    let ativo = true;
    // RS-17, RS-23: o id vai para o caminho do pedido; o que não for número nunca chega à API (nem como "../")
    if (!/^[0-9]+$/.test(id)) {
      setEstado('naoEncontrada');
      return undefined;
    }
    setEstado('carregando');
    oportunidadeService
      .detalhar(id)
      .then((dados) => {
        if (!ativo) return;
        setOportunidade(dados);
        setEstado('pronto');
      })
      // 404 (não existe, removida ou organização sem aprovação) e 400 (identificador que não é número): para a pessoa, é a mesma coisa
      .catch((erro) => ativo && setEstado(erro.status === 404 || erro.status === 400 ? 'naoEncontrada' : 'erro'));
    return () => {
      ativo = false;
    };
  }, [id, tentativa]);

  // RNF-10 / CA-4: depois de "Tentar de novo" o botão some; se falhou de novo, o foco volta ao novo "Tentar de novo"
  useEffect(() => {
    if (estado === 'erro' && refazendo.current) tentarDeNovo.current.focus();
    if (estado !== 'carregando') refazendo.current = false;
  }, [estado]);

  // RF-16 / CA-16, RNF-02: aberto pelo título do cartão da busca, o foco vai ao título principal quando a oportunidade chega
  useEffect(() => {
    if (estado === 'pronto' && state?.busca !== undefined) titulo.current?.focus();
  }, [estado]); // só a chegada da oportunidade move o foco

  // RF-18 / CA-4: o aviso da remoção recebe o foco
  useEffect(() => {
    if (removida) aviso.current.focus();
  }, [removida]);

  async function remover(dados) {
    await oportunidadeService.remover(oportunidade.id, dados);
    setRemovendo(false);
    setRemovida(true);
  }

  return (
    <div className={styles.pagina}>
      <title>{`${nomeDaAba} · Tsugira`}</title>
      <div role="status">{estado === 'carregando' && 'Carregando...'}</div>
      {estado === 'naoEncontrada' && (
        <>
          <h1>Oportunidade não encontrada.</h1>
          <p>
            <Link to="/oportunidades">Voltar para os resultados</Link>
          </p>
        </>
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
      {estado === 'pronto' && removida && (
        <>
          <h1>Oportunidade removida</h1>
          <Alert tipo="sucesso" ref={aviso}>
            Oportunidade &quot;{oportunidade.titulo}&quot; removida. Ela não aparece mais na busca.
          </Alert>
          <p>
            <LinkComoBotao to="/oportunidades">Voltar para a busca</LinkComoBotao>
          </p>
        </>
      )}
      {estado === 'pronto' && !removida && (
        <article>
          <p>
            {state?.minhasInscricoes === undefined ? (
              <Link to={voltar} onClick={voltarPeloHistorico}>
                Voltar para os resultados
              </Link>
            ) : (
              // RF-16 / CA-13: aberto de Minhas inscrições, volta à mesma página da lista (o estado nunca vai para o endereço)
              <Link to={{ pathname: '/minhas-inscricoes', search: state.minhasInscricoes }}>Voltar para Minhas inscrições</Link>
            )}
          </p>
          <h1 ref={titulo} tabIndex="-1">
            {oportunidade.titulo}
          </h1>
          {oportunidade.publicoPrioritario === 'MULHERES' && <p className={styles.selo}>Para mulheres</p>}
          <DadosDaOportunidade oportunidade={oportunidade} aposOLocal={frase} />
          <p className={styles.descricao}>{oportunidade.descricao}</p>
          {oportunidade.editadaEm && <p className={styles.atualizada}>Atualizada em {formatarData(oportunidade.editadaEm.slice(0, 10))}</p>}
          <LinkExterno link={oportunidade.link} />
          <section className={styles.organizacao}>
            <h2>Sobre a organização</h2>
            <p>{oportunidade.organizacaoDescricao}</p>
          </section>
          <Alert tipo="informativo">
            {AVISO_GOLPE}
            {oportunidade.modalidade !== 'ONLINE' && ` ${CONFIRA_ENDERECO}`}
          </Alert>
          <div className={styles.inscricao}>
            {frase}
            <div className={styles.acoes}>
              {!oportunidade.aberta && <p className={styles.encerrada}>Inscrições encerradas</p>}
              {oportunidade.aberta && !usuario && (
                <LinkComoBotao to="/entrar" state={{ destino: `/oportunidades/${oportunidade.id}` }}>
                  Inscrever-se
                </LinkComoBotao>
              )}
              {usuario?.perfil === 'ADMIN' && (
                <Button variant="secondary" onClick={() => setRemovendo(true)}>
                  Remover oportunidade
                </Button>
              )}
            </div>
            {usuario?.perfil === 'CIDADAO' && <InscricaoNoDetalhe oportunidade={oportunidade} usuario={usuario} focarBotao={Boolean(state?.focarTitulo)} />}
          </div>
        </article>
      )}
      {removendo && (
        <JanelaDeRemocao
          oportunidade={oportunidade}
          comMotivo
          aoRemover={remover}
          aoFechar={(recarregar) => {
            setRemovendo(false);
            if (recarregar) setTentativa(tentativa + 1); // 404: a oportunidade já não existe, a tela recarrega
          }}
        />
      )}
    </div>
  );
}
