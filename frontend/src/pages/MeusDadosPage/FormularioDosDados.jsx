import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import Alert from '../../components/Alert/Alert';
import Button from '../../components/Button/Button';
import FormField from '../../components/FormField/FormField';
import Toast from '../../components/Toast/Toast';
import formatarData from '../../formatarData';
import usuarioService from '../../services/usuarioService';
import { PERFIL } from '../../textosDeLista';
import { validarNome } from '../CadastroCidadaoPage/validacao';
import styles from './MeusDadosPage.module.css';

const MENSAGEM_DE_RASCUNHO = 'Mantivemos o que você tinha preenchido. Confira e envie de novo.';

// RF-05 / CA-12: cidadão e organização são levados ao caso da Ajuda (sem state.focarTitulo: o foco vai ao título do caso, RF-32 / CA-4);
// o ADMIN não tem a quem recorrer na Ajuda, e a dica dele não diz como o e-mail é definido (RS-10, RS-32)
const AJUDA = <Link to="/ajuda#email-ou-data-errados">veja o que fazer na Ajuda</Link>;
const DICA_DO_EMAIL = <>O e-mail não pode ser trocado. Se estiver errado, {AJUDA}.</>;
const DICA_DO_NASCIMENTO = <>A data de nascimento não pode ser trocada. Se estiver errada, {AJUDA}.</>;
const DICA_DO_EMAIL_ADMIN = 'O e-mail do administrador é definido na instalação e não pode ser trocado aqui.';
const DICA_DO_NASCIMENTO_ADMIN = 'A data de nascimento do administrador é definida na instalação e não pode ser trocada aqui.';

// UC-06, RF-05 / CA-2, CA-5, CA-11: o nome é o único campo editável; e-mail, data de nascimento e perfil só se leem.
// `nome` e `aoMudarNome` são da página (o rascunho do 401 e o aviso de saída dependem dele); `aoSalvar(usuario)` entrega a resposta;
// `aoVencer` é chamado no 401 (a página guarda o rascunho).
export default function FormularioDosDados({ usuario, nome, aoMudarNome, rascunho, aoSalvar, aoVencer }) {
  const [erro, setErro] = useState();
  const [falha, setFalha] = useState(null); // o objeto novo a cada falha leva o foco ao aviso de novo
  const [mensagem, setMensagem] = useState(rascunho ? MENSAGEM_DE_RASCUNHO : ''); // orienta o próximo passo: fixa, com o foco
  const [sucesso, setSucesso] = useState('');
  const [enviando, setEnviando] = useState(false);
  const admin = usuario.perfil === 'ADMIN';
  const campo = useRef(null);
  const botao = useRef(null);
  const alerta = useRef(null);
  const devolverFoco = useRef(false); // depois de salvar, o botão volta a valer e recebe o foco que perdeu ao ficar desabilitado

  useEffect(() => {
    if (falha || mensagem) alerta.current?.focus();
  }, [falha, mensagem]);

  useEffect(() => {
    if (!enviando && devolverFoco.current) {
      devolverFoco.current = false;
      botao.current?.focus();
    }
  }, [enviando]);

  async function salvar(evento) {
    evento.preventDefault();
    setFalha(null);
    setMensagem('');
    setSucesso('');
    const invalido = validarNome(nome);
    setErro(invalido);
    if (invalido) {
      return campo.current.focus();
    }

    setEnviando(true);
    try {
      aoSalvar(await usuarioService.atualizarEu({ nome: nome.trim() })); // RS-12: só o nome
      setSucesso('Dados atualizados.');
      devolverFoco.current = true;
    } catch (resposta) {
      if (resposta.status === 401) aoVencer();
      if (resposta.campos?.nome) {
        setErro(resposta.campos.nome); // RS-17: a mensagem da API fica ao lado do campo
        campo.current.focus();
      } else setFalha({ texto: resposta.message });
    } finally {
      setEnviando(false);
    }
  }

  return (
    <form onSubmit={salvar} noValidate className={styles.formulario}>
      {mensagem && (
        <Alert tipo="sucesso" ref={alerta}>
          {mensagem}
        </Alert>
      )}
      <FormField
        id="nome"
        ref={campo}
        label="Nome"
        autoComplete="name"
        obrigatorio
        value={nome}
        onChange={({ target }) => {
          aoMudarNome(target.value);
          if (erro) setErro(validarNome(target.value));
        }}
        onBlur={() => nome && setErro((atual) => validarNome(nome) ?? atual)}
        erro={erro}
      />
      <FormField id="email" label="E-mail" type="email" readOnly dica={admin ? DICA_DO_EMAIL_ADMIN : DICA_DO_EMAIL} value={usuario.email} />
      {usuario.dataNascimento && <FormField id="dataNascimento" label="Data de nascimento" readOnly dica={admin ? DICA_DO_NASCIMENTO_ADMIN : DICA_DO_NASCIMENTO} value={formatarData(usuario.dataNascimento)} />}
      <p className={styles.perfil}>
        Perfil: <strong>{PERFIL[usuario.perfil]}</strong>
      </p>
      {falha && (
        <Alert tipo="erro" ref={alerta}>
          {falha.texto}
        </Alert>
      )}
      <Button ref={botao} type="submit" carregando={enviando}>
        Salvar
      </Button>
      {/* regra 12 de interface: o resultado aparece junto do botão, sem cobrir nada */}
      {sucesso && (
        <Toast noLugar aoFechar={() => setSucesso('')}>
          {sucesso}
        </Toast>
      )}
    </form>
  );
}
