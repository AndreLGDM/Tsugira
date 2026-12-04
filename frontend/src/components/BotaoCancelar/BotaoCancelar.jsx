import { useLocation, useNavigate } from 'react-router';
import Button from '../Button/Button';

// RNF-10 / CA-7: volta à tela anterior; aberta direto (key 'default', sem tela anterior no app), vai para a página inicial.
// Com campo alterado, o AvisoDeSaida da página pergunta antes. `disabled`: durante o envio, a página o desabilita (RNF-09 / CA-2).
export default function BotaoCancelar({ disabled }) {
  const { key } = useLocation();
  const navigate = useNavigate();
  return (
    <Button variant="secondary" disabled={disabled} onClick={() => (key === 'default' ? navigate('/') : navigate(-1))}>
      Cancelar
    </Button>
  );
}
