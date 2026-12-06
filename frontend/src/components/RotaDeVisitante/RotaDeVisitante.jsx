import { Navigate, useLocation } from 'react-router';
import destinoSeguro from '../../destinoSeguro';
import { useSessao } from '../../SessaoProvider';
import layout from '../../styles/pagina-formulario.module.css';

// RF-04 / CA-13, CA-14: telas de acesso (entrar, cadastros, esqueci a senha) são só do visitante; com sessão ativa, a pessoa vai ao
// destino seguro, sem levar mensagem nem e-mail. É conforto, não controle de acesso (RS-10).
export default function RotaDeVisitante({ children }) {
  const { usuario, carregando } = useSessao();
  const { state } = useLocation();

  if (carregando) {
    return (
      <div className={layout.pagina}>
        <title>Carregando · Tsugira</title>
        <p role="status">Carregando...</p>
      </div>
    );
  }
  // RF-06 / CA-7: na ida forçada ao login por sessão vencida o usuário ainda está em memória, e a tela de login deve aparecer
  if (usuario && !state?.sessaoExpirada) {
    return <Navigate replace to={destinoSeguro(state?.destino)} state={{ focarTitulo: true }} />;
  }
  return children;
}
