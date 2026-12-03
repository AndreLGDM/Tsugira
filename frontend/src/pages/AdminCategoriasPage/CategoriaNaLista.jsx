import Button from '../../components/Button/Button';
import Toast from '../../components/Toast/Toast';
import styles from './AdminCategoriasPage.module.css';

// RF-09 / CA-4: a categoria como cartão (abaixo de 768 px) ou como linha da tabela (a partir daí); o CSS esconde a que não vale.
// RNF-10 / CA-1: o nome acessível de cada ação traz o nome da categoria ("Editar Inclusão digital"). Os ids (`editar-4-cartao`,
// `editar-4-tabela`) deixam a página devolver o foco ao botão certo, no cartão ou na linha visível.
function Acoes({ categoria: { id, nome }, variante, abrirEdicao, abrirRemocao }) {
  return (
    <div className={styles.acoes}>
      <Button id={`editar-${id}-${variante}`} aria-label={`Editar ${nome}`} variant="secondary" onClick={abrirEdicao}>
        Editar
      </Button>
      <Button id={`remover-${id}-${variante}`} aria-label={`Remover ${nome}`} variant="secondary" onClick={abrirRemocao}>
        Remover
      </Button>
    </div>
  );
}

// RNF-10 / CA-15: o resultado da ação aparece junto da categoria, no lugar, sem cobrir nada.
const Aviso = ({ aviso, fecharAviso }) => (
  <Toast noLugar aoFechar={fecharAviso}>
    {aviso}
  </Toast>
);

export function CartaoDeCategoria({ aviso, fecharAviso, ...acoes }) {
  return (
    <li className={styles.cartao}>
      <h2 className={styles.nome}>{acoes.categoria.nome}</h2>
      <Acoes {...acoes} variante="cartao" />
      {aviso && <Aviso aviso={aviso} fecharAviso={fecharAviso} />}
    </li>
  );
}

export function LinhaDeCategoria({ aviso, fecharAviso, ...acoes }) {
  return (
    <>
      <tr>
        <th scope="row" className={styles.celulaDoNome}>
          {acoes.categoria.nome}
        </th>
        <td>
          <Acoes {...acoes} variante="tabela" />
        </td>
      </tr>
      {aviso && (
        <tr>
          <td colSpan={2}>
            <Aviso aviso={aviso} fecharAviso={fecharAviso} />
          </td>
        </tr>
      )}
    </>
  );
}
