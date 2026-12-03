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
import useTituloDoFormulario from '../../useTituloDoFormulario';
import CartaoDeOrganizacao from './CartaoDeOrganizacao';
import JanelaDeAprovacao from './JanelaDeAprovacao';
import LinhaDeOrganizacao from './LinhaDeOrganizacao';
import { validarMotivo } from './validarDecisao';
import styles from './AdminOrganizacoesPage.module.css';

const VAZIA = {
  PENDENTE: 'Nenhuma organização esperando análise. Escolha outro status para ver as já analisadas.',
  TODOS: 'Nenhuma organização se cadastrou ainda. Quando alguma se cadastrar, ela aparece aqui para você analisar.',
  COM_FILTRO: 'Nenhuma organização com esse status. Escolha outro status para ver as demais.',
};
const COLUNAS = ['Organização', 'Local', 'Status', 'Cadastro', 'Ações'];
const FILTROS = { TODOS: 'Todos', ...STATUS_ORGANIZACAO };

// RF-08 / CA-31: o texto que a região viva anuncia ao terminar a carga: o total do filtro (não o da página) ou a lista vazia.
function anuncioDoTotal(filtro, total) {
  if (total === 0) return VAZIA[filtro] ?? VAZIA.COM_FILTRO;
  const organizacoes = total === 1 ? 'organização' : 'organizações';
  return filtro === 'TODOS' ? `${total} ${organizacoes} no total.` : `${total} ${organizacoes} com status ${STATUS_ORGANIZACAO[filtro]}.`;
}

// RF-08 / CA-29: falha de rede, 5xx ou 20 s sem resposta (status 0) viram a mesma frase; o resto (404, 409) usa a mensagem da API.
const mensagemDaFalha = (erro, acao, nome) =>
  erro.status === 0 || erro.status >= 500 ? `Não foi possível ${acao} a organização '${nome}'. Verifique sua conexão e tente de novo.` : erro.message;

// UC-25, UC-26, UC-27, RF-08: a lista de organizações para o ADMIN analisar. O filtro e a página vão no endereço
// (?status=APROVADA&pagina=2); sem status vale "Pendente", e valor que não é um status também.
export default function AdminOrganizacoesPage() {
  const [parametros, setParametros] = useSearchParams();
  const bruto = parametros.get('status');
  const filtro = Object.hasOwn(FILTROS, bruto) ? bruto : 'PENDENTE';
  const pagina = Math.max(1, Number.parseInt(parametros.get('pagina'), 10) || 1);
  const [lista, setLista] = useState(null); // a página de resultados da API
  const [estado, setEstado] = useState('carregando'); // carregando | erro | pronto
  const [tentativa, setTentativa] = useState(0);
  const [ocupadas, setOcupadas] = useState({}); // id -> true: organização com aprovação ou rejeição em andamento
  const [erros, setErros] = useState({}); // id -> mensagem da ação que falhou, dentro da linha ou do cartão
  const [expandidas, setExpandidas] = useState({}); // id -> descrição completa à mostra
  const [rejeicao, setRejeicao] = useState(null); // { id, motivo, erro } da organização com o motivo aberto: uma por vez
  const [confirmando, setConfirmando] = useState(null); // { erro, enviando } da janela de RF-08 / CA-9, para a organização de `rejeicao`
  const [aprovando, setAprovando] = useState(null); // { id, nome } da organização da janela de aprovação
  const [aviso, setAviso] = useState(null); // { id, texto }: resultado da última decisão; `id` nulo se a organização saiu da lista
  const [foco, setFoco] = useState(null); // id-base do elemento que recebe o foco depois da próxima atualização
  const motivoMudado = useRef(false); // RNF-10 / CA-13: o motivo é conferido ao sair só depois de a pessoa mudá-lo, mesmo que o tenha apagado
  const h1 = useRef(null);
  const refazendo = useRef(false); // "Tentar de novo" foi acionado e a resposta ainda não chegou
  const tentarDeNovo = useRef(null);
  const alertaDaJanela = useRef(null);
  const pedido = useRef(0); // só a resposta do último pedido vale
  const [titulo, recusar] = useTituloDoFormulario('Organizações', { motivo: rejeicao?.erro }); // RNF-10 / CA-14

  // RS-26: nenhum `sort` do cliente; a ordem é do servidor. `page` conta a partir de 0 na API; "Todos" não leva `status`.
  // `silencioso`: refaz a lista depois de uma decisão, sem tirá-la da tela. Devolve a página, ou null se a chamada falhou.
  function carregar(silencioso = false) {
    const meu = ++pedido.current;
    if (!silencioso) setEstado('carregando');
    return organizacaoService
      .listar({ ...(filtro !== 'TODOS' && { status: filtro }), page: pagina - 1 })
      .then((resultado) => {
        if (meu !== pedido.current) return null;
        // RF-08 / CA-32: a página deixou de existir (última decisão dela, ou endereço além da última): vai à última, sem nova entrada no histórico
        if (resultado.conteudo.length === 0 && pagina > 1 && resultado.totalPaginas > 0) {
          irPara(filtro, resultado.totalPaginas, true);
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
  }, [filtro, pagina, tentativa]);

  // RNF-10 / CA-4: depois de "Tentar de novo" o botão some; quando a resposta chega, o foco vai ao título (ou ao novo "Tentar de novo", se falhou) em vez de cair no body
  useEffect(() => {
    if (estado === 'pronto' && refazendo.current) h1.current.focus();
    if (estado === 'erro' && refazendo.current) tentarDeNovo.current.focus();
    if (estado !== 'carregando') refazendo.current = false;
  }, [estado]);

  // RNF-10 / CA-4: o erro da janela de confirmação recebe o foco
  useEffect(() => {
    if (confirmando?.erro) alertaDaJanela.current?.focus();
  }, [confirmando?.erro]);

  // RNF-10 / CA-4: o foco vai ao elemento `foco` (id sem a variante) quando ele aparece, abre ou volta a valer, em vez de cair no body.
  // O cartão e a tabela têm um elemento cada, e só um deles aparece.
  useEffect(() => {
    if (!foco) return;
    if (foco === 'titulo') h1.current.focus();
    else {
      const elementos = ['cartao', 'tabela'].map((variante) => document.getElementById(`${foco}-${variante}`)).filter(Boolean);
      (elementos.find((elemento) => elemento.getClientRects().length) ?? elementos[0])?.focus();
    }
    setFoco(null);
  }, [foco]);

  // o endereço guarda o filtro e a página (RF-08 / CA-31, CA-32); mudar o filtro volta à página 1 (RNF-10 / CA-12)
  function irPara(novoFiltro, novaPagina, replace = false) {
    setParametros({ status: novoFiltro, ...(novaPagina > 1 && { pagina: novaPagina }) }, { replace });
    if (novoFiltro !== filtro) {
      setLista(null); // o total de páginas era do filtro anterior
      setEstado('carregando');
    }
  }

  const marcar = (id, valor) => setOcupadas((atuais) => ({ ...atuais, [id]: valor }));

  // RF-08 / CA-28: depois do 200, a lista é pedida de novo (mesmo filtro e página) em vez de trocar o item pela resposta. `aoDecidir` fecha
  // a janela ou o campo antes de o foco ir ao resultado: o aviso fica junto da organização, ou abaixo do título se ela saiu da lista.
  async function decidir(id, texto, chamada, aoDecidir) {
    setErros(({ [id]: _, ...resto }) => resto);
    setAviso(null);
    marcar(id, true);
    try {
      await chamada();
      const nova = await carregar(true);
      const ficou = Boolean(nova?.conteudo.some((organizacao) => organizacao.id === id));
      aoDecidir();
      setAviso({ id: ficou ? id : null, texto });
      setFoco(ficou ? `historico-${id}` : 'titulo');
    } finally {
      marcar(id, false);
    }
  }

  const nomeDe = (id) => lista.conteudo.find((organizacao) => organizacao.id === id).nome;

  async function rejeitar() {
    const { id, motivo } = rejeicao;
    const aprovada = lista.conteudo.find((organizacao) => organizacao.id === id).status === 'APROVADA';
    if (aprovada) setConfirmando({ enviando: true });
    try {
      await decidir(id, 'Organização rejeitada.', () => organizacaoService.rejeitar(id, { motivo: motivo.trim() }), () => {
        setConfirmando(null);
        setRejeicao((atual) => (atual?.id === id ? null : atual)); // outra organização pode ter aberto o campo no meio-tempo
      });
    } catch (erro) {
      if (erro.campos?.motivo) {
        // RF-08 / CA-3: o 400 em `motivo` fica junto ao campo
        setConfirmando(null);
        setRejeicao((atual) => ({ ...atual, erro: erro.campos.motivo }));
        setFoco(`motivo-${id}`);
        recusar();
      } else {
        // RF-08 / CA-29: dentro da janela, se ela está aberta; senão, dentro da linha ou do cartão
        const texto = mensagemDaFalha(erro, 'rejeitar', nomeDe(id));
        if (aprovada) setConfirmando({ erro: texto });
        else {
          setErros((atuais) => ({ ...atuais, [id]: texto }));
          setFoco(`erro-${id}`);
        }
      }
    }
  }

  function enviarRejeicao(evento) {
    evento.preventDefault();
    const erro = validarMotivo(rejeicao.motivo);
    setRejeicao({ ...rejeicao, erro });
    if (erro) {
      setFoco(`motivo-${rejeicao.id}`);
      recusar();
      return;
    }
    // RF-08 / CA-9, RNF-09 regra 6: rejeitar organização aprovada pede confirmação; a pendente e a rejeitada, não
    if (lista.conteudo.find((organizacao) => organizacao.id === rejeicao.id).status === 'APROVADA') setConfirmando({});
    else rejeitar();
  }

  // RF-08 / CA-19: a janela entrega as conferências, a observação e a versão; o 401 não guarda rascunho (RF-08 / CA-30)
  const aprovar = (dados) =>
    decidir(aprovando.id, 'Organização aprovada.', () => organizacaoService.aprovar(aprovando.id, dados), () => setAprovando(null));

  // o estado de uma organização é um só: o cartão e a linha da tabela (uma das duas escondida pelo CSS) o leem daqui
  const controleDe = ({ id, nome }) => ({
    ocupada: Boolean(ocupadas[id]),
    expandida: Boolean(expandidas[id]),
    alternar: () => setExpandidas({ ...expandidas, [id]: !expandidas[id] }),
    abrirAprovacao: () => setAprovando({ id, nome }),
    abrirRejeicao: () => {
      // RF-08 / CA-26: com o campo já aberto para esta organização, o motivo digitado fica e só o foco volta ao campo
      if (rejeicao?.id !== id) {
        motivoMudado.current = false;
        setRejeicao({ id, motivo: '' });
      }
      setFoco(`motivo-${id}`);
    },
    rejeicao: rejeicao?.id === id ? rejeicao : null,
    // RNF-10 / CA-13: com mensagem na tela, ela é recalculada a cada letra; ao sair do campo, só se algo foi digitado
    mudarMotivo: (motivo) => {
      motivoMudado.current = true;
      setRejeicao({ id, motivo, erro: rejeicao.erro && validarMotivo(motivo) });
    },
    // só acrescenta mensagem: o 400 do servidor (RS-17) não some ao tirar o foco do campo
    sairDoMotivo: () => {
      const erro = motivoMudado.current && validarMotivo(rejeicao.motivo);
      if (erro) setRejeicao({ ...rejeicao, erro });
    },
    enviarRejeicao,
    fecharRejeicao: () => {
      setRejeicao(null);
      setFoco(`rejeitar-${id}`); // devolve o foco a quem abriu o campo
    },
    erro: erros[id],
    aviso: aviso?.id === id ? aviso.texto : undefined,
    fecharAviso: () => setAviso(null),
  });

  return (
    <div className={styles.pagina}>
      <title>{titulo}</title>
      <h1 ref={h1} tabIndex="-1">
        Organizações
      </h1>
      {aviso && aviso.id === null && (
        <Toast noLugar aoFechar={() => setAviso(null)}>
          {aviso.texto}
        </Toast>
      )}
      <div className={styles.filtro}>
        <FormField id="status" label="Status" type="select" value={filtro} onChange={({ target }) => irPara(target.value, 1)}>
          {Object.entries(FILTROS).map(([codigo, texto]) => (
            <option key={codigo} value={codigo}>
              {texto}
            </option>
          ))}
        </FormField>
      </div>
      {/* W3C ARIA22: a região viva já está na página quando o texto entra: "Carregando...", o total do filtro ou a lista vazia */}
      <div role="status">{estado === 'carregando' ? 'Carregando...' : estado === 'pronto' && anuncioDoTotal(filtro, lista.totalElementos)}</div>
      {estado === 'erro' && (
        <ErroAoCarregar
          botao={tentarDeNovo}
          aoTentarDeNovo={() => {
            refazendo.current = true;
            setTentativa(tentativa + 1);
          }}
        />
      )}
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
      {aprovando && (
        <JanelaDeAprovacao
          organizacao={aprovando}
          aoAprovar={aprovar}
          aoFechar={(recarregar) => {
            setAprovando(null);
            if (recarregar) carregar(true); // a organização não existe mais: a lista é recarregada
          }}
        />
      )}
      {confirmando && (
        <Modal titulo="Rejeitar organização?" aoFechar={() => !confirmando.enviando && setConfirmando(null)}>
          <p className={styles.confirmacao}>
            Rejeitar a organização &apos;{nomeDe(rejeicao.id)}&apos;? As oportunidades dela deixam de aparecer na busca.
          </p>
          {confirmando.erro && (
            <Alert tipo="erro" ref={alertaDaJanela}>
              {confirmando.erro}
            </Alert>
          )}
          <div className={styles.botoes}>
            <Button carregando={Boolean(confirmando.enviando)} onClick={rejeitar}>
              Rejeitar
            </Button>
            <Button variant="secondary" disabled={Boolean(confirmando.enviando)} onClick={() => setConfirmando(null)}>
              Cancelar
            </Button>
          </div>
        </Modal>
      )}
      {/* fica montada enquanto a página carrega: o foco que ela põe em "Página N de M" depende disso */}
      {lista && estado !== 'erro' && <Pagination pagina={pagina} totalPaginas={lista.totalPaginas} aoMudar={(nova) => irPara(filtro, nova)} />}
    </div>
  );
}
