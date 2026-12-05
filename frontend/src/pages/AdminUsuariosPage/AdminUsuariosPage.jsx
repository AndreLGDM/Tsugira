import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router';
import { useSessao } from '../../SessaoProvider';
import ErroAoCarregar from '../../components/ErroAoCarregar/ErroAoCarregar';
import Pagination from '../../components/Pagination/Pagination';
import TituloDaLista from '../../components/TituloDaLista/TituloDaLista';
import { semConfirmacao } from '../../mensagens';
import usuarioService from '../../services/usuarioService';
import useTituloDoFormulario from '../../useTituloDoFormulario';
import JanelaDeDesativacao from './JanelaDeDesativacao';
import UsuarioNaLista from './UsuarioNaLista';
import styles from './AdminUsuariosPage.module.css';

const VAZIA = 'Nenhum usuário cadastrado ainda.';

// UC-31, UC-32, RF-25: a lista de usuários para o ADMIN desativar e reativar contas. A página fica no endereço (?pagina=2); a ordem é do servidor (RS-26).
export default function AdminUsuariosPage() {
  const [parametros, setParametros] = useSearchParams();
  const pagina = Math.max(1, Number.parseInt(parametros.get('pagina'), 10) || 1);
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
  const tituloDaLista = useRef(null);
  const tentarDeNovo = useRef(null);
  const refazendo = useRef(false); // "Tentar de novo" foi acionado e a resposta ainda não chegou
  const [titulo, recusar] = useTituloDoFormulario('Usuários', { motivo: erroDoMotivo }); // RNF-10 / CA-14

  useEffect(() => {
    let ativo = true;
    setEstado('carregando');
    usuarioService
      .listar({ page: pagina - 1 }) // RS-26: nenhum `sort` do cliente; `page` conta a partir de 0 na API
      .then((resultado) => {
        if (!ativo) return;
        setLista(resultado);
        setEstado('pronto');
      })
      .catch(() => ativo && setEstado('erro'));
    return () => {
      ativo = false;
    };
  }, [pagina, tentativa]);

  // RNF-10 / CA-4: depois de "Tentar de novo" o botão some; o foco vai ao título (ou ao novo botão, se falhar) em vez de cair no body
  useEffect(() => {
    if (estado === 'pronto' && refazendo.current) h1.current.focus();
    if (estado === 'erro' && refazendo.current) tentarDeNovo.current.focus();
    if (estado !== 'carregando') refazendo.current = false;
  }, [estado]);

  // RF-25 / CA-9: o foco volta ao botão do item, que acabou de mudar de "Desativar" para "Reativar" (ou o contrário)
  useEffect(() => {
    if (!foco) return;
    document.getElementById(foco)?.focus();
    setFoco(null);
  }, [foco]);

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

  return (
    <div className={styles.pagina}>
      <title>{titulo}</title>
      <h1 ref={h1} tabIndex="-1">
        Usuários
      </h1>
      {/* W3C ARIA22: a região viva já está na página quando o texto entra */}
      <div role="status">{estado === 'carregando' ? 'Carregando...' : estado === 'pronto' && lista.conteudo.length === 0 && VAZIA}</div>
      {estado === 'erro' && (
        <ErroAoCarregar
          botao={tentarDeNovo}
          aoTentarDeNovo={() => {
            refazendo.current = true;
            setTentativa(tentativa + 1);
          }}
        />
      )}
      {lista && estado !== 'erro' && lista.conteudo.length > 0 && <TituloDaLista ref={tituloDaLista} rotulo="Usuários" pagina={pagina} totalPaginas={lista.totalPaginas} />}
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
        <Pagination pagina={pagina} totalPaginas={lista.totalPaginas} aoMudar={(nova) => setParametros({ pagina: nova })} titulo={tituloDaLista} />
      )}
    </div>
  );
}
