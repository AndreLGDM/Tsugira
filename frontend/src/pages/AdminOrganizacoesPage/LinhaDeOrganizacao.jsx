import AvisoDeCidade from '../../components/AvisoDeCidade/AvisoDeCidade';
import LinkExterno from '../../components/LinkExterno/LinkExterno';
import formatarData from '../../formatarData';
import { Acoes, Complementos, Descricao, EditadaDepoisDaAprovacao, Status, temUltimaDecisao, UltimaDecisao } from './PecasDaOrganizacao';
import styles from './AdminOrganizacoesPage.module.css';

// RF-08 / CA-12: a organização como linha da tabela, a partir de 768 px. O nome é o cabeçalho da linha.
export default function LinhaDeOrganizacao({ organizacao, controle }) {
  const { nome, cidade, uf, link, criadoEm } = organizacao;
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
          {organizacao.cidadeForaDaLista && <AvisoDeCidade />}
        </td>
        <td>
          <Status organizacao={organizacao} controle={controle} />
          <EditadaDepoisDaAprovacao organizacao={organizacao} controle={controle} />
        </td>
        <td>{formatarData(criadoEm)}</td>
        <td>
          <Acoes organizacao={organizacao} controle={controle} variante="tabela" />
        </td>
      </tr>
      {(controle.erro || controle.rejeicao || controle.aviso || temUltimaDecisao(organizacao)) && (
        <tr>
          <td colSpan={5}>
            {/* a coluna Status é estreita: o texto longo da rejeição fica na linha de baixo, com a largura toda */}
            <UltimaDecisao organizacao={organizacao} />
            <Complementos organizacao={organizacao} controle={controle} variante="tabela" />
          </td>
        </tr>
      )}
    </>
  );
}
