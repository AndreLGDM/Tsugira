import { useEffect, useRef, useState } from 'react';
import Alert from '../../components/Alert/Alert';
import Button from '../../components/Button/Button';
import FormField from '../../components/FormField/FormField';
import Modal from '../../components/Modal/Modal';
import useValidacaoAoSair from '../../useValidacaoAoSair';
import { mensagemDaFalha, validarMotivo } from './validarDecisao';
import styles from './AdminOrganizacoesPage.module.css';

const validar = ({ motivo }) => ({ motivo: validarMotivo(motivo) });

// RF-08 / CA-9, react-components regra 6: rejeitar uma organização APROVADA abre esta janela única, que é a própria confirmação e já traz
// o motivo. `aoRejeitar(motivo)` é da página: rejeita com o erro da API e, no sucesso, fecha a janela. Os erros do campo ficam na página
// (`erros`), para o título da aba ganhar "Erro: ".
export default function JanelaDeRejeicao({ organizacao, erros, setErros, aoRecusar, aoRejeitar, aoFechar }) {
  const [motivo, setMotivo] = useState('');
  const [falha, setFalha] = useState(null); // { texto }: o objeto novo a cada falha leva o foco ao aviso de novo
  const [enviando, setEnviando] = useState(false);
  const campo = useRef(null);
  const alerta = useRef(null);
  const validacao = useValidacaoAoSair({ motivo }, erros, setErros, validar);

  // critério 13: foco inicial no motivo, nunca no botão destrutivo; vem depois do foco que o Modal põe na janela
  useEffect(() => {
    campo.current.focus();
  }, []);

  useEffect(() => {
    if (falha) alerta.current?.focus();
  }, [falha]);

  // com o envio em andamento, Cancelar e Esc não fecham a janela
  const fechar = () => !enviando && aoFechar();

  async function enviar(evento) {
    evento.preventDefault();
    setFalha(null);
    const invalidos = validar({ motivo });
    if (invalidos.motivo) {
      setErros(invalidos);
      campo.current.focus();
      aoRecusar();
      return;
    }
    setErros({});
    setEnviando(true);
    try {
      await aoRejeitar(motivo);
    } catch (erro) {
      if (erro.campos?.motivo) {
        // RF-08 / CA-3: o 400 em `motivo` fica junto ao campo
        setErros({ motivo: erro.campos.motivo });
        campo.current.focus();
        aoRecusar();
      } else setFalha({ texto: mensagemDaFalha(erro, 'rejeitar', organizacao.nome) });
    } finally {
      setEnviando(false);
    }
  }

  return (
    <Modal titulo={`Rejeitar a organização "${organizacao.nome}"?`} aoFechar={fechar}>
      <form onSubmit={enviar} noValidate className={styles.rejeicao}>
        <p className={styles.confirmacao}>
          A organização verá o motivo em Minha organização, e as oportunidades dela deixam de aparecer na busca. Elas só voltam se a organização corrigir os dados e for
          aprovada de novo.
        </p>
        <FormField
          id="motivo"
          ref={campo}
          label="Motivo da rejeição"
          type="textarea"
          rows="3"
          autoComplete="off"
          obrigatorio
          dica="A organização vai ler este motivo. Diga o que ela precisa corrigir, em linguagem simples."
          limite={[10, 500]}
          value={motivo}
          onChange={(evento) => {
            setMotivo(evento.target.value);
            validacao.aoAlterar(evento);
          }}
          onBlur={validacao.aoSair}
          erro={erros.motivo}
        />
        {falha && (
          <Alert tipo="erro" ref={alerta}>
            {falha.texto}
          </Alert>
        )}
        <div className={styles.botoesDaJanela}>
          <Button type="submit" variant="danger" carregando={enviando}>
            Rejeitar organização
          </Button>
          <Button variant="secondary" disabled={enviando} onClick={fechar}>
            Cancelar
          </Button>
        </div>
      </form>
    </Modal>
  );
}
