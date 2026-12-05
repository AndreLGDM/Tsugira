import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router';
import Alert from '../../components/Alert/Alert';
import Button from '../../components/Button/Button';
import Card from '../../components/Card/Card';
import FormField from '../../components/FormField/FormField';
import authService from '../../services/authService';
import useTituloDoFormulario from '../../useTituloDoFormulario';
import layout from '../../styles/pagina-formulario.module.css';
import { validarEmail } from '../CadastroCidadaoPage/validacao';
import styles from './EsqueciSenhaPage.module.css';

// UC-36, RF-29 / CA-1 a CA-3, CA-7, CA-9: o pedido do link de nova senha. A resposta é a mesma com ou sem conta (RS-36).
export default function EsqueciSenhaPage() {
  // o e-mail digitado no login vem no estado da navegação, nunca no endereço (RS-33)
  const { state } = useLocation();
  const [email, setEmail] = useState(state?.email ?? '');
  const [erro, setErro] = useState();
  const [erroGeral, setErroGeral] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [enviadoPara, setEnviadoPara] = useState(null); // com valor, o 202 chegou: a mensagem toma o lugar do formulário
  const campo = useRef(null);
  const voltouDaMensagem = useRef(false);
  const alerta = useRef(null);
  const mensagem = useRef(null);
  const [titulo, recusar] = useTituloDoFormulario('Esqueci minha senha', { email: erro });

  // RNF-10 / CA-4: o erro que não é do campo e a mensagem de sucesso recebem o foco
  useEffect(() => {
    if (erroGeral) alerta.current?.focus();
  }, [erroGeral]);
  useEffect(() => {
    if (enviadoPara !== null) mensagem.current?.focus();
    else if (voltouDaMensagem.current) campo.current?.focus(); // "Usar outro e-mail"
  }, [enviadoPara]);

  async function enviar(evento) {
    evento.preventDefault();
    setErroGeral('');
    // RS-16: a mesma regra e a mesma mensagem do cadastro (RF-01 / CA-3)
    const invalido = validarEmail(email);
    setErro(invalido);
    if (invalido) {
      recusar();
      return campo.current.focus();
    }

    setEnviando(true);
    try {
      await authService.pedirRedefinicao({ email: email.trim() });
      setEnviadoPara(email.trim()); // o texto vem do campo, nunca da resposta
    } catch (falha) {
      setErroGeral(falha.message); // 429 e falha de rede chegam com o texto certo (RF-29 / CA-7, RNF-10 / CA-16)
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className={layout.pagina}>
      <title>{titulo}</title>
      <h1>Esqueci minha senha</h1>
      {enviadoPara !== null ? (
        <div ref={mensagem} tabIndex="-1">
          <p>
            Se o e-mail <strong className={styles.email}>{enviadoPara}</strong> estiver cadastrado, você vai receber um link para criar uma nova
            senha. Confira também a caixa de spam.
          </p>
          <p>O link vale por 30 minutos. Se você pedir outro, só o mais recente vai funcionar.</p>
          <p>
            Se o e-mail não chegar, veja a página <Link to="/ajuda">Ajuda</Link>.
          </p>
          <Button
            variant="secondary"
            onClick={() => {
              voltouDaMensagem.current = true;
              setEnviadoPara(null);
            }}
          >
            Usar outro e-mail
          </Button>
          <p className={layout.alternativa}>
            <Link to="/entrar">Voltar para entrar</Link>
          </p>
        </div>
      ) : (
        <>
          <p>Informe o e-mail da sua conta. Vamos enviar um link para você criar uma nova senha.</p>
          <Card>
            <form onSubmit={enviar} noValidate className={layout.formulario}>
              {erroGeral && (
                <Alert tipo="erro" ref={alerta}>
                  {erroGeral}
                </Alert>
              )}
              <FormField
                id="email"
                ref={campo}
                label="E-mail"
                type="email"
                autoComplete="email"
                inputMode="email"
                obrigatorio
                value={email}
                onChange={({ target }) => {
                  setEmail(target.value);
                  setErro(undefined);
                }}
                onBlur={() => email.trim() && setErro(validarEmail(email))} // critério 3: só se algo foi digitado
                erro={erro}
              />
              <Button type="submit" carregando={enviando}>
                Enviar link
              </Button>
            </form>
          </Card>
          <p className={layout.alternativa}>
            <Link to="/entrar">Voltar para entrar</Link>
          </p>
        </>
      )}
    </div>
  );
}
