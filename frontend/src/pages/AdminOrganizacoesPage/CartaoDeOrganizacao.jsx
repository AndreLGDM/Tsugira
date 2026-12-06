import AvisoDeCidade from '../../components/AvisoDeCidade/AvisoDeCidade';
import LinkExterno from '../../components/LinkExterno/LinkExterno';
import formatarData from '../../formatarData';
import { Acoes, Complementos, Descricao, EditadaDepoisDaAprovacao, Status, UltimaDecisao } from './PecasDaOrganizacao';
import styles from './AdminOrganizacoesPage.module.css';

// RF-08 / CA-12: a organização como cartão, abaixo de 768 px. Os dados e as ações são os da linha da tabela.
export default function CartaoDeOrganizacao({ organizacao, controle }) {
  const { nome, cidade, uf, link, criadoEm } = organizacao;
  return (
    <li className={styles.cartao}>
      <div className={styles.principal}>
        <h3 className={styles.nome}>{nome}</h3>
        <Descricao organizacao={organizacao} controle={controle} />
        <LinkExterno link={link} />
      </div>
      <p className={styles.campo}>
        <span className={styles.rotulo}>Local</span> {cidade}, {uf}
      </p>
      {organizacao.cidadeForaDaLista && <AvisoDeCidade />}
      <p className={styles.campo}>
        <span className={styles.rotulo}>Status</span> <Status organizacao={organizacao} controle={controle} />
      </p>
      <p className={styles.campo}>
        <span className={styles.rotulo}>Cadastro</span> {formatarData(criadoEm)}
      </p>
      <EditadaDepoisDaAprovacao organizacao={organizacao} controle={controle} />
      <UltimaDecisao organizacao={organizacao} />
      <Acoes organizacao={organizacao} controle={controle} variante="cartao" />
      <Complementos organizacao={organizacao} controle={controle} variante="cartao" />
    </li>
  );
}
