import { useEffect, useRef, useState } from 'react';
import Alert from '../../components/Alert/Alert';
import Button from '../../components/Button/Button';
import Modal from '../../components/Modal/Modal';
import styles from './MinhasInscricoesPage.module.css';

// UC-24, RF-22 / CA-6, react-components regra 6: a janela é a própria confirmação. Desvio consciente da letra do critério 13: o botão seguro
// é "Voltar" (e não "Cancelar"), para não haver dois "Cancelar" com sentidos opostos (item 8 de cenarios/fatia-5.md).
// `aoCancelar()` é da página: devolve a promessa do pedido e rejeita com o erro da API; no sucesso, a página fecha a janela.
export default function JanelaDeCancelamento({ inscricao, aoCancelar, aoFechar }) {
  const [falha, setFalha] = useState(null); // o objeto novo a cada falha leva o foco ao aviso de novo
  const [enviando, setEnviando] = useState(false);
  const voltar = useRef(null);
  const alerta = useRef(null);

  // foco inicial em "Voltar", nunca no botão destrutivo; vem depois do foco que o Modal põe na janela
  useEffect(() => voltar.current.focus(), []);

  useEffect(() => {
    if (falha) alerta.current?.focus();
  }, [falha]);

  // com o envio em andamento, Voltar e Esc não fecham a janela
  const fechar = () => !enviando && aoFechar();

  async function cancelar(evento) {
    evento.preventDefault();
    setFalha(null);
    setEnviando(true);
    try {
      await aoCancelar();
    } catch (erro) {
      setFalha({ texto: erro.message });
    } finally {
      setEnviando(false);
    }
  }

  return (
    <Modal titulo={`Cancelar a inscrição em "${inscricao.oportunidadeTitulo}"?`} aoFechar={fechar}>
      <form onSubmit={cancelar} noValidate className={styles.formulario}>
        <p className={styles.texto}>Se você já foi aceita, perde a vaga.</p>
        <p className={styles.texto}>A organização deixa de ver seu nome, seu e-mail e sua mensagem.</p>
        {falha && (
          <Alert tipo="erro" ref={alerta}>
            {falha.texto}
          </Alert>
        )}
        <div className={styles.botoes}>
          <Button type="submit" variant="danger" carregando={enviando}>
            Cancelar inscrição
          </Button>
          <Button ref={voltar} variant="secondary" disabled={enviando} onClick={fechar}>
            Voltar
          </Button>
        </div>
      </form>
    </Modal>
  );
}
