import { useEffect } from 'react';
import { useBlocker } from 'react-router';
import Button from '../Button/Button';
import Modal from '../Modal/Modal';
import styles from './AvisoDeSaida.module.css';

// RNF-10 / CA-7: formulário alterado não se perde sem aviso. Não chama a API. useBlocker exige roteador de dados.
export default function AvisoDeSaida({ alterado }) {
  // RF-06 / CA-8: a ida forçada ao login (sessão vencida) nunca é bloqueada.
  const bloqueio = useBlocker(({ nextLocation }) => alterado && !nextLocation.state?.sessaoExpirada);

  // fechar ou recarregar a aba: o aviso é o do próprio navegador
  useEffect(() => {
    if (!alterado) return undefined;
    const aoSairDaAba = (evento) => evento.preventDefault();
    window.addEventListener('beforeunload', aoSairDaAba);
    return () => window.removeEventListener('beforeunload', aoSairDaAba);
  }, [alterado]);

  if (bloqueio.state !== 'blocked') return null;
  return (
    <Modal titulo="Sair sem salvar?" aoFechar={bloqueio.reset}>
      <p className={styles.texto}>O que você preencheu será perdido.</p>
      <div className={styles.acoes}>
        <Button variant="secondary" onClick={bloqueio.proceed}>
          Sair sem salvar
        </Button>
        <Button onClick={bloqueio.reset}>Continuar preenchendo</Button>
      </div>
    </Modal>
  );
}
