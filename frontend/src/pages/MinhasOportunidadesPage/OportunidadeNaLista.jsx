import Button from '../../components/Button/Button';
import CartaoDeOportunidade from '../../components/CartaoDeOportunidade/CartaoDeOportunidade';
import LinkComoBotao from '../../components/LinkComoBotao/LinkComoBotao';
import Toast from '../../components/Toast/Toast';
import formatarData from '../../formatarData';
import styles from './MinhasOportunidadesPage.module.css';

// RF-12 / CA-3, RS-50: a removida pelo ADMIN fica na lista, sem ações, com a data e o motivo (o ponto final do motivo não se repete).
const avisoDaRemocao = ({ removidaPeloAdminEm, motivoRemocao }) =>
  `Removida pelo administrador em ${formatarData(removidaPeloAdminEm.slice(0, 10))}. Motivo: ${motivoRemocao}${motivoRemocao.endsWith('.') ? '' : '.'}`;

// RF-12: um cartão da lista. `podeEditar` é falso quando a organização não está aprovada (RF-12 / CA-6). O `id` e o `tabIndex` deixam a
// página levar o foco ao cartão; o `aviso` (resultado de uma ação) fica logo abaixo dele, no lugar, sem cobrir nada (RNF-10 / CA-15).
export default function OportunidadeNaLista({ oportunidade, podeEditar, origem, aviso, fecharAviso, aoRemover }) {
  const removidaPeloAdmin = Boolean(oportunidade.removidaPeloAdminEm);
  return (
    <li id={`oportunidade-${oportunidade.id}`} tabIndex="-1" className={styles.item}>
      <CartaoDeOportunidade oportunidade={oportunidade} situacao={removidaPeloAdmin ? undefined : oportunidade.aberta ? 'Aberta' : 'Encerrada'}>
        {removidaPeloAdmin ? (
          <p className={styles.removida}>{avisoDaRemocao(oportunidade)}</p>
        ) : (
          <div className={styles.acoes}>
            {podeEditar && (
              <LinkComoBotao
                variant="secondary"
                to={`/minhas-oportunidades/${oportunidade.id}/editar`}
                state={{ origem }}
                aria-label={`Editar ${oportunidade.titulo}`}
              >
                Editar
              </LinkComoBotao>
            )}
            <Button variant="secondary" aria-label={`Remover ${oportunidade.titulo}`} onClick={aoRemover}>
              Remover
            </Button>
          </div>
        )}
      </CartaoDeOportunidade>
      {aviso && (
        <Toast noLugar aoFechar={fecharAviso}>
          {aviso}
        </Toast>
      )}
    </li>
  );
}
