import { useLocation, useNavigate } from 'react-router';
import Button from '../Button/Button';

// RNF-10 / CA-7: volta à tela anterior; aberta direto (key 'default', sem tela anterior no app), vai para a página inicial.
// Com campo alterado, o AvisoDeSaida da página pergunta antes.
export default function BotaoCancelar() {
  const { key } = useLocation();
  const navigate = useNavigate();
  return (
    <Button variant="secondary" onClick={() => (key === 'default' ? navigate('/') : navigate(-1))}>
      Cancelar
    </Button>
  );
}
