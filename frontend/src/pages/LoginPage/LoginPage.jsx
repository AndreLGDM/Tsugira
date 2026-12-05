import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { useSessao } from '../../SessaoProvider';
import Alert from '../../components/Alert/Alert';
import Button from '../../components/Button/Button';
import Card from '../../components/Card/Card';
import FormField from '../../components/FormField/FormField';
import destinoSeguro from '../../destinoSeguro';
import { avisoDaSenha } from '../../regraDaSenha';
import useTituloDoFormulario from '../../useTituloDoFormulario';
import layout from '../../styles/pagina-formulario.module.css';

export default function LoginPage() {
  const { entrar, temRascunho } = useSessao();
  const navigate = useNavigate();
  // O estado da navegação vem do próprio frontend (cadastro, ProtectedRoute, SessaoProvider); o endereço nunca é lido (RS-33, RS-43).
  const { mensagem, aviso, email, destino, sessaoExpirada, telaProtegida } = useLocation().state ?? {};
  const formulario = useRef(null);
  const alertaDoErro = useRef(null);
  const [valores, setValores] = useState({ email: email ?? '', senha: '' });
  const [erros, setErros] = useState({});
  const [erroGeral, setErroGeral] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [bloqueado, setBloqueado] = useState(false); // RF-04 / CA-6: o 429; o link "Esqueci minha senha" passa para dentro da mensagem
  const [recusado, setRecusado] = useState(false); // RF-04 / CA-11: a API ou a rede recusou o envio
  const [titulo, recusarNaTela] = useTituloDoFormulario('Entrar', erros);

  // RF-01 / CA-11: vindo do cadastro, a pessoa só precisa digitar a senha.
  useEffect(() => {
    // preventScroll: em 360 px, rolar até a Senha esconderia "Conta criada." no alto da tela
    if (email) formulario.current.elements.senha.focus({ preventScroll: true });
  }, [email]);

  // RNF-10 / CA-4: sessão expirada (sem e-mail vindo do cadastro): o foco vai a "E-mail"
  useEffect(() => {
    if (sessaoExpirada && !email) formulario.current.elements.email.focus({ preventScroll: true });
  }, [sessaoExpirada, email]);

  // RNF-10 / CA-4: o erro do login não é de um campo; o foco vai para a mensagem.
  useEffect(() => {
    if (erroGeral) alertaDoErro.current?.focus();
  }, [erroGeral]);

  // ao alterar um campo, o erro dele sai e o aviso volta a acompanhar a digitação
  const alterar = ({ target }) => {
    setValores({ ...valores, [target.name]: target.value });
    setErros({ ...erros, [target.name]: undefined });
  };

  async function enviar(evento) {
    evento.preventDefault();
    setErroGeral('');
    setBloqueado(false);
    // RS-16: o login só confere se os campos foram preenchidos, nunca o formato do e-mail.
    // RS-02, RF-04 / CA-9: na senha, só o conjunto de caracteres e o máximo de 72; mínimo e composição não (senhas antigas continuam entrando).
    const avisoSenha = avisoDaSenha(valores.senha);
    const invalidos = {};
    if (!valores.email.trim()) invalidos.email = 'Informe o e-mail.';
    if (!valores.senha) invalidos.senha = 'Informe a senha.';
    else if (avisoSenha) invalidos.senha = avisoSenha;
    setErros(invalidos);
    const primeiro = Object.keys(invalidos)[0];
    if (primeiro) {
      recusarNaTela();
      return evento.currentTarget.elements[primeiro].focus();
    }

    setEnviando(true);
    try {
      await entrar(valores);
      // RF-04 / CA-8, RS-43: volta à tela de origem, só se o destino for caminho interno; o foco vai para o título dela
      navigate(destinoSeguro(destino), { replace: true, state: { focarTitulo: true }, flushSync: true });
    } catch (erro) {
      setRecusado(true);
      setBloqueado(erro.status === 429);
      setErroGeral(erro.message); // 401 e 429 chegam com o texto da API (RF-04 / CA-2 e CA-6)
    } finally {
      setEnviando(false); // RNF-09 / CA-2: depois de sucesso ou erro, o botão volta a ficar disponível
    }
  }

  // RF-29 / CA-1, CA-9, RS-33: o e-mail digitado vai no estado da navegação, nunca no endereço
  const esqueci = (
    <Link to="/esqueci-minha-senha" state={valores.email.trim() ? { email: valores.email.trim() } : undefined}>
      Esqueci minha senha
    </Link>
  );

  return (
    <div className={layout.pagina}>
      <title>{titulo}</title>
      <h1>Entrar</h1>
      {sessaoExpirada && (
        <div className={layout.avisoDeSessao}>
          <Alert tipo="informativo" id="aviso-de-sessao">
            {temRascunho
              ? 'Sua sessão terminou por inatividade. Entre de novo para continuar de onde parou.'
              : 'Sua sessão terminou por inatividade. Entre de novo para continuar.'}
          </Alert>
        </div>
      )}
      {/* RF-04 / CA-11, RF-06 / CA-9: depois de uma recusa do envio, as mensagens de chegada somem; o e-mail conferido continua */}
      {telaProtegida && !sessaoExpirada && !recusado && <Alert tipo="informativo">Entre para ver esta página.</Alert>}
      {mensagem && !recusado && <Alert tipo="sucesso">{mensagem}</Alert>}
      {/* RF-29 / CA-12, RS-47: a nova senha é igual à anterior; só orienta, não impede */}
      {aviso && !recusado && <Alert tipo="informativo">{aviso}</Alert>}
      {mensagem && email && (
        <div className={layout.conferencia}>
          <p>
            E-mail cadastrado: <strong>{email}</strong>
          </p>
          <p>
            Confira se o e-mail está certo: é para ele que enviaremos o link se você esquecer a senha. Se estiver errado, fale com a equipe pela página{' '}
            <Link to="/ajuda">Ajuda</Link>.
          </p>
        </div>
      )}
      <Card>
        <form ref={formulario} onSubmit={enviar} noValidate className={layout.formulario}>
          {erroGeral && (
            <Alert tipo="erro" ref={alertaDoErro}>
              {erroGeral} {bloqueado && esqueci}
            </Alert>
          )}
          <FormField
            id="email"
            label="E-mail"
            type="email"
            autoComplete="email"
            inputMode="email"
            obrigatorio
            value={valores.email}
            onChange={alterar}
            erro={erros.email}
            aria-describedby={sessaoExpirada ? 'aviso-de-sessao' : undefined} // o foco vai direto ao E-mail: o aviso é lido junto com ele
          />
          <FormField
            id="senha"
            label="Senha"
            type="password"
            autoComplete="current-password"
            obrigatorio
            value={valores.senha}
            onChange={alterar}
            erro={erros.senha}
            aviso={avisoDaSenha(valores.senha)}
          />
          {!bloqueado && <p className={layout.esqueci}>{esqueci}</p>}
          <Button type="submit" carregando={enviando}>
            Entrar
          </Button>
        </form>
      </Card>
      <p className={layout.alternativa}>
        Ainda não tem conta?{' '}
        <Link to="/cadastro" state={destino && { destino }}>
          Criar conta
        </Link>
      </p>
      <p className={layout.alternativa}>
        Representa uma organização? <Link to="/cadastro/organizacao">Cadastrar uma organização</Link>
      </p>
    </div>
  );
}
