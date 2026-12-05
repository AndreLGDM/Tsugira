import { startTransition, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router';
import { useSessao } from '../../SessaoProvider';
import Button from '../../components/Button/Button';
import ErroAoCarregar from '../../components/ErroAoCarregar/ErroAoCarregar';
import FormField from '../../components/FormField/FormField';
import Pagination from '../../components/Pagination/Pagination';
import TituloDaLista from '../../components/TituloDaLista/TituloDaLista';
import { semConfirmacao } from '../../mensagens';
import { PERFIL } from '../../textosDeLista';
import usuarioService from '../../services/usuarioService';
import useTituloDoFormulario from '../../useTituloDoFormulario';
import JanelaDeDesativacao from './JanelaDeDesativacao';
import UsuarioNaLista from './UsuarioNaLista';
import styles from './AdminUsuariosPage.module.css';

const VAZIA = 'Nenhum usuário cadastrado ainda.';
const NADA_ENCONTRADO = 'Nenhum usuário encontrado. Mude os filtros ou a busca.';
const TAMANHO_BUSCA = 'A busca deve ter de 2 a 254 caracteres.';
const SITUACOES = { ATIVAS: 'Ativas', DESATIVADAS: 'Desativadas', TODAS: 'Todas' };

// RS-17: o texto digitado tem 254 caracteres no máximo, contados antes de aparar, e uma só letra não basta; vazio tira a busca.
const validarBusca = (texto) => (texto.length > 254 || texto.trim().length === 1 ? TAMANHO_BUSCA : undefined);

// UC-31, UC-32, RF-25: a lista de usuários para o ADMIN desativar e reativar contas. Situação, perfil e página ficam no endereço
// (?situacao=DESATIVADAS&perfil=CIDADAO&pagina=2); a ordem é do servidor (RS-26). O termo da busca fica só na memória da tela (RS-33).
export default function AdminUsuariosPage() {
  const [parametros, setParametros] = useSearchParams();
  const pagina = Math.max(1, Number.parseInt(parametros.get('pagina'), 10) || 1);
  const situacao = Object.hasOwn(SITUACOES, parametros.get('situacao')) ? parametros.get('situacao') : 'ATIVAS'; // valor fora da lista vale como ausente
  const perfil = Object.hasOwn(PERFIL, parametros.get('perfil')) ? parametros.get('perfil') : '';
  const [texto, setTexto] = useState(''); // o que está digitado no campo de busca
  const [busca, setBusca] = useState(''); // o termo aplicado, aparado
  const [erroDaBusca, setErroDaBusca] = useState();
  const aplicado = situacao !== 'ATIVAS' || Boolean(perfil) || Boolean(busca);
  const { usuario: eu } = useSessao();
  const [lista, setLista] = useState(null); // a página de resultados da API
  const [estado, setEstado] = useState('carregando'); // carregando | erro | pronto
  const [tentativa, setTentativa] = useState(0);
  const [ocupados, setOcupados] = useState({}); // id -> true: reativação em andamento
  const [avisos, setAvisos] = useState({}); // id -> resultado da última ação, logo abaixo do item
  const [erros, setErros] = useState({}); // id -> falha da reativação, logo abaixo do item
  const [desativando, setDesativando] = useState(null); // o usuário da janela de desativação
  const [erroDoMotivo, setErroDoMotivo] = useState();
  const [foco, setFoco] = useState(null); // id do botão que recebe o foco depois da próxima atualização
  const h1 = useRef(null);
  const anuncio = useRef(null);
  const rolarAoChegar = useRef(false); // a pessoa agiu e espera ver o resultado: a rolagem só vem com a resposta
  const campoDeBusca = useRef(null);
  const tituloDaLista = useRef(null);
  const tentarDeNovo = useRef(null);
  const refazendo = useRef(false); // "Tentar de novo" foi acionado e a resposta ainda não chegou
  const [titulo, recusar] = useTituloDoFormulario('Usuários', { motivo: erroDoMotivo }); // RNF-10 / CA-14

  useEffect(() => {
    let ativo = true;
    setEstado('carregando');
    usuarioService
      .listar({ situacao, ...(perfil && { perfil }), ...(busca && { busca }) }, pagina - 1) // RS-26: nenhum `sort` do cliente; `page` conta a partir de 0 na API
      .then((resultado) => {
        if (!ativo) return;
        // RNF-10 / CA-12: a página pedida passou da última: vai à última, sem nova entrada no histórico; a leitura normal do endereço faz o 2º pedido
        if (resultado.conteudo.length === 0 && pagina > 1 && resultado.totalPaginas > 0) return irPara({}, resultado.totalPaginas, true);
        setLista(resultado);
        setEstado('pronto');
      })
      .catch((erro) => {
        if (!ativo) return;
        if (erro.campos?.busca && lista) {
          // RS-16: o 400 da API mostra só a mensagem junto do campo; a lista anterior continua e não há "Tentar de novo"
          setErroDaBusca(erro.campos.busca);
          rolarAoChegar.current = false;
          return setEstado('pronto');
        }
        setEstado('erro');
      });
    return () => {
      ativo = false;
    };
  }, [situacao, perfil, busca, pagina, tentativa]);

  // RNF-10 / CA-4: depois de "Tentar de novo" o botão some; o foco vai ao título (ou ao novo botão, se falhar) em vez de cair no body
  useEffect(() => {
    if (estado === 'pronto' && refazendo.current) h1.current.focus();
    if (estado === 'erro' && refazendo.current) tentarDeNovo.current.focus();
    // RNF-10 / CA-12: a rolagem até a linha do total espera a resposta, com a lista nova já na tela
    if (estado === 'pronto' && rolarAoChegar.current) anuncio.current.scrollIntoView?.({ block: 'start' });
    if (estado !== 'carregando') {
      refazendo.current = false;
      rolarAoChegar.current = false;
    }
  }, [estado]);

  // RF-25 / CA-9: o foco volta ao botão do item, que acabou de mudar de "Desativar" para "Reativar" (ou o contrário)
  useEffect(() => {
    if (!foco) return;
    document.getElementById(foco)?.focus();
    setFoco(null);
  }, [foco]);

  // RNF-10 / CA-12: mudar situação, perfil ou busca volta à página 1; `nova` só é usada na troca de página. Endereço igual não vira entrada no histórico.
  // `preventScrollReset`: o <ScrollRestoration> do App não leva a página ao topo; a rolagem até o resultado vem depois da resposta.
  function irPara(novos, nova = 1, replace = false) {
    const { situacao: s, perfil: p } = { situacao, perfil, ...novos };
    const endereco = new URLSearchParams({ ...(s !== 'ATIVAS' && { situacao: s }), ...(p && { perfil: p }), ...(nova > 1 && { pagina: nova }) });
    if (endereco.toString() !== parametros.toString()) setParametros(endereco, { replace, preventScrollReset: true });
  }

  // RS-17: "Buscar", Enter e a troca de situação ou perfil aplicam o texto do campo, aparado; com o tamanho errado, a mensagem fica junto do campo
  // e a API não é chamada. `rolar`: abaixo de 768 px, "Buscar" leva ao resultado (sem mudança não há nova consulta, e a rolagem ficaria pendente).
  function aplicar(novos = {}, rolar = false) {
    const erro = validarBusca(texto);
    setErroDaBusca(erro);
    if (erro) return campoDeBusca.current.focus();
    const termo = texto.trim();
    setTexto(termo);
    rolarAoChegar.current = rolar && (termo !== busca || parametros.has('pagina')) && Boolean(window.matchMedia?.('(max-width: 767px)').matches);
    mudarBusca(termo, novos);
  }

  // O termo e o endereço mudam na mesma transição: o router atualiza o endereço em transição, e sem isso a lista seria pedida duas vezes,
  // uma com o termo novo e o endereço velho.
  function mudarBusca(termo, novos) {
    startTransition(() => {
      setBusca(termo);
      irPara(novos);
    });
  }

  // RF-25 / CA-15: apagar o texto ou Esc tira a busca aplicada, sem precisar de "Buscar"
  function esvaziar() {
    setTexto('');
    setErroDaBusca(undefined);
    if (busca) mudarBusca('', {});
  }

  function limparFiltros() {
    setTexto('');
    setErroDaBusca(undefined);
    startTransition(() => {
      setBusca('');
      setParametros({}, { preventScrollReset: true });
    });
    campoDeBusca.current.focus(); // o botão clicado some com a nova lista; o foco não pode cair no body
  }

  // a página troca o item pela resposta, sem pedir a lista de novo
  function trocar(resposta, texto) {
    setLista((atual) => ({ ...atual, conteudo: atual.conteudo.map((u) => (u.id === resposta.id ? resposta : u)) }));
    setAvisos((atuais) => ({ ...atuais, [resposta.id]: texto }));
    setFoco(`acao-${resposta.id}`);
  }

  const limpar = (id) => {
    setAvisos(({ [id]: _, ...resto }) => resto);
    setErros(({ [id]: _, ...resto }) => resto);
  };

  async function reativar({ id, nome }) {
    limpar(id);
    setOcupados((atuais) => ({ ...atuais, [id]: true }));
    try {
      trocar(await usuarioService.alterarSituacao(id, { ativo: true }), `Conta de '${nome}' reativada.`);
    } catch (erro) {
      setErros((atuais) => ({
        ...atuais,
        [id]: semConfirmacao(erro) ? `Não foi possível reativar a conta de '${nome}'. Verifique sua conexão e tente de novo.` : erro.message,
      }));
      setFoco(`acao-${id}`);
    } finally {
      setOcupados((atuais) => ({ ...atuais, [id]: false }));
    }
  }

  // RS-51: o motivo vai como foi digitado; o servidor confere e grava no histórico
  async function desativar(motivo) {
    const { id, nome } = desativando;
    limpar(id);
    trocar(await usuarioService.alterarSituacao(id, { ativo: false, motivo }), `Conta de '${nome}' desativada.`);
    setDesativando(null);
  }

  const controleDe = (usuario) => ({
    propria: usuario.id === eu?.id, // RF-25 / CA-10: "Esta é a sua conta." (o 409 continua na API)
    ocupado: Boolean(ocupados[usuario.id]),
    aviso: avisos[usuario.id],
    erro: erros[usuario.id],
    abrirDesativacao: () => {
      limpar(usuario.id);
      setDesativando(usuario);
    },
    reativar: () => reativar(usuario),
  });

  // RF-25 / CA-15: o que a região viva anuncia ao terminar a carga: "Carregando...", o total do filtro (não o da página) ou a lista vazia
  const anunciar = () =>
    estado === 'carregando'
      ? 'Carregando...'
      : estado === 'pronto' && (lista.totalElementos === 0 ? (aplicado ? NADA_ENCONTRADO : VAZIA) : `${lista.totalElementos} ${lista.totalElementos === 1 ? 'usuário encontrado' : 'usuários encontrados'}.`);

  return (
    <div className={styles.pagina}>
      <title>{titulo}</title>
      <h1 ref={h1} tabIndex="-1">
        Usuários
      </h1>
      <form
        className={styles.filtros}
        noValidate
        onSubmit={(evento) => {
          evento.preventDefault();
          aplicar({}, true);
        }}
      >
        <FormField id="situacao" label="Situação" type="select" value={situacao} onChange={({ target }) => aplicar({ situacao: target.value })}>
          {Object.entries(SITUACOES).map(([codigo, rotulo]) => (
            <option key={codigo} value={codigo}>
              {rotulo}
            </option>
          ))}
        </FormField>
        <FormField id="perfil" label="Perfil" type="select" value={perfil} onChange={({ target }) => aplicar({ perfil: target.value })}>
          <option value="">Todos os perfis</option>
          {Object.entries(PERFIL).map(([codigo, rotulo]) => (
            <option key={codigo} value={codigo}>
              {rotulo}
            </option>
          ))}
        </FormField>
        <div className={styles.busca}>
          <FormField
            id="busca"
            label="Buscar por nome ou e-mail"
            type="search"
            autoComplete="off"
            enterKeyHint="search"
            dica="Digite pelo menos 2 letras ou números."
            value={texto}
            erro={erroDaBusca}
            ref={campoDeBusca}
            onChange={({ target }) => {
              if (!target.value) return esvaziar();
              setTexto(target.value);
              if (erroDaBusca) setErroDaBusca(validarBusca(target.value));
            }}
            onKeyDown={(evento) => {
              if (evento.key !== 'Escape' || !texto) return;
              evento.preventDefault(); // o "x" nativo do campo de busca não repete a limpeza
              esvaziar();
            }}
            // critério 3: sair do campo só acrescenta erro; nunca apaga o que o servidor mandou (RS-17)
            onBlur={() => texto && validarBusca(texto) && setErroDaBusca(validarBusca(texto))}
          />
        </div>
        <div className={styles.botoes}>
          <Button type="submit">Buscar</Button>
          {aplicado && (
            <Button variant="secondary" onClick={limparFiltros}>
              Limpar filtros
            </Button>
          )}
        </div>
      </form>
      {/* W3C ARIA22: a região viva já está na página quando o texto entra */}
      <div ref={anuncio} role="status" className={styles.anuncio}>
        {anunciar()}
      </div>
      {estado === 'erro' && (
        <ErroAoCarregar
          botao={tentarDeNovo}
          aoTentarDeNovo={() => {
            refazendo.current = true;
            setTentativa(tentativa + 1);
          }}
        />
      )}
      {/* RF-25 / CA-16: sem o subtítulo "Usuários" repetido; o elemento só existe para anunciar "Página N de M" e receber o foco da paginação */}
      {lista && estado !== 'erro' && lista.totalPaginas > 1 && <TituloDaLista ref={tituloDaLista} rotulo="Resultados" pagina={pagina} totalPaginas={lista.totalPaginas} />}
      {estado === 'pronto' && lista.conteudo.length > 0 && (
        <ul className={styles.lista}>
          {lista.conteudo.map((usuario) => (
            <UsuarioNaLista key={usuario.id} usuario={usuario} controle={controleDe(usuario)} />
          ))}
        </ul>
      )}
      {desativando && (
        <JanelaDeDesativacao
          usuario={desativando}
          aoDesativar={desativar}
          aoFechar={() => setDesativando(null)}
          aoMudarErro={setErroDoMotivo}
          aoRecusar={recusar}
        />
      )}
      {lista && estado !== 'erro' && (
        <Pagination pagina={pagina} totalPaginas={lista.totalPaginas} aoMudar={(nova) => irPara({}, nova)} titulo={tituloDaLista} />
      )}
    </div>
  );
}
