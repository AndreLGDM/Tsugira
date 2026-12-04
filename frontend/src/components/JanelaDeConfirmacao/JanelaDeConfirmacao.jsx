import { useEffect, useRef, useState } from 'react';
import Alert from '../Alert/Alert';
import Button from '../Button/Button';
import Modal from '../Modal/Modal';
import styles from './JanelaDeConfirmacao.module.css';

// UC-20, UC-24, RF-22 / CA-6, RF-24 / CA-9, react-components regra 6: a janela é a própria confirmação de uma ação destrutiva (recusar, cancelar a
// inscrição). `children` é o texto com a consequência. `aoConfirmar()` é da página: devolve a promessa do pedido e rejeita com o erro da API; no
// sucesso, a página fecha a janela. O foco inicial vai ao botão seguro (`textoDeVoltar`), nunca ao destrutivo.
export default function JanelaDeConfirmacao({ titulo, textoDoBotao, textoDeVoltar, aoConfirmar, aoFechar, children }) {
  const [falha, setFalha] = useState(null); // o objeto novo a cada falha leva o foco ao aviso de novo
  const [enviando, setEnviando] = useState(false);
  const voltar = useRef(null);
  const alerta = useRef(null);

  // vem depois do foco que o Modal põe na janela
  useEffect(() => voltar.current.focus(), []);

  useEffect(() => {
    if (falha) alerta.current?.focus();
  }, [falha]);

  // com o envio em andamento, o botão seguro e Esc não fecham a janela
  const fechar = () => !enviando && aoFechar();

  async function confirmar(evento) {
    evento.preventDefault();
    setFalha(null);
    setEnviando(true);
    try {
      await aoConfirmar();
    } catch (erro) {
      setFalha({ texto: erro.message });
    } finally {
      setEnviando(false);
    }
  }

  return (
    <Modal titulo={titulo} aoFechar={fechar}>
      <form onSubmit={confirmar} noValidate className={styles.formulario}>
        {children}
        {falha && (
          <Alert tipo="erro" ref={alerta}>
            {falha.texto}
          </Alert>
        )}
        <div className={styles.botoes}>
          <Button type="submit" variant="danger" carregando={enviando}>
            {textoDoBotao}
          </Button>
          <Button ref={voltar} variant="secondary" disabled={enviando} onClick={fechar}>
            {textoDeVoltar}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
