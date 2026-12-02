import { Navigate, useLocation } from 'react-router';
import { useSessao } from '../../SessaoProvider';
import layout from '../../styles/pagina-formulario.module.css';
import Alert from '../Alert/Alert';

// RF-06: sem sessão vai ao login; com perfil errado, mensagem. Sem `perfis`, qualquer perfil entra.
export default function ProtectedRoute({ perfis, children }) {
  const { usuario, carregando } = useSessao();
  const { pathname, search, hash } = useLocation();

  if (carregando) return <div className={layout.pagina}><p>Carregando...</p></div>;
  if (!usuario) {
    // RF-04 / CA-8: o caminho pedido volta no estado da navegação; a LoginPage o confere com destinoSeguro (RS-43)
    return <Navigate to="/entrar" replace state={{ destino: `${pathname}${search}${hash}` }} />;
  }
  if (perfis && !perfis.includes(usuario.perfil)) {
    return (
      <div className={layout.pagina}>
        <Alert tipo="erro">Você não tem permissão para acessar esta página.</Alert>
      </div>
    );
  }
  return children;
}
