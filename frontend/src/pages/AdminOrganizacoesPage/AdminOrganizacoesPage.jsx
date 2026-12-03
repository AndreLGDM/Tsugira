import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router';
import organizacaoService from '../../services/organizacaoService';
import Alert from '../../components/Alert/Alert';
import ErroAoCarregar from '../../components/ErroAoCarregar/ErroAoCarregar';
import FormField from '../../components/FormField/FormField';
import Pagination from '../../components/Pagination/Pagination';
import { STATUS_ORGANIZACAO } from '../../textosDeLista';
import OrganizacaoItem from './OrganizacaoItem';
import styles from './AdminOrganizacoesPage.module.css';

const VAZIA_SEM_FILTRO = 'Nenhuma organização se cadastrou ainda. Quando alguma se cadastrar, ela aparece aqui para você analisar.';
const VAZIA_COM_FILTRO = 'Nenhuma organização com esse status. Escolha outro status para ver as demais.';

// UC-25, UC-26, UC-27, RF-08: a lista de organizações para o ADMIN analisar. O filtro de status vai no endereço (?status=);
// valor que não é um status é ignorado.
// shortcut: a página fica só em estado local, o endereço guarda só o status; a fatia 4 leva a página ao endereço (RNF-10 / CA-12).
export default function AdminOrganizacoesPage() {
  const [parametros, setParametros] = useSearchParams();
  const bruto = parametros.get('status');
  const status = Object.hasOwn(STATUS_ORGANIZACAO, bruto) ? bruto : '';
  const [pagina, setPagina] = useState(1);
  const [lista, setLista] = useState(null); // a página de resultados da API
  const [estado, setEstado] = useState('carregando'); // carregando | erro | pronto
  const [tentativa, setTentativa] = useState(0);
  const [ocupada, setOcupada] = useState(null); // id da organização com aprovação ou rejeição em andamento
  const [erroDaAcao, setErroDaAcao] = useState('');
  const alerta = useRef(null);

  useEffect(() => {
    let ativo = true;
    setEstado('carregando');
    // RS-26: nenhum `sort` do cliente; a ordem é do servidor. `page` conta a partir de 0 na API.
    organizacaoService
      .listar({ ...(status && { status }), page: pagina - 1 })
      .then((resultado) => {
        if (!ativo) return;
        setLista(resultado);
        setEstado('pronto');
      })
      .catch(() => ativo && setEstado('erro'));
    return () => {
      ativo = false;
    };
  }, [status, pagina, tentativa]);

  // RNF-10 / CA-4: o erro de uma ação recebe o foco
  useEffect(() => {
    if (erroDaAcao) alerta.current?.focus();
  }, [erroDaAcao]);

  // RNF-10 / CA-12: mudar o filtro volta à página 1
  function mudarStatus({ target }) {
    setParametros(target.value ? { status: target.value } : {});
    setPagina(1);
    setLista(null); // o total de páginas era do filtro anterior
    setEstado('carregando');
  }

  // a resposta da API substitui a organização na lista; outro erro que não o do campo `motivo` aparece na página
  async function decidir(id, chamada) {
    setErroDaAcao('');
    setOcupada(id);
    try {
      const nova = await chamada();
      setLista((atual) => ({ ...atual, conteudo: atual.conteudo.map((organizacao) => (organizacao.id === id ? nova : organizacao)) }));
    } catch (erro) {
      if (!erro.campos?.motivo) setErroDaAcao(erro.message);
      throw erro;
    } finally {
      setOcupada(null);
    }
  }

  return (
    <div className={styles.pagina}>
      <title>Organizações · Tsugira</title>
      <h1>Organizações</h1>
      <div className={styles.filtro}>
        <FormField id="status" label="Status" type="select" value={status} onChange={mudarStatus}>
          <option value="">Todos</option>
          {Object.entries(STATUS_ORGANIZACAO).map(([codigo, texto]) => (
            <option key={codigo} value={codigo}>
              {texto}
            </option>
          ))}
        </FormField>
      </div>
      {erroDaAcao && (
        <Alert tipo="erro" ref={alerta}>
          {erroDaAcao}
        </Alert>
      )}
      {estado === 'carregando' && <p>Carregando...</p>}
      {estado === 'erro' && <ErroAoCarregar aoTentarDeNovo={() => setTentativa(tentativa + 1)} />}
      {estado === 'pronto' && lista.conteudo.length === 0 && <p>{status ? VAZIA_COM_FILTRO : VAZIA_SEM_FILTRO}</p>}
      {estado === 'pronto' && lista.conteudo.length > 0 && (
        <>
          {/* RF-08 / CA-12: a partir de 768 px cada item vira uma linha de colunas, e este cabeçalho as nomeia (só visual: cada dado leva o próprio rótulo) */}
          <div className={styles.cabecalho} aria-hidden="true">
            <span>Organização</span>
            <span>Local</span>
            <span>Status</span>
            <span>Cadastro</span>
            <span>Ações</span>
          </div>
          <ul className={styles.lista}>
            {lista.conteudo.map((organizacao) => (
              <OrganizacaoItem
                key={organizacao.id}
                organizacao={organizacao}
                ocupada={ocupada === organizacao.id}
                aoAprovar={() => decidir(organizacao.id, () => organizacaoService.aprovar(organizacao.id)).catch(() => {})}
                aoRejeitar={(motivo) => decidir(organizacao.id, () => organizacaoService.rejeitar(organizacao.id, { motivo }))}
              />
            ))}
          </ul>
        </>
      )}
      {/* fica montada enquanto a página carrega: o foco que ela põe em "Página N de M" depende disso */}
      {lista && estado !== 'erro' && <Pagination pagina={pagina} totalPaginas={lista.totalPaginas} aoMudar={setPagina} />}
    </div>
  );
}
