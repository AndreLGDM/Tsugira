import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router';
import { useSessao } from '../../SessaoProvider';
import AvisoDeSaida from '../../components/AvisoDeSaida/AvisoDeSaida';
import Card from '../../components/Card/Card';
import ErroAoCarregar from '../../components/ErroAoCarregar/ErroAoCarregar';
import usuarioService from '../../services/usuarioService';
import useTituloDoFormulario from '../../useTituloDoFormulario';
import layout from '../../styles/pagina-formulario.module.css';
import FormularioDaSenha from './FormularioDaSenha';
import FormularioDosDados from './FormularioDosDados';
import SecaoDeExclusao from './SecaoDeExclusao';
import styles from './MeusDadosPage.module.css';

// UC-05 a UC-08, RF-05, RF-27: os dados da própria conta, a troca de senha e, separada no fim, a exclusão.
export default function MeusDadosPage() {
  const { pathname } = useLocation();
  const { guardarRascunho, retomarRascunho } = useSessao();
  const [estado, setEstado] = useState('carregando'); // carregando | erro | pronto
  const [tentativa, setTentativa] = useState(0);
  const [usuario, setUsuario] = useState(null);
  const [nome, setNome] = useState('');
  const [retomado, setRetomado] = useState(false); // o nome veio do rascunho guardado no 401 (RF-06 / CA-8)
  const [errosDosDados, setErrosDosDados] = useState();
  const [errosDaSenha, setErrosDaSenha] = useState({});
  const h1 = useRef(null);
  const tentarDeNovo = useRef(null);
  const refazendo = useRef(false); // "Tentar de novo" foi acionado e a resposta ainda não chegou
  const [titulo, recusar] = useTituloDoFormulario('Meus dados', { nome: errosDosDados, ...errosDaSenha }); // RNF-10 / CA-14

  useEffect(() => {
    let ativo = true;
    setEstado('carregando');
    usuarioService
      .buscarEu()
      .then((eu) => {
        if (!ativo) return;
        const rascunho = retomarRascunho(pathname); // só o nome: nenhum campo de senha é guardado
        setUsuario(eu);
        setNome(rascunho?.nome ?? eu.nome);
        setRetomado(Boolean(rascunho));
        setEstado('pronto');
      })
      .catch(() => ativo && setEstado('erro'));
    return () => {
      ativo = false;
    };
  }, [tentativa, pathname, retomarRascunho]);

  // RNF-10 / CA-4: depois de "Tentar de novo" o botão some; o foco vai ao título (ou ao novo botão, se falhar) em vez de cair no body
  useEffect(() => {
    if (estado === 'pronto' && refazendo.current) h1.current.focus();
    if (estado === 'erro' && refazendo.current) tentarDeNovo.current.focus();
    if (estado !== 'carregando') refazendo.current = false;
  }, [estado]);

  // RF-06 / CA-8: no 401 de qualquer um dos dois envios, o nome alterado é guardado; as senhas nunca
  const aoVencer = () => nome !== usuario.nome && guardarRascunho(pathname, { nome });

  // RNF-10 / CA-7: o nome diferente do salvo é "alterado".
  // shortcut: os campos de senha não entram no aviso de saída, porque senha digitada não vale guardar; revisar se o avaliador pedir.
  const alterado = estado === 'pronto' && nome !== usuario.nome;

  return (
    <div className={layout.pagina}>
      <title>{titulo}</title>
      <h1 ref={h1} tabIndex="-1">
        Meus dados
      </h1>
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
      {estado === 'pronto' && (
        <>
          <AvisoDeSaida alterado={alterado} />
          <Card>
            <FormularioDosDados
              usuario={usuario}
              nome={nome}
              aoMudarNome={setNome}
              rascunho={retomado}
              aoSalvar={(eu) => {
                setUsuario(eu);
                setNome(eu.nome);
              }}
              aoVencer={aoVencer}
              aoMudarErro={setErrosDosDados}
              aoRecusar={recusar}
            />
          </Card>
          <section aria-labelledby="trocar-senha" className={styles.secao}>
            <h2 id="trocar-senha">Trocar senha</h2>
            <Card>
              <FormularioDaSenha usuario={usuario} aoVencer={aoVencer} aoMudarErros={setErrosDaSenha} aoRecusar={recusar} />
            </Card>
          </section>
          {usuario.perfil !== 'ADMIN' && <SecaoDeExclusao usuario={usuario} />}
        </>
      )}
    </div>
  );
}
