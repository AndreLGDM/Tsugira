import { useEffect, useRef, useState } from 'react';
import Alert from '../../components/Alert/Alert';
import Button from '../../components/Button/Button';
import FormField from '../../components/FormField/FormField';
import Modal from '../../components/Modal/Modal';
import { semConfirmacao } from '../../mensagens';
import { PERFIL } from '../../textosDeLista';
import { validarMotivo } from '../../validacao';
import styles from './AdminUsuariosPage.module.css';

const DICA_DO_MOTIVO = 'Fica registrado no histórico da conta. De 10 a 500 caracteres.';
const TEXTO_DA_ORGANIZACAO = 'As oportunidades desta organização continuam publicadas. Para tirá-las do ar, rejeite a organização.';

// UC-32, RF-25 / CA-7, CA-8, RS-51, react-components regra 6: a janela de desativar a conta é a própria confirmação, com o motivo dentro dela.
// `aoDesativar(motivo)` é da página: devolve a promessa do pedido, rejeita com o erro da API e, no sucesso, fecha a janela. O motivo vale no valor
// bruto, como no servidor. A página que quiser o "Erro: " no título da aba (RNF-10 / CA-14) recebe a mensagem do motivo em `aoMudarErro` (vazia ao
// corrigir ou fechar) e `aoRecusar` a cada envio recusado.
export default function JanelaDeDesativacao({ usuario, aoDesativar, aoFechar, aoMudarErro, aoRecusar }) {
  const [motivo, setMotivo] = useState('');
  const [erroDoMotivo, setErroDoMotivo] = useState();
  const [falha, setFalha] = useState(null); // o objeto novo a cada falha leva o foco ao aviso de novo
  const [enviando, setEnviando] = useState(false);
  const campo = useRef(null);
  const alerta = useRef(null);

  // critério 13: foco inicial no motivo, nunca no botão destrutivo; vem depois do foco que o Modal põe na janela
  useEffect(() => campo.current.focus(), []);

  useEffect(() => {
    if (falha) alerta.current?.focus();
  }, [falha]);

  useEffect(() => {
    aoMudarErro?.(erroDoMotivo);
    return () => aoMudarErro?.(undefined);
  }, [erroDoMotivo]);

  // com o envio em andamento, Cancelar e Esc não fecham a janela
  const fechar = () => !enviando && aoFechar();

  async function desativar(evento) {
    evento.preventDefault();
    setFalha(null);
    const invalido = validarMotivo(motivo);
    setErroDoMotivo(invalido);
    if (invalido) {
      aoRecusar?.();
      return campo.current.focus();
    }

    setEnviando(true);
    try {
      await aoDesativar(motivo);
    } catch (erro) {
      if (erro.campos?.motivo) {
        setErroDoMotivo(erro.campos.motivo); // RS-17: a mensagem da API fica ao lado do campo
        campo.current.focus();
        aoRecusar?.();
      } else {
        setFalha({ texto: semConfirmacao(erro) ? `Não foi possível desativar a conta de '${usuario.nome}'. Verifique sua conexão e tente de novo.` : erro.message });
      }
    } finally {
      setEnviando(false);
    }
  }

  return (
    <Modal titulo={`Desativar a conta de "${usuario.nome}"?`} aoFechar={fechar}>
      <form onSubmit={desativar} noValidate className={styles.formulario}>
        <p className={styles.dado}>E-mail: {usuario.email}</p>
        <p className={styles.dado}>Perfil: {PERFIL[usuario.perfil]}</p>
        <p className={styles.dado}>A pessoa não vai conseguir entrar até a conta ser reativada.</p>
        {usuario.perfil === 'ORGANIZACAO' && <p className={styles.dado}>{TEXTO_DA_ORGANIZACAO}</p>}
        <FormField
          id="motivo"
          ref={campo}
          label="Motivo"
          type="textarea"
          rows="3"
          autoComplete="off"
          obrigatorio
          dica={DICA_DO_MOTIVO}
          limite={[10, 500]}
          contagem={(valor) => valor.length}
          autoCapitalize="sentences"
          value={motivo}
          onChange={({ target }) => {
            setMotivo(target.value);
            if (erroDoMotivo) setErroDoMotivo(validarMotivo(target.value));
          }}
          onBlur={() => motivo && setErroDoMotivo((atual) => validarMotivo(motivo) ?? atual)}
          erro={erroDoMotivo}
        />
        {falha && (
          <Alert tipo="erro" ref={alerta}>
            {falha.texto}
          </Alert>
        )}
        <div className={styles.botoes}>
          <Button type="submit" variant="danger" carregando={enviando}>
            Desativar conta
          </Button>
          <Button variant="secondary" disabled={enviando} onClick={fechar}>
            Cancelar
          </Button>
        </div>
      </form>
    </Modal>
  );
}
