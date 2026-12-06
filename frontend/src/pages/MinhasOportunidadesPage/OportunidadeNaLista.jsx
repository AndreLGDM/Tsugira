import Alert from '../../components/Alert/Alert';
import AvisoDeCidade from '../../components/AvisoDeCidade/AvisoDeCidade';
import Button from '../../components/Button/Button';
import CartaoDeOportunidade from '../../components/CartaoDeOportunidade/CartaoDeOportunidade';
import LinkComoBotao from '../../components/LinkComoBotao/LinkComoBotao';
import Toast from '../../components/Toast/Toast';
import formatarData from '../../formatarData';
import { AVISO_DE_CIDADE } from '../../textosDeLista';
import styles from './MinhasOportunidadesPage.module.css';

// RF-12 / CA-3, RS-50: a removida pelo ADMIN fica na lista, sem ações, com a data e o motivo (o ponto final do motivo não se repete).
const avisoDaRemocao = ({ removidaPeloAdminEm, motivoRemocao }) =>
  `Removida pelo administrador em ${formatarData(removidaPeloAdminEm.slice(0, 10))}. Motivo: ${motivoRemocao}${motivoRemocao.endsWith('.') ? '' : '.'}`;

// RF-12, RF-23 / CA-8: um cartão da lista ("Ver inscrições" leva o título no estado da navegação). `podeEditar` é falso quando a organização não está aprovada (RF-12 / CA-6). O `id` e o `tabIndex` deixam a
// página levar o foco ao cartão; o `aviso` (resultado de uma ação) fica logo abaixo dele, ou logo acima com `avisoAntes` (no lugar do cartão
// removido), sem cobrir nada (RNF-10 / CA-15).
export default function OportunidadeNaLista({ oportunidade, podeEditar, origem, aviso, avisoAntes, fecharAviso, aoRemover }) {
  const removidaPeloAdmin = Boolean(oportunidade.removidaPeloAdminEm);
  return (
    <li id={`oportunidade-${oportunidade.id}`} tabIndex="-1" className={styles.item}>
      {aviso && avisoAntes && (
        <Toast noLugar aoFechar={fecharAviso}>
          {aviso}
        </Toast>
      )}
      <CartaoDeOportunidade
        oportunidade={oportunidade}
        situacao={removidaPeloAdmin ? 'Removida' : oportunidade.aberta ? 'Aberta' : 'Encerrada'}
        /* RF-12 / CA-7: o dado antigo é avisado só a quem pode corrigi-lo, logo depois da linha da cidade; a removida pelo ADMIN não tem ação */
        aposACidade={
          !removidaPeloAdmin && oportunidade.cidadeForaDaLista && <AvisoDeCidade>{AVISO_DE_CIDADE}{podeEditar && ' Veja os detalhes em Editar.'}</AvisoDeCidade>
        }
      >
        {removidaPeloAdmin ? (
          <div className={styles.removida}>
            <Alert tipo="informativo">{avisoDaRemocao(oportunidade)}</Alert>
          </div>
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
            {podeEditar && (
              <LinkComoBotao
                variant="secondary"
                to={`/minhas-oportunidades/${oportunidade.id}/inscricoes`}
                state={{ titulo: oportunidade.titulo }}
                aria-label={`Ver inscrições em ${oportunidade.titulo}`}
              >
                Ver inscrições
              </LinkComoBotao>
            )}
            <Button variant="secondary" aria-label={`Remover ${oportunidade.titulo}`} onClick={aoRemover}>
              Remover
            </Button>
          </div>
        )}
      </CartaoDeOportunidade>
      {aviso && !avisoAntes && (
        <Toast noLugar aoFechar={fecharAviso}>
          {aviso}
        </Toast>
      )}
    </li>
  );
}
