import { MSG_CARREGAR_FALHOU } from '../../mensagens';
import Alert from '../Alert/Alert';
import Button from '../Button/Button';

// RNF-10 / CA-8: estado de erro das telas que buscam dados, com "Tentar de novo".
export default function ErroAoCarregar({ aoTentarDeNovo }) {
  return (
    <>
      <Alert tipo="erro">{MSG_CARREGAR_FALHOU}</Alert>
      <Button onClick={aoTentarDeNovo}>Tentar de novo</Button>
    </>
  );
}
