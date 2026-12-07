import { useEffect, useMemo, useRef, useState } from 'react';
import Alert from '../../components/Alert/Alert';
import Button from '../../components/Button/Button';
import CampoDeSenhaAtual from '../../components/CampoDeSenhaAtual/CampoDeSenhaAtual';
import CamposDeNovaSenha from '../../components/CamposDeNovaSenha/CamposDeNovaSenha';
import ResumoDeErros from '../../components/ResumoDeErros/ResumoDeErros';
import Toast from '../../components/Toast/Toast';
import { semConfirmacao } from '../../mensagens';
import { conferirConfirmacao, dadosPessoais, validarSenha, validarSenhaAtual } from '../../regraDaSenha';
import usuarioService from '../../services/usuarioService';
import useResumoDeErros from '../../useResumoDeErros';
import styles from './MeusDadosPage.module.css';

const IGUAL_ATUAL = 'A nova senha é igual à atual. Você pode mantê-la, mas é mais seguro escolher outra.';
const SEM_CONFIRMACAO = 'Não sabemos se a senha foi alterada. Na próxima vez que entrar, tente primeiro a nova senha. Se não der certo, use a anterior.';
const INICIAL = { senhaAtual: '', novaSenha: '', confirmacao: '' };
// [chave do erro, id do campo, rótulo], na ordem da tela
const CAMPOS = [
  ['senhaAtual', 'senhaAtual', 'Senha atual'],
  ['novaSenha', 'novaSenha', 'Nova senha'],
  ['confirmacao', 'confirmacao', 'Confirmar nova senha'],
];

// UC-07, RF-05 / CA-3, CA-4, CA-7 a CA-11, CA-13: a troca de senha, em formulário próprio. `usuario` dá o nome e o e-mail ao medidor (RF-05 / CA-9).
// `aoVencer` é chamado no 401 (a página guarda o rascunho do nome, nunca as senhas).
export default function FormularioDaSenha({ usuario, aoVencer }) {
  const [valores, setValores] = useState(INICIAL);
  const [erros, setErros] = useState({});
  const [falha, setFalha] = useState(null); // o objeto novo a cada falha leva o foco ao aviso de novo
  const [sucesso, setSucesso] = useState('');
  const [enviando, setEnviando] = useState(false);
  const formulario = useRef(null);
  const botao = useRef(null);
  const alerta = useRef(null);
  const devolverFoco = useRef(false);
  const validarTudo = () => ({
    senhaAtual: validarSenhaAtual(valores.senhaAtual),
    novaSenha: validarSenha(valores.novaSenha),
    confirmacao: conferirConfirmacao(valores.novaSenha, valores.confirmacao),
  }); // a do envio, também a do resumo
  const { ref: refDoResumo, resumo, anunciar } = useResumoDeErros(erros, CAMPOS, validarTudo);
  const dadosDoMedidor = useMemo(() => dadosPessoais(usuario.nome, usuario.email), [usuario.nome, usuario.email]);

  useEffect(() => {
    if (falha) alerta.current?.focus();
  }, [falha]);

  useEffect(() => {
    if (!enviando && devolverFoco.current) {
      devolverFoco.current = false;
      botao.current?.focus();
    }
  }, [enviando]);

  const alterar = ({ target }) => {
    setValores({ ...valores, [target.name]: target.value });
    setErros({ ...erros, [target.name]: undefined, ...(target.name === 'novaSenha' && { confirmacao: undefined }) });
  };

  async function trocar(evento) {
    evento.preventDefault();
    setFalha(null);
    setSucesso('');
    const invalidos = validarTudo();
    setErros(invalidos);
    if (anunciar(invalidos)) return undefined; // dois ou mais erros: o foco vai ao resumo
    const primeiro = CAMPOS.find(([chave]) => invalidos[chave]);
    if (primeiro) {
      return formulario.current.elements[primeiro[1]].focus();
    }

    setEnviando(true);
    try {
      // "Confirmar nova senha" é conferência da tela: só as duas senhas vão para a API (RS-33)
      await usuarioService.alterarSenha({ senhaAtual: valores.senhaAtual, novaSenha: valores.novaSenha });
      setValores(INICIAL);
      setSucesso('Senha alterada.');
      devolverFoco.current = true;
    } catch (erro) {
      if (erro.status === 401) aoVencer();
      const campos = { senhaAtual: erro.campos?.senhaAtual, novaSenha: erro.campos?.novaSenha };
      const primeiroDoServidor = CAMPOS.find(([chave]) => campos[chave]);
      if (primeiroDoServidor) {
        setErros(campos); // RS-17: a mensagem da API fica ao lado do campo
        if (!anunciar(campos)) formulario.current.elements[primeiroDoServidor[1]].focus();
      } else if (semConfirmacao(erro)) {
        // RF-05 / CA-13: a resposta pode ter se perdido depois de gravar; as senhas não ficam na tela
        setFalha({ texto: SEM_CONFIRMACAO, alerta: true });
        setValores(INICIAL);
      } else setFalha({ texto: erro.message }); // inclusive o 429 (RS-04), junto do botão
    } finally {
      setEnviando(false);
    }
  }

  return (
    <form ref={formulario} onSubmit={trocar} noValidate className={styles.formulario}>
      {/* RNF-10 / CA-9: o gerenciador de senhas liga a senha nova à conta pelo e-mail; fora da tela e do leitor de tela, sem rótulo */}
      <input type="text" name="username" autoComplete="username" value={usuario.email} readOnly tabIndex={-1} aria-hidden="true" className={styles.conta} />
      <ResumoDeErros campos={resumo} ref={refDoResumo} />
      <CampoDeSenhaAtual id="senhaAtual" valor={valores.senhaAtual} erro={erros.senhaAtual} aoAlterar={alterar} />
      <CamposDeNovaSenha
        novaSenha={valores.novaSenha}
        confirmacao={valores.confirmacao}
        erros={erros}
        aoAlterar={alterar}
        dadosPessoais={dadosDoMedidor}
        avisoExtra={valores.novaSenha && valores.novaSenha === valores.senhaAtual ? IGUAL_ATUAL : undefined}
      />
      {falha && (
        <Alert tipo={falha.alerta ? 'alerta' : 'erro'} ref={alerta}>
          {falha.texto}
        </Alert>
      )}
      <Button ref={botao} type="submit" carregando={enviando}>
        Trocar senha
      </Button>
      {sucesso && (
        <Toast noLugar aoFechar={() => setSucesso('')}>
          {sucesso}
        </Toast>
      )}
    </form>
  );
}
