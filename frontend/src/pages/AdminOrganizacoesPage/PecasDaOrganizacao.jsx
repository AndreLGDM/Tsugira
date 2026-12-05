import { Link } from 'react-router';
import Alert from '../../components/Alert/Alert';
import Button from '../../components/Button/Button';
import FormField from '../../components/FormField/FormField';
import Toast from '../../components/Toast/Toast';
import formatarData from '../../formatarData';
import { STATUS_ORGANIZACAO } from '../../textosDeLista';
import styles from './AdminOrganizacoesPage.module.css';

const LIMITE_DA_DESCRICAO = 160; // acima disso o texto é resumido em 3 linhas, com o botão "Ver descrição completa"

// Peças que o cartão (abaixo de 768 px) e a linha da tabela (a partir daí) repetem. `controle` vem da página (ver controleDe):
// o estado de cada organização é um só, e as duas marcações o mostram, uma escondida pelo CSS.

// RF-08 / CA-12: até 3 linhas; só o texto acima de 160 caracteres é resumido, e ele tem o botão para ler tudo.
export function Descricao({ organizacao, controle }) {
  const longa = organizacao.descricao.length > LIMITE_DA_DESCRICAO;
  return (
    <>
      <p className={`${styles.descricao} ${longa && !controle.expandida ? styles.resumida : ''}`}>{organizacao.descricao}</p>
      {longa && (
        <button type="button" className={styles.alternar} aria-expanded={controle.expandida} onClick={controle.alternar}>
          {controle.expandida ? 'Mostrar menos' : 'Ver descrição completa'}
        </button>
      )}
    </>
  );
}

// O status vem sempre escrito; a cor só reforça. Na lista "Conta excluída" (RF-08 / CA-33) ele dá lugar à data da exclusão, ou só ao aviso
// quando a conta foi excluída antes de a data ser gravada.
export function Status({ organizacao: { status, contaExcluidaEm }, controle }) {
  if (controle.somenteLeitura)
    return <span className={styles.status}>{contaExcluidaEm ? `Conta excluída em ${formatarData(contaExcluidaEm.slice(0, 10))}` : 'Conta excluída'}</span>;
  return (
    <span className={styles.status} data-status={status}>
      {STATUS_ORGANIZACAO[status]}
    </span>
  );
}

// RF-08 / CA-25: a rejeição, com a data (sem a hora) e o motivo. A REJEITADA só consulta e diz como volta para análise (CA-34); a PENDENTE
// que já foi rejeitada mostra "Rejeitada antes", do histórico.
export const temUltimaDecisao = ({ status, ultimaDecisao }) => ultimaDecisao?.decisao === 'REJEITADA' && (status === 'REJEITADA' || status === 'PENDENTE');

export function UltimaDecisao({ organizacao }) {
  if (!temUltimaDecisao(organizacao)) return null;
  const { status, ultimaDecisao } = organizacao;
  const data = formatarData(ultimaDecisao.decididoEm.slice(0, 10));
  if (status === 'REJEITADA')
    return (
      <>
        <p className={styles.campo}>
          Rejeitada em {data}. Motivo: {ultimaDecisao.motivo}
        </p>
        <p className={styles.campo}>Ela volta para análise se a organização corrigir os dados.</p>
      </>
    );
  return (
    <p className={styles.campo}>
      Rejeitada antes em {data}. Motivo: {ultimaDecisao.motivo}
    </p>
  );
}

// RF-08 / CA-24, RS-48: o perfil mudou depois da aprovação, e o ADMIN precisa saber.
export function EditadaDepoisDaAprovacao({ organizacao: { status, editadoEm, ultimaDecisao }, controle }) {
  if (controle.somenteLeitura || status !== 'APROVADA' || !editadoEm || !ultimaDecisao || editadoEm <= ultimaDecisao.decididoEm) return null;
  return <p className={styles.campo}>Editada depois da aprovação em {formatarData(editadoEm.slice(0, 10))}</p>;
}

// RF-08 / CA-27: o nome acessível começa pelo rótulo visível e traz o nome da organização ("Aprovar Grupo Mulheres em Rede").
// Os ids (`aprovar-1-cartao`, `rejeitar-1-tabela`) deixam a página devolver o foco ao botão certo, no cartão ou na linha visível.
// "Aprovar" só na PENDENTE (CA-34); "Rejeitar" na PENDENTE e na APROVADA; "Ver histórico" em todas. Na lista "Conta excluída" só o histórico (CA-33).
export function Acoes({ organizacao, controle, variante }) {
  const { id, nome, status } = organizacao;
  return (
    <div className={styles.acoes}>
      {!controle.somenteLeitura && status === 'PENDENTE' && (
        <Button id={`aprovar-${id}-${variante}`} aria-label={`Aprovar ${nome}`} carregando={controle.ocupada} onClick={controle.abrirAprovacao}>
          Aprovar
        </Button>
      )}
      {!controle.somenteLeitura && status !== 'REJEITADA' && (
        <Button id={`rejeitar-${id}-${variante}`} aria-label={`Rejeitar ${nome}`} variant="secondary" carregando={controle.ocupada} onClick={controle.abrirRejeicao}>
          Rejeitar
        </Button>
      )}
      <Link id={`historico-${id}-${variante}`} to={`/admin/organizacoes/${id}/historico`} state={{ nome }} aria-label={`Ver histórico de ${nome}`} className={styles.historico}>
        Ver histórico
      </Link>
    </div>
  );
}

// RF-08 / CA-3, CA-26: o motivo; `variante` ("cartao" ou "tabela") mantém os ids únicos, já que as duas marcações estão no documento.
export function FormularioDeRejeicao({ organizacao, controle, variante }) {
  return (
    <form onSubmit={controle.enviarRejeicao} noValidate className={styles.rejeicao}>
      <FormField
        id={`motivo-${organizacao.id}-${variante}`}
        label="Motivo da rejeição"
        type="textarea"
        rows="3"
        autoComplete="off"
        obrigatorio
        dica="A organização vai ler este motivo. Diga o que ela precisa corrigir, em linguagem simples."
        limite={[10, 500]}
        value={controle.rejeicao.motivo}
        onChange={({ target }) => controle.mudarMotivo(target.value)}
        onBlur={controle.sairDoMotivo}
        erro={controle.rejeicao.erro}
      />
      <div className={styles.botoes}>
        <Button type="submit" carregando={controle.ocupada}>
          Enviar rejeição
        </Button>
        <Button variant="secondary" disabled={controle.ocupada} onClick={controle.fecharRejeicao}>
          Cancelar
        </Button>
      </div>
    </form>
  );
}

// RF-08 / CA-28, CA-29: o que vem abaixo da organização, no cartão e na linha: o erro da ação, o motivo da rejeição e o aviso do resultado.
export function Complementos({ organizacao, controle, variante }) {
  return (
    <>
      {controle.erro && (
        <Alert id={`erro-${organizacao.id}-${variante}`} tipo="erro">
          {controle.erro}
        </Alert>
      )}
      {controle.rejeicao && <FormularioDeRejeicao organizacao={organizacao} controle={controle} variante={variante} />}
      {controle.aviso && (
        <Toast noLugar aoFechar={controle.fecharAviso}>
          {controle.aviso}
        </Toast>
      )}
    </>
  );
}
