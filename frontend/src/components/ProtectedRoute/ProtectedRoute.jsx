import { Navigate } from 'react-router';
import { useSessao } from '../../SessaoProvider';
import layout from '../../styles/pagina-formulario.module.css';
import Alert from '../Alert/Alert';

// RF-06: sem sessão vai ao login; com perfil errado, mensagem. Sem `perfis`, qualquer perfil entra.
export default function ProtectedRoute({ perfis, children }) {
  const { usuario, carregando } = useSessao();

  if (carregando) return <div className={layout.pagina}><p>Carregando...</p></div>;
  if (!usuario) return <Navigate to="/entrar" replace />;
  if (perfis && !perfis.includes(usuario.perfil)) {
    return (
      <div className={layout.pagina}>
        <Alert tipo="erro">Você não tem permissão para acessar esta página.</Alert>
      </div>
    );
  }
  return children;
}
