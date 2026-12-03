import { useEffect, useRef, useState } from 'react';
import Button from '../../components/Button/Button';
import FormField from '../../components/FormField/FormField';
import Modal from '../../components/Modal/Modal';
import formatarData from '../../formatarData';
import { STATUS_ORGANIZACAO } from '../../textosDeLista';
import styles from './AdminOrganizacoesPage.module.css';

const LIMITE_DA_DESCRICAO = 160; // acima disso o texto é resumido em 3 linhas, com o botão "Ver descrição completa"

// Espelha o RejeicaoRequest do backend (RS-17): de 10 a 500 caracteres, aparados.
function validarMotivo(motivo) {
  const texto = motivo.trim();
  if (!texto) return 'Informe o motivo da rejeição.';
  return texto.length < 10 || texto.length > 500 ? 'O motivo deve ter de 10 a 500 caracteres.' : undefined;
}

// UC-25, UC-26, UC-27: uma organização da lista, com os dados, a descrição resumida e as ações do ADMIN.
// `aoAprovar()` e `aoRejeitar(motivo)` chamam a API (quem as passa atualiza a lista); `aoRejeitar` rejeita com `erro.campos` no 400.
export default function OrganizacaoItem({ organizacao, ocupada, aoAprovar, aoRejeitar }) {
  const { id, nome, descricao, cidade, uf, link, status, criadoEm } = organizacao;
  const [expandida, setExpandida] = useState(false);
  const [rejeitando, setRejeitando] = useState(false);
  const [motivo, setMotivo] = useState('');
  const [erroDoMotivo, setErroDoMotivo] = useState();
  const [confirmando, setConfirmando] = useState(false);
  const formulario = useRef(null);
  const idDoMotivo = `motivo-${id}`;
  const longa = descricao.length > LIMITE_DA_DESCRICAO;

  // o foco vai ao campo do motivo quando ele abre
  useEffect(() => {
    if (rejeitando) formulario.current.elements[idDoMotivo].focus();
  }, [rejeitando, idDoMotivo]);

  async function rejeitar() {
    setConfirmando(false);
    try {
      await aoRejeitar(motivo.trim());
      setRejeitando(false);
      setMotivo('');
    } catch (erro) {
      setErroDoMotivo(erro.campos?.motivo); // RF-08 / CA-3: o 400 em `motivo` fica junto ao campo; outro erro aparece na página
    }
  }

  function enviarRejeicao(evento) {
    evento.preventDefault();
    const mensagem = validarMotivo(motivo);
    setErroDoMotivo(mensagem);
    if (mensagem) return;
    // RF-08 / CA-9, RNF-09 regra 6: rejeitar organização aprovada pede confirmação; a pendente e a rejeitada, não
    if (status === 'APROVADA') setConfirmando(true);
    else rejeitar();
  }

  return (
    <li className={styles.item}>
      <div className={styles.principal}>
        <h2 className={styles.nome}>{nome}</h2>
        <p className={`${styles.descricao} ${longa && !expandida ? styles.resumida : ''}`}>{descricao}</p>
        {longa && (
          <button type="button" className={styles.alternar} aria-expanded={expandida} onClick={() => setExpandida(!expandida)}>
            {expandida ? 'Mostrar menos' : 'Ver descrição completa'}
          </button>
        )}
        {/* RS-21: só https vira link; o resto aparece como texto */}
        {link?.startsWith('https://') ? (
          <p className={styles.link}>
            <a href={link} target="_blank" rel="noopener noreferrer">
              {link}
              <span className={styles.aviso}> (abre em outra aba)</span>
            </a>
          </p>
        ) : (
          link && <p className={styles.link}>{link}</p>
        )}
      </div>
      <p className={styles.campo}>
        <span className={styles.rotulo}>Local</span> {cidade}, {uf}
      </p>
      <p className={styles.campo}>
        <span className={styles.rotulo}>Status</span> <span className={styles.status} data-status={status}>{STATUS_ORGANIZACAO[status]}</span>
      </p>
      <p className={styles.campo}>
        <span className={styles.rotulo}>Cadastro</span> {formatarData(criadoEm)}
      </p>
      <div className={styles.acoes}>
        {status !== 'APROVADA' && (
          <Button carregando={ocupada} onClick={aoAprovar}>
            Aprovar
          </Button>
        )}
        {status !== 'REJEITADA' && (
          <Button variant="secondary" disabled={ocupada} onClick={() => setRejeitando(true)}>
            Rejeitar
          </Button>
        )}
      </div>
      {rejeitando && (
        <form ref={formulario} onSubmit={enviarRejeicao} noValidate className={styles.rejeicao}>
          <FormField
            id={idDoMotivo}
            label="Motivo da rejeição"
            type="textarea"
            rows="3"
            obrigatorio
            dica="De 10 a 500 caracteres. O responsável vê este motivo."
            value={motivo}
            onChange={({ target }) => {
              setMotivo(target.value);
              setErroDoMotivo(undefined);
            }}
            erro={erroDoMotivo}
          />
          <div className={styles.botoes}>
            <Button type="submit" carregando={ocupada}>
              Enviar rejeição
            </Button>
            <Button variant="secondary" onClick={() => setRejeitando(false)}>
              Cancelar
            </Button>
          </div>
        </form>
      )}
      {confirmando && (
        <Modal titulo="Rejeitar organização?" aoFechar={() => setConfirmando(false)}>
          <p className={styles.confirmacao}>Rejeitar a organização &apos;{nome}&apos;? As oportunidades dela deixam de aparecer na busca.</p>
          <div className={styles.botoes}>
            <Button onClick={rejeitar}>Rejeitar</Button>
            <Button variant="secondary" onClick={() => setConfirmando(false)}>
              Cancelar
            </Button>
          </div>
        </Modal>
      )}
    </li>
  );
}
