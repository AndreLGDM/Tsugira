import { useEffect, useRef } from 'react';
import Alert from '../../components/Alert/Alert';
import Button from '../../components/Button/Button';
import { PERFIL, SITUACAO_USUARIO } from '../../textosDeLista';
import styles from './AdminUsuariosPage.module.css';

// UC-31, UC-32, RF-25 / CA-1, CA-9, CA-10: um usuário da lista, com a ação, o resultado e o erro dela logo abaixo. Cartão no celular e linha de
// quatro colunas a partir de 768 px, na mesma marcação. `controle` vem da página. A região `role="status"` existe desde que o item monta (ARIA22).
export default function UsuarioNaLista({ usuario, controle }) {
  const { id, nome, email, perfil, ativo } = usuario;
  const aviso = useRef(null);
  // critério 1: o resultado fica na área visível, mesmo no último item da página (o jsdom não tem scrollIntoView)
  useEffect(() => {
    if (controle.aviso) aviso.current.scrollIntoView?.({ block: 'nearest' });
  }, [controle.aviso]);
  return (
    <li className={styles.item}>
      <div className={styles.identidade}>
        <p className={styles.nome}>{nome}</p>
        <p className={styles.email}>{email}</p>
      </div>
      <p className={styles.campo}>
        <span className={styles.rotulo}>Perfil</span> {PERFIL[perfil]}
      </p>
      <p className={styles.campo}>
        <span className={styles.rotulo}>Situação</span> {SITUACAO_USUARIO[ativo]}
      </p>
      <div className={styles.acao}>
        {controle.propria ? (
          <p className={styles.propria}>Esta é a sua conta.</p>
        ) : (
          <Button
            id={`acao-${id}`}
            variant="secondary"
            aria-label={`${ativo ? 'Desativar' : 'Reativar'} ${nome}`}
            carregando={controle.ocupado}
            onClick={ativo ? controle.abrirDesativacao : controle.reativar}
          >
            {ativo ? 'Desativar' : 'Reativar'}
          </Button>
        )}
      </div>
      <p ref={aviso} role="status" className={styles.aviso}>
        {controle.aviso}
      </p>
      {controle.erro && <Alert tipo="erro">{controle.erro}</Alert>}
    </li>
  );
}
