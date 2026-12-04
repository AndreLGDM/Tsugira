import { useEffect, useRef } from 'react';
import Alert from '../../components/Alert/Alert';
import Button from '../../components/Button/Button';
import Card from '../../components/Card/Card';
import formatarData from '../../formatarData';
import { STATUS_INSCRICAO } from '../../textosDeLista';
import styles from './InscricoesOportunidadePage.module.css';

// UC-19, UC-20, RF-23, RF-24: um inscrito da lista, com "Aceitar" e "Recusar". O `id` e o `tabIndex` deixam a página levar o foco à linha. `alterando`
// é o status em andamento nesta linha (ou null); `erro` é o aviso da última alteração que falhou, junto dos botões (um objeto novo a cada falha
// leva o foco a ele, RNF-10 / CA-4). `aoAceitar()` e `aoRecusar()` são da página.
export default function InscritoNaLista({ inscrito, alterando, erro, aoAceitar, aoRecusar }) {
  const alerta = useRef(null);

  useEffect(() => {
    if (erro) alerta.current?.focus();
  }, [erro]);

  return (
    <li id={`inscrito-${inscrito.id}`} tabIndex="-1" className={styles.item}>
      <Card>
        <h3 className={styles.nome}>{inscrito.nome}</h3>
        <p className={styles.texto}>{inscrito.email}</p>
        <p className={styles.texto}>Inscrição feita em {formatarData(inscrito.criadoEm.slice(0, 10))}</p>
        <p className={styles.texto}>
          Status: <strong aria-live="polite">{STATUS_INSCRICAO[inscrito.status]}</strong>
        </p>
        {inscrito.mensagem && (
          <>
            <p className={styles.rotulo}>Mensagem</p>
            <p className={styles.mensagem}>{inscrito.mensagem}</p>
          </>
        )}
        {erro && (
          <Alert tipo="erro" ref={alerta}>
            {erro.texto}
          </Alert>
        )}
        <div className={styles.acoes}>
          {inscrito.status !== 'ACEITA' && (
            <Button aria-label={`Aceitar inscrição de ${inscrito.nome}`} carregando={alterando === 'ACEITA'} disabled={Boolean(alterando)} onClick={aoAceitar}>
              Aceitar
            </Button>
          )}
          {inscrito.status !== 'RECUSADA' && (
            <Button variant="secondary" aria-label={`Recusar inscrição de ${inscrito.nome}`} disabled={Boolean(alterando)} onClick={aoRecusar}>
              Recusar
            </Button>
          )}
        </div>
      </Card>
    </li>
  );
}
