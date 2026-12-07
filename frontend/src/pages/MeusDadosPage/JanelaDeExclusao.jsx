import { useEffect, useRef, useState } from 'react';
import Alert from '../../components/Alert/Alert';
import Button from '../../components/Button/Button';
import CampoDeSenhaAtual from '../../components/CampoDeSenhaAtual/CampoDeSenhaAtual';
import Modal from '../../components/Modal/Modal';
import { semConfirmacao } from '../../mensagens';
import { validarSenhaAtual } from '../../regraDaSenha';
import organizacaoService from '../../services/organizacaoService';
import styles from './MeusDadosPage.module.css';

const FIM_DO_TEXTO = 'Esta ação não pode ser desfeita.';
const TEXTO_DA_CIDADA = `Seus dados e todas as suas inscrições serão apagados, inclusive as já aceitas, e as vagas ficam livres para outras pessoas. ${FIM_DO_TEXTO}`;
const SEM_CONFIRMACAO =
  'Não sabemos se a sua conta foi excluída. Abra Meus dados de novo: se a página pedir para entrar, a exclusão deu certo; se os seus dados aparecerem, tente excluir de novo.';

const textoDaOrganizacao = (nome) =>
  `Seus dados, ${nome ? `a organização "${nome}"` : 'a sua organização'} e todas as oportunidades dela saem do Tsugira. Quem se inscreveu vai ver a oportunidade como indisponível. ${FIM_DO_TEXTO}`;

// UC-08, RF-27 / CA-1, CA-4, CA-8 a CA-12, react-components regra 6: a janela é a própria confirmação, com a senha atual dentro dela.
// `aoExcluir(senhaAtual)` é da página: devolve a promessa do pedido, rejeita com o erro da API e, no sucesso, leva à página inicial.
export default function JanelaDeExclusao({ usuario, aoExcluir, aoFechar }) {
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState();
  const [falha, setFalha] = useState(null); // o objeto novo a cada falha leva o foco ao aviso de novo
  const [enviando, setEnviando] = useState(false);
  const [nomeDaOrganizacao, setNomeDaOrganizacao] = useState('');
  const campo = useRef(null);
  const alerta = useRef(null);

  // foco inicial na senha, nunca no botão destrutivo; vem depois do foco que o Modal põe na janela
  useEffect(() => campo.current.focus(), []);

  useEffect(() => {
    if (falha) alerta.current?.focus();
  }, [falha]);

  // UC-13: só o nome da organização, para o texto; se a busca falhar, o texto sai sem o nome e a exclusão continua possível
  useEffect(() => {
    if (usuario.perfil !== 'ORGANIZACAO') return undefined;
    let ativo = true;
    organizacaoService.buscarMinha().then(
      ({ nome }) => ativo && setNomeDaOrganizacao(nome),
      () => {},
    );
    return () => {
      ativo = false;
    };
  }, [usuario.perfil]);

  // com o envio em andamento, Cancelar e Esc não fecham a janela
  const fechar = () => !enviando && aoFechar();

  async function excluir(evento) {
    evento.preventDefault();
    setFalha(null);
    const invalido = validarSenhaAtual(senha);
    setErro(invalido);
    if (invalido) return campo.current.focus();

    setEnviando(true);
    try {
      await aoExcluir(senha);
    } catch (resposta) {
      if (resposta.campos?.senhaAtual || resposta.status === 429) {
        setErro(resposta.campos?.senhaAtual ?? resposta.message); // 400 e 429 ficam junto do campo, sem fechar (RS-04)
        campo.current.focus();
      } else if (semConfirmacao(resposta)) {
        setFalha({ texto: SEM_CONFIRMACAO, alerta: true }); // RF-27 / CA-12: a resposta pode ter se perdido depois de excluir
        setSenha('');
      } else setFalha({ texto: resposta.message });
    } finally {
      setEnviando(false);
    }
  }

  return (
    <Modal titulo="Excluir a sua conta no Tsugira?" aoFechar={fechar}>
      <form onSubmit={excluir} noValidate className={styles.formulario}>
        <p>{usuario.perfil === 'ORGANIZACAO' ? textoDaOrganizacao(nomeDaOrganizacao) : TEXTO_DA_CIDADA}</p>
        <CampoDeSenhaAtual
          id="senhaAtualExclusao"
          ref={campo}
          valor={senha}
          erro={erro}
          aoAlterar={({ target }) => {
            setSenha(target.value);
            setErro(undefined);
          }}
        />
        {falha && (
          <Alert tipo={falha.alerta ? 'alerta' : 'erro'} ref={alerta}>
            {falha.texto}
          </Alert>
        )}
        <div className={styles.botoes}>
          <Button type="submit" variant="danger" carregando={enviando}>
            Excluir minha conta
          </Button>
          <Button variant="secondary" disabled={enviando} onClick={fechar}>
            Cancelar
          </Button>
        </div>
      </form>
    </Modal>
  );
}
