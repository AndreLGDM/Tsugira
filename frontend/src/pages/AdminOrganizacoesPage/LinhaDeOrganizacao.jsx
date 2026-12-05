import LinkExterno from '../../components/LinkExterno/LinkExterno';
import formatarData from '../../formatarData';
import { Acoes, Complementos, Descricao, EditadaDepoisDaAprovacao, Status, UltimaDecisao } from './PecasDaOrganizacao';
import styles from './AdminOrganizacoesPage.module.css';

// RF-08 / CA-12: a organização como linha da tabela, a partir de 768 px. O nome é o cabeçalho da linha.
export default function LinhaDeOrganizacao({ organizacao, controle }) {
  const { nome, cidade, uf, link, status, criadoEm } = organizacao;
  return (
    <>
      <tr>
        <th scope="row" className={styles.celulaDoNome}>
          <span className={styles.nome}>{nome}</span>
          <Descricao organizacao={organizacao} controle={controle} />
          <LinkExterno link={link} />
        </th>
        <td>
          {cidade}, {uf}
        </td>
        <td>
          <Status status={status} />
          <EditadaDepoisDaAprovacao organizacao={organizacao} controle={controle} />
          <UltimaDecisao organizacao={organizacao} />
        </td>
        <td>{formatarData(criadoEm)}</td>
        <td>
          <Acoes organizacao={organizacao} controle={controle} variante="tabela" />
        </td>
      </tr>
      {(controle.erro || controle.rejeicao || controle.aviso) && (
        <tr>
          <td colSpan={5}>
            <Complementos organizacao={organizacao} controle={controle} variante="tabela" />
          </td>
        </tr>
      )}
    </>
  );
}
