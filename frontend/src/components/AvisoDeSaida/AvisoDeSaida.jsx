import { useEffect } from 'react';
import { useBlocker } from 'react-router';
import { useSessao } from '../../SessaoProvider';
import Button from '../Button/Button';
import Modal from '../Modal/Modal';
import styles from './AvisoDeSaida.module.css';

// RNF-10 / CA-7: formulário alterado não se perde sem aviso. Não chama a API. useBlocker exige roteador de dados.
export default function AvisoDeSaida({ alterado }) {
  // RF-06 / CA-8 e UC-04: a ida forçada ao login (sessão vencida) e a navegação do sair(), depois do 204, nunca são bloqueadas.
  const bloqueio = useBlocker(({ nextLocation }) => alterado && !nextLocation.state?.sessaoExpirada && !nextLocation.state?.saiu);

  // UC-04: o Navbar pergunta "Sair sem salvar?" antes do pedido de saída, então precisa saber se há formulário alterado
  const marcar = useSessao()?.marcarFormularioAlterado; // sem SessaoProvider (testes de página), não há a quem avisar
  useEffect(() => {
    marcar?.(alterado);
    return () => marcar?.(false);
  }, [alterado, marcar]);

  // fechar ou recarregar a aba: o aviso é o do próprio navegador
  useEffect(() => {
    if (!alterado) return undefined;
    const aoSairDaAba = (evento) => evento.preventDefault();
    window.addEventListener('beforeunload', aoSairDaAba);
    return () => window.removeEventListener('beforeunload', aoSairDaAba);
  }, [alterado]);

  if (bloqueio.state !== 'blocked') return null;
  return <JanelaSairSemSalvar aoSair={bloqueio.proceed} aoContinuar={bloqueio.reset} />;
}

// A mesma pergunta, para quem navega (aqui) e para quem escolhe "Sair" (Navbar).
export function JanelaSairSemSalvar({ aoSair, aoContinuar }) {
  return (
    <Modal titulo="Sair sem salvar?" aoFechar={aoContinuar}>
      <p className={styles.texto}>O que você preencheu será perdido.</p>
      <div className={styles.acoes}>
        <Button variant="secondary" onClick={aoSair}>
          Sair sem salvar
        </Button>
        <Button onClick={aoContinuar}>Continuar preenchendo</Button>
      </div>
    </Modal>
  );
}
