import { useEffect, useRef, useState } from 'react';
import { semConfirmacao } from '../../mensagens';
import Alert from '../Alert/Alert';
import Button from '../Button/Button';
import FormField from '../FormField/FormField';
import Modal from '../Modal/Modal';
import styles from './JanelaDeRemocao.module.css';

const TEXTO_DA_DONA = "A oportunidade sai da busca e da sua lista em Minhas oportunidades. Quem se inscreveu verá 'Oportunidade indisponível'. Não é possível desfazer.";
const TEXTO_DO_ADMIN =
  "A oportunidade sai da busca, e a organização verá o motivo em Minhas oportunidades. Quem se inscreveu verá 'Oportunidade indisponível'. Não é possível desfazer.";
const DICA_DO_MOTIVO =
  'A organização vai ler este motivo. Diga qual regra a oportunidade não cumpre, em linguagem simples. Não escreva dados de outra pessoa, como o nome de quem reclamou.';
const SEM_CONFIRMACAO = 'Não foi possível confirmar se a oportunidade foi removida. Feche esta janela e confira antes de tentar de novo.';

// RF-18 / CA-3: o motivo não é aparado, o tamanho vale no valor bruto; só o vazio ou em branco tem mensagem própria.
function validarMotivo(motivo) {
  if (!motivo.trim()) return 'Informe o motivo.';
  return motivo.length < 10 || motivo.length > 500 ? 'O motivo deve ter de 10 a 500 caracteres.' : undefined;
}

// UC-18, RF-14, RF-18, react-components regra 6: a janela de remover oportunidade é a própria confirmação. `comMotivo` é do ADMIN (a dona
// remove sem motivo). `aoRemover(dados)` é da página: devolve a promessa do pedido, rejeita com o erro da API e, no sucesso, fecha a
// janela. `aoFechar(recarregar)`: depois do 404, a tela recarrega. Os erros do motivo e do pedido ficam aqui; a página que quiser o "Erro: "
// no título da aba (RNF-10 / CA-14) recebe a mensagem do motivo em `aoMudarErro` (vazia ao corrigir ou fechar) e `aoRecusar` a cada envio recusado.
export default function JanelaDeRemocao({ oportunidade, comMotivo = false, aoRemover, aoFechar, aoMudarErro, aoRecusar }) {
  const [motivo, setMotivo] = useState('');
  const [erroDoMotivo, setErroDoMotivo] = useState();
  const [falha, setFalha] = useState(null); // { texto, final }: o objeto novo a cada falha leva o foco ao aviso de novo
  const [enviando, setEnviando] = useState(false);
  const campo = useRef(null);
  const cancelar = useRef(null);
  const alerta = useRef(null);

  // critério 13: foco inicial no motivo (ADMIN) ou em "Cancelar" (dona), nunca no botão destrutivo; vem depois do foco que o Modal põe na janela
  useEffect(() => {
    (comMotivo ? campo : cancelar).current.focus();
  }, [comMotivo]);

  useEffect(() => {
    if (falha) alerta.current?.focus();
  }, [falha]);

  useEffect(() => {
    aoMudarErro?.(erroDoMotivo);
    return () => aoMudarErro?.(undefined);
  }, [erroDoMotivo]);

  // com o envio em andamento, Cancelar e Esc não fecham a janela
  const fechar = () => !enviando && aoFechar(falha?.recarregar);

  async function remover(evento) {
    evento.preventDefault();
    setFalha(null);
    const invalido = comMotivo ? validarMotivo(motivo) : undefined;
    setErroDoMotivo(invalido);
    if (invalido) {
      aoRecusar?.();
      return campo.current.focus();
    }

    setEnviando(true);
    try {
      await aoRemover(comMotivo ? { motivo } : undefined);
    } catch (erro) {
      if (erro.campos?.motivo) {
        setErroDoMotivo(erro.campos.motivo);
        campo.current.focus();
        aoRecusar?.();
      } else if (erro.status === 403 || erro.status === 404) setFalha({ texto: erro.message, final: true, recarregar: erro.status === 404 });
      else setFalha({ texto: semConfirmacao(erro) ? SEM_CONFIRMACAO : erro.message });
    } finally {
      setEnviando(false);
    }
  }

  return (
    <Modal titulo={falha?.final ? `Não foi possível remover a oportunidade "${oportunidade.titulo}"` : `Remover a oportunidade "${oportunidade.titulo}"?`} aoFechar={fechar}>
      {falha?.final ? (
        <>
          <Alert tipo="erro" ref={alerta}>
            {falha.texto}
          </Alert>
          <div className={styles.botoes}>
            <Button variant="secondary" onClick={fechar}>
              Fechar
            </Button>
          </div>
        </>
      ) : (
        <form onSubmit={remover} noValidate className={styles.formulario}>
          <p className={styles.texto}>{comMotivo ? TEXTO_DO_ADMIN : TEXTO_DA_DONA}</p>
          {comMotivo && (
            <>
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
                onBlur={() => motivo && setErroDoMotivo(validarMotivo(motivo))}
                erro={erroDoMotivo}
              />
              <p className={styles.texto}>Se a organização agiu de má-fé, rejeite-a em Organizações.</p>
            </>
          )}
          {falha && (
            <Alert tipo="erro" ref={alerta}>
              {falha.texto}
            </Alert>
          )}
          <div className={styles.botoes}>
            <Button type="submit" variant="danger" carregando={enviando}>
              Remover oportunidade
            </Button>
            <Button ref={cancelar} variant="secondary" disabled={enviando} onClick={fechar}>
              Cancelar
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
