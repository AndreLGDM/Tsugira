import Button from '../../components/Button/Button';
import FormField from '../../components/FormField/FormField';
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

// RS-21: só https vira link; o resto aparece como texto.
export function LinkDaOrganizacao({ link }) {
  if (link?.startsWith('https://')) {
    return (
      <p className={styles.link}>
        <a href={link} target="_blank" rel="noopener noreferrer">
          {link}
          <span className={styles.oculto}> (abre em outra aba)</span>
        </a>
      </p>
    );
  }
  return link ? <p className={styles.link}>{link}</p> : null;
}

// O status vem sempre escrito; a cor só reforça.
export function Status({ status }) {
  return (
    <span className={styles.status} data-status={status}>
      {STATUS_ORGANIZACAO[status]}
    </span>
  );
}

// "Aprovar" não aparece para quem já está aprovada, nem "Rejeitar" para quem já está rejeitada.
// Os ids (`aprovar-1-cartao`, `rejeitar-1-tabela`) deixam a página devolver o foco ao botão que restou, no cartão ou na linha visível.
export function Acoes({ organizacao, controle, variante }) {
  return (
    <div className={styles.acoes}>
      {organizacao.status !== 'APROVADA' && (
        <Button id={`aprovar-${organizacao.id}-${variante}`} carregando={controle.ocupada} onClick={controle.aprovar}>
          Aprovar
        </Button>
      )}
      {organizacao.status !== 'REJEITADA' && (
        <Button id={`rejeitar-${organizacao.id}-${variante}`} variant="secondary" disabled={controle.ocupada} onClick={controle.abrirRejeicao}>
          Rejeitar
        </Button>
      )}
    </div>
  );
}

// RF-08 / CA-3: o motivo; `variante` ("cartao" ou "tabela") mantém os ids únicos, já que as duas marcações estão no documento.
export function FormularioDeRejeicao({ organizacao, controle, variante }) {
  return (
    <form onSubmit={controle.enviarRejeicao} noValidate className={styles.rejeicao}>
      <FormField
        id={`motivo-${organizacao.id}-${variante}`}
        label="Motivo da rejeição"
        type="textarea"
        rows="3"
        obrigatorio
        dica="De 10 a 500 caracteres. O responsável vê este motivo."
        value={controle.rejeicao.motivo}
        onChange={({ target }) => controle.mudarMotivo(target.value)}
        onBlur={controle.sairDoMotivo}
        erro={controle.rejeicao.erro}
      />
      <div className={styles.botoes}>
        <Button type="submit" carregando={controle.ocupada}>
          Enviar rejeição
        </Button>
        <Button variant="secondary" onClick={controle.fecharRejeicao}>
          Cancelar
        </Button>
      </div>
    </form>
  );
}
