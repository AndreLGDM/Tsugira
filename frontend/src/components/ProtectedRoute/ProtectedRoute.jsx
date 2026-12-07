import { useEffect, useRef } from 'react';
import { Link, Navigate, useLocation } from 'react-router';
import { useSessao } from '../../SessaoProvider';
import layout from '../../styles/pagina-formulario.module.css';
import Alert from '../Alert/Alert';

// RF-06 / CA-6, RNF-10 / CA-4: a tela de perfil errado tem título próprio, que recebe o foco, e a mensagem logo abaixo
function SemPermissao() {
  const titulo = useRef(null);
  useEffect(() => titulo.current.focus(), []);
  return (
    <div className={layout.pagina}>
      <title>Sem permissão · Tsugira</title>
      <h1 ref={titulo} tabIndex={-1}>Sem permissão</h1>
      <Alert tipo="erro">Esta página é de outro tipo de conta.</Alert>
      <p>
        <Link to="/">Ir para a página inicial</Link>
      </p>
    </div>
  );
}

// RF-06: sem sessão vai ao login (com state.telaProtegida, para a tela de login explicar o motivo); com perfil errado, mensagem. Sem `perfis`, qualquer perfil entra.
export default function ProtectedRoute({ perfis, children }) {
  const { usuario, carregando } = useSessao();
  const { pathname, search, hash } = useLocation();

  // RNF-10 / CA-14: telas sem h1 próprio têm título fixo
  if (carregando) {
    return (
      <div className={layout.pagina}>
        <title>Carregando · Tsugira</title>
        <p>Carregando...</p>
      </div>
    );
  }
  if (!usuario) {
    // RF-04 / CA-8: o caminho pedido volta no estado da navegação; a LoginPage o confere com destinoSeguro (RS-43)
    // RF-06 / CA-9: focarTitulo leva o foco ao h1 "Entrar" na chegada
    return <Navigate to="/entrar" replace state={{ destino: `${pathname}${search}${hash}`, telaProtegida: true, focarTitulo: true }} />;
  }
  if (perfis && !perfis.includes(usuario.perfil)) return <SemPermissao />;
  return children;
}
