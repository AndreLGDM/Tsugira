import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router';
import organizacaoService from '../../services/organizacaoService';
import Alert from '../../components/Alert/Alert';
import Button from '../../components/Button/Button';
import ErroAoCarregar from '../../components/ErroAoCarregar/ErroAoCarregar';
import FormField from '../../components/FormField/FormField';
import Modal from '../../components/Modal/Modal';
import Pagination from '../../components/Pagination/Pagination';
import Toast from '../../components/Toast/Toast';
import { STATUS_ORGANIZACAO } from '../../textosDeLista';
import CartaoDeOrganizacao from './CartaoDeOrganizacao';
import LinhaDeOrganizacao from './LinhaDeOrganizacao';
import styles from './AdminOrganizacoesPage.module.css';

const VAZIA_SEM_FILTRO = 'Nenhuma organização se cadastrou ainda. Quando alguma se cadastrar, ela aparece aqui para você analisar.';
const VAZIA_COM_FILTRO = 'Nenhuma organização com esse status. Escolha outro status para ver as demais.';
const COLUNAS = ['Organização', 'Local', 'Status', 'Cadastro', 'Ações'];

// Espelha o RejeicaoRequest do backend (RS-17): de 10 a 500 caracteres, aparados.
function validarMotivo(motivo) {
  const texto = motivo.trim();
  if (!texto) return 'Informe o motivo da rejeição.';
  return texto.length < 10 || texto.length > 500 ? 'O motivo deve ter de 10 a 500 caracteres.' : undefined;
}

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
  const [expandidas, setExpandidas] = useState({}); // id -> descrição completa à mostra
  const [rejeicao, setRejeicao] = useState(null); // { id, motivo, erro } da organização com o motivo aberto: uma por vez
  const [confirmando, setConfirmando] = useState(false); // janela de RF-08 / CA-9, para a organização de `rejeicao`
  const [aviso, setAviso] = useState(''); // RNF-10 / CA-15: resultado da última decisão, num Toast sem foco; nova decisão o tira e o monta de novo, e os 5 s recomeçam
  const alerta = useRef(null);
  const h1 = useRef(null);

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

  // o foco vai ao campo do motivo quando ele abre; o cartão e a tabela têm um campo cada, e só um deles aparece
  useEffect(() => {
    if (!rejeicao?.id) return;
    const campos = ['cartao', 'tabela'].map((variante) => document.getElementById(`motivo-${rejeicao.id}-${variante}`)).filter(Boolean);
    (campos.find((campo) => campo.getClientRects().length) ?? campos[0])?.focus();
    // depende só do id: roda quando o motivo abre, não a cada letra digitada
  }, [rejeicao?.id]);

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
    setAviso('');
    setOcupada(id);
    try {
      const nova = await chamada();
      setAviso(nova.status === 'APROVADA' ? 'Organização aprovada.' : 'Organização rejeitada.');
      setLista((atual) => ({ ...atual, conteudo: atual.conteudo.map((organizacao) => (organizacao.id === id ? nova : organizacao)) }));
    } catch (erro) {
      if (!erro.campos?.motivo) setErroDaAcao(erro.message);
      throw erro;
    } finally {
      setOcupada(null);
    }
  }

  async function rejeitar() {
    setConfirmando(false);
    const { id, motivo } = rejeicao;
    try {
      await decidir(id, () => organizacaoService.rejeitar(id, { motivo: motivo.trim() }));
      setRejeicao(null);
    } catch (erro) {
      setRejeicao((atual) => ({ ...atual, erro: erro.campos?.motivo })); // RF-08 / CA-3: o 400 em `motivo` fica junto ao campo
    }
  }

  function enviarRejeicao(evento) {
    evento.preventDefault();
    const erro = validarMotivo(rejeicao.motivo);
    setRejeicao({ ...rejeicao, erro });
    if (erro) return;
    // RF-08 / CA-9, RNF-09 regra 6: rejeitar organização aprovada pede confirmação; a pendente e a rejeitada, não
    if (lista.conteudo.find((organizacao) => organizacao.id === rejeicao.id).status === 'APROVADA') setConfirmando(true);
    else rejeitar();
  }

  // o estado de uma organização é um só: o cartão e a linha da tabela (uma das duas escondida pelo CSS) o leem daqui
  const controleDe = ({ id }) => ({
    ocupada: ocupada === id,
    expandida: Boolean(expandidas[id]),
    alternar: () => setExpandidas({ ...expandidas, [id]: !expandidas[id] }),
    aprovar: () => decidir(id, () => organizacaoService.aprovar(id)).catch(() => {}),
    abrirRejeicao: () => setRejeicao({ id, motivo: '' }),
    rejeicao: rejeicao?.id === id ? rejeicao : null,
    mudarMotivo: (motivo) => setRejeicao({ id, motivo }),
    enviarRejeicao,
    fecharRejeicao: () => setRejeicao(null),
  });

  return (
    <div className={styles.pagina}>
      <title>Organizações · Tsugira</title>
      <h1 ref={h1} tabIndex="-1">
        Organizações
      </h1>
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
          {/* RF-08 / CA-12: cartões abaixo de 768 px e tabela a partir daí; o CSS esconde (display: none) a que não vale */}
          <ul className={styles.cartoes}>
            {lista.conteudo.map((organizacao) => (
              <CartaoDeOrganizacao key={organizacao.id} organizacao={organizacao} controle={controleDe(organizacao)} />
            ))}
          </ul>
          <table className={styles.tabela}>
            <caption className={styles.oculto}>Organizações cadastradas</caption>
            <thead>
              <tr>
                {COLUNAS.map((coluna) => (
                  <th key={coluna} scope="col">
                    {coluna}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {lista.conteudo.map((organizacao) => (
                <LinhaDeOrganizacao key={organizacao.id} organizacao={organizacao} controle={controleDe(organizacao)} />
              ))}
            </tbody>
          </table>
        </>
      )}
      {/* fica montada enquanto a página carrega: o foco que ela põe em "Página N de M" depende disso */}
      {confirmando && (
        <Modal titulo="Rejeitar organização?" aoFechar={() => setConfirmando(false)}>
          <p className={styles.confirmacao}>
            Rejeitar a organização &apos;{lista.conteudo.find((organizacao) => organizacao.id === rejeicao.id).nome}&apos;? As oportunidades dela deixam de aparecer na busca.
          </p>
          <div className={styles.botoes}>
            <Button onClick={rejeitar}>Rejeitar</Button>
            <Button variant="secondary" onClick={() => setConfirmando(false)}>
              Cancelar
            </Button>
          </div>
        </Modal>
      )}
      {lista && estado !== 'erro' && <Pagination pagina={pagina} totalPaginas={lista.totalPaginas} aoMudar={setPagina} />}
      {/* "Fechar aviso" leva o foco ao título; o fechamento automático não mexe nele */}
      {aviso && (
        <Toast
          aoFechar={(clique) => {
            setAviso('');
            if (clique) h1.current.focus();
          }}
        >
          {aviso}
        </Toast>
      )}
    </div>
  );
}
