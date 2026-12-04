import { useEffect, useRef, useState } from 'react';
import Alert from '../../components/Alert/Alert';
import Button from '../../components/Button/Button';
import Modal from '../../components/Modal/Modal';
import styles from './InscricoesOportunidadePage.module.css';

// UC-20, RF-24 / CA-9, react-components regra 6: a janela é a própria confirmação de "Recusar". `aoRecusar()` é da página: devolve a promessa do
// pedido e rejeita com o erro da API; no sucesso, a página fecha a janela.
export default function JanelaDeRecusa({ inscrito, aoRecusar, aoFechar }) {
  const [falha, setFalha] = useState(null); // o objeto novo a cada falha leva o foco ao aviso de novo
  const [enviando, setEnviando] = useState(false);
  const cancelar = useRef(null);
  const alerta = useRef(null);

  // foco inicial em "Cancelar", nunca no botão destrutivo; vem depois do foco que o Modal põe na janela
  useEffect(() => cancelar.current.focus(), []);

  useEffect(() => {
    if (falha) alerta.current?.focus();
  }, [falha]);

  // com o envio em andamento, Cancelar e Esc não fecham a janela
  const fechar = () => !enviando && aoFechar();

  async function recusar(evento) {
    evento.preventDefault();
    setFalha(null);
    setEnviando(true);
    try {
      await aoRecusar();
    } catch (erro) {
      setFalha({ texto: erro.message });
    } finally {
      setEnviando(false);
    }
  }

  return (
    <Modal titulo={`Recusar a inscrição de "${inscrito.nome}"?`} aoFechar={fechar}>
      <form onSubmit={recusar} noValidate className={styles.formulario}>
        <p className={styles.texto}>A pessoa verá que a inscrição não foi aceita. Você pode aceitá-la depois, se mudar de ideia.</p>
        {falha && (
          <Alert tipo="erro" ref={alerta}>
            {falha.texto}
          </Alert>
        )}
        <div className={styles.botoes}>
          <Button type="submit" variant="danger" carregando={enviando}>
            Recusar inscrição
          </Button>
          <Button ref={cancelar} variant="secondary" disabled={enviando} onClick={fechar}>
            Cancelar
          </Button>
        </div>
      </form>
    </Modal>
  );
}
