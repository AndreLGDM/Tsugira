import formatarData from '../../formatarData';
import { Acoes, Descricao, FormularioDeRejeicao, LinkDaOrganizacao, Status } from './PecasDaOrganizacao';
import styles from './AdminOrganizacoesPage.module.css';

// RF-08 / CA-12: a organização como cartão, abaixo de 768 px. Os dados e as ações são os da linha da tabela.
export default function CartaoDeOrganizacao({ organizacao, controle }) {
  const { nome, cidade, uf, link, status, criadoEm } = organizacao;
  return (
    <li className={styles.cartao}>
      <div className={styles.principal}>
        <h2 className={styles.nome}>{nome}</h2>
        <Descricao organizacao={organizacao} controle={controle} />
        <LinkDaOrganizacao link={link} />
      </div>
      <p className={styles.campo}>
        <span className={styles.rotulo}>Local</span> {cidade}, {uf}
      </p>
      <p className={styles.campo}>
        <span className={styles.rotulo}>Status</span> <Status status={status} />
      </p>
      <p className={styles.campo}>
        <span className={styles.rotulo}>Cadastro</span> {formatarData(criadoEm)}
      </p>
      <Acoes organizacao={organizacao} controle={controle} variante="cartao" />
      {controle.rejeicao && <FormularioDeRejeicao organizacao={organizacao} controle={controle} variante="cartao" />}
    </li>
  );
}
