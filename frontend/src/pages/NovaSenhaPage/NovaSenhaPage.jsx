import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { useSessao } from '../../SessaoProvider';
import Alert from '../../components/Alert/Alert';
import Button from '../../components/Button/Button';
import CamposDeNovaSenha from '../../components/CamposDeNovaSenha/CamposDeNovaSenha';
import Card from '../../components/Card/Card';
import ResumoDeErros from '../../components/ResumoDeErros/ResumoDeErros';
import Toast from '../../components/Toast/Toast';
import { semConfirmacao } from '../../mensagens';
import { conferirConfirmacao, validarSenha } from '../../regraDaSenha';
import authService from '../../services/authService';
import useResumoDeErros from '../../useResumoDeErros';
import layout from '../../styles/pagina-formulario.module.css';

const SEM_TOKEN = 'Abra de novo o link que enviamos para o seu e-mail ou peça um novo.';
const LINK_VENCIDO = 'Este link não vale mais. Peça um novo.';
const CONTA_ABERTA = 'Há uma conta aberta neste navegador. Para criar a nova senha, saia dessa conta.';
const NAO_SAIU = 'Não foi possível sair. A conta continua aberta neste navegador. Tente sair de novo.';
const SENHA_ALTERADA = 'Senha alterada. Entre com a nova senha.';
const IGUAL_ANTERIOR = 'A nova senha é igual à anterior. Você pode mantê-la, mas é mais seguro escolher outra.';
const INICIAL = { novaSenha: '', confirmacao: '' };
// [chave do erro, id do campo, rótulo], na ordem da tela
const CAMPOS = [
  ['novaSenha', 'novaSenha', 'Nova senha'],
  ['confirmacao', 'confirmacao', 'Confirmar nova senha'],
];

// RS-41: o link do e-mail traz o token no fragmento (#token=...), que o navegador nunca envia ao servidor.
const tokenDoEndereco = (hash) => new URLSearchParams(hash.slice(1)).get('token');

// UC-37, RF-29 / CA-4 a CA-6, CA-10 a CA-14: a nova senha, com o link do e-mail.
export default function NovaSenhaPage() {
  const { pathname, hash } = useLocation();
  const navigate = useNavigate();
  const { usuario, carregando, esquecer } = useSessao();
  const [token] = useState(() => tokenDoEndereco(hash)); // fica só na memória desta tela
  const [valores, setValores] = useState(INICIAL);
  const [erros, setErros] = useState({});
  const [linkVencido, setLinkVencido] = useState(false);
  const [falha, setFalha] = useState(null); // { texto, semConfirmacao }: o objeto novo a cada falha leva o foco ao aviso de novo
  const [enviando, setEnviando] = useState(false);
  const [saindo, setSaindo] = useState(false);
  const [saiu, setSaiu] = useState(false); // "Você saiu da sua conta." no Toast, depois do 204
  const titulo = useRef(null);
  const formulario = useRef(null);
  const alerta = useRef(null);
  const validarTudo = () => ({ novaSenha: validarSenha(valores.novaSenha), confirmacao: conferirConfirmacao(valores.novaSenha, valores.confirmacao) }); // a do envio, também a do resumo
  const { ref: refDoResumo, resumo, anunciar } = useResumoDeErros(erros, CAMPOS, validarTudo);

  // RS-41, RS-37: o token sai da barra de endereço e do histórico (a entrada é trocada, não acrescentada)
  useEffect(() => {
    if (hash) navigate(pathname, { replace: true });
  }, [hash, pathname, navigate]);

  useEffect(() => {
    if (falha || linkVencido) alerta.current?.focus();
  }, [falha, linkVencido]);

  // RF-29 / CA-17: depois da saída, o formulário aparece nesta mesma tela; o foco vai ao título, sem navegar
  useEffect(() => {
    if (saiu) titulo.current.focus();
  }, [saiu]);

  // RF-29 / CA-16, CA-17, RS-41: com uma conta aberta (que pode ser de outra pessoa) a senha não é trocada; o "Sair" chama a API direto
  // e só esquece o usuário, sem navegar, para o token do link continuar em memória (UC-37)
  async function sair() {
    setFalha(null);
    setSaindo(true);
    try {
      await authService.sair();
      esquecer();
      setSaiu(true);
    } catch {
      setFalha({ texto: NAO_SAIU });
    } finally {
      setSaindo(false);
    }
  }

  const alterar = ({ target }) => {
    setValores({ ...valores, [target.name]: target.value });
    setErros({ ...erros, [target.name]: undefined, ...(target.name === 'novaSenha' && { confirmacao: undefined }) });
  };

  async function enviar(evento) {
    evento.preventDefault();
    setFalha(null);
    const invalidos = validarTudo();
    setErros(invalidos);
    if (anunciar(invalidos)) return undefined; // os dois campos com erro: o foco vai ao resumo
    const primeiro = CAMPOS.find(([chave]) => invalidos[chave]);
    if (primeiro) {
      return formulario.current.elements[primeiro[1]].focus();
    }

    setEnviando(true);
    try {
      // "Confirmar nova senha" é conferência da tela: só o token e a senha vão para a API (RS-41)
      const { senhaIgualAnterior } = await authService.redefinirSenha({ token, senha: valores.novaSenha });
      esquecer(); // a resposta já apagou o cookie de sessão
      navigate('/entrar', { replace: true, state: { mensagem: SENHA_ALTERADA, ...(senhaIgualAnterior && { aviso: IGUAL_ANTERIOR }) } });
    } catch (erro) {
      if (erro.status === 400 && erro.campos?.token) setLinkVencido(true); // RF-29 / CA-13
      else if (erro.campos?.senha) {
        setErros({ novaSenha: erro.campos.senha }); // RS-17: a mensagem da API fica junto do campo
        formulario.current.elements.novaSenha.focus();
      } else if (semConfirmacao(erro)) {
        // RF-29 / CA-14: a resposta pode ter se perdido depois de gravar; as senhas não ficam na tela
        setFalha({ semConfirmacao: true });
        setValores(INICIAL);
      } else setFalha({ texto: erro.message });
    } finally {
      setEnviando(false);
    }
  }

  const esqueci = <Link to="/esqueci-minha-senha">Esqueci minha senha</Link>;
  return (
    <div className={layout.pagina}>
      <title>Criar nova senha · Tsugira</title>
      <h1 ref={titulo} tabIndex="-1">Criar nova senha</h1>
      {saiu && <Toast aoFechar={() => setSaiu(false)}>Você saiu da sua conta.</Toast>}
      {carregando && <p role="status">Carregando...</p>}
      {!carregando && usuario && (
        <div className={layout.formulario}>
          <Alert tipo="informativo">{CONTA_ABERTA}</Alert>
          {falha && (
            <Alert tipo="erro" ref={alerta}>
              {falha.texto}
            </Alert>
          )}
          <Button carregando={saindo} onClick={sair}>
            {saindo ? 'Saindo...' : 'Sair'}
          </Button>
        </div>
      )}
      {!carregando && !usuario && !token && (
        <>
          <Alert tipo="informativo">{SEM_TOKEN}</Alert>
          <p className={layout.alternativa}>{esqueci}</p>
        </>
      )}
      {!carregando && !usuario && token && linkVencido && (
        <Alert tipo="erro" ref={alerta}>
          {LINK_VENCIDO} {esqueci}
        </Alert>
      )}
      {!carregando && !usuario && token && !linkVencido && (
        <Card>
          <form ref={formulario} onSubmit={enviar} noValidate className={layout.formulario}>
            <ResumoDeErros campos={resumo} ref={refDoResumo} />
            <CamposDeNovaSenha novaSenha={valores.novaSenha} confirmacao={valores.confirmacao} erros={erros} aoAlterar={alterar} />
            {falha && (
              <Alert tipo={falha.semConfirmacao ? 'alerta' : 'erro'} ref={alerta}>
                {falha.semConfirmacao ? (
                  <>
                    Não sabemos se a senha foi alterada. Tente <Link to="/entrar">entrar</Link> com a nova senha. Se não der certo, <Link to="/esqueci-minha-senha">peça um novo link</Link>.
                  </>
                ) : (
                  falha.texto
                )}
              </Alert>
            )}
            <Button type="submit" carregando={enviando}>
              Salvar nova senha
            </Button>
          </form>
        </Card>
      )}
      {!carregando && !usuario && (
        <p className={layout.alternativa}>
          <Link to="/entrar">Voltar para entrar</Link>
        </p>
      )}
    </div>
  );
}
