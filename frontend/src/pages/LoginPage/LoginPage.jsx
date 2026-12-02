import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useSessao } from '../../SessaoProvider';
import Alert from '../../components/Alert/Alert';
import Button from '../../components/Button/Button';
import Card from '../../components/Card/Card';
import FormField from '../../components/FormField/FormField';
import { avisoDaSenha } from '../../regraDaSenha';
import layout from '../../styles/pagina-formulario.module.css';

export default function LoginPage() {
  const { entrar } = useSessao();
  const navigate = useNavigate();
  const [valores, setValores] = useState({ email: '', senha: '' });
  const [erros, setErros] = useState({});
  const [erroGeral, setErroGeral] = useState('');
  const [enviando, setEnviando] = useState(false);

  // ao alterar um campo, o erro dele sai e o aviso volta a acompanhar a digitação
  const alterar = ({ target }) => {
    setValores({ ...valores, [target.name]: target.value });
    setErros({ ...erros, [target.name]: undefined });
  };

  async function enviar(evento) {
    evento.preventDefault();
    setErroGeral('');
    // RS-16: o login só confere se os campos foram preenchidos, nunca o formato do e-mail.
    // RS-02, RF-04 / CA-9: na senha, só o conjunto de caracteres e o máximo de 72; mínimo e composição não (senhas antigas continuam entrando).
    const avisoSenha = avisoDaSenha(valores.senha);
    const invalidos = {};
    if (!valores.email.trim()) invalidos.email = 'Informe o e-mail.';
    if (!valores.senha) invalidos.senha = 'Informe a senha.';
    else if (avisoSenha) invalidos.senha = avisoSenha;
    setErros(invalidos);
    const primeiro = Object.keys(invalidos)[0];
    if (primeiro) return evento.currentTarget.elements[primeiro].focus();

    setEnviando(true);
    try {
      await entrar(valores);
      navigate('/');
    } catch (erro) {
      setErroGeral(erro.message); // 401 e 429 chegam com o texto da API (RF-04 / CA-2 e CA-6)
    } finally {
      setEnviando(false); // RNF-09 / CA-2: depois de sucesso ou erro, o botão volta a ficar disponível
    }
  }

  return (
    <div className={layout.pagina}>
      <h1>Entrar</h1>
      <Card>
        <form onSubmit={enviar} noValidate className={layout.formulario}>
          {erroGeral && <Alert tipo="erro">{erroGeral}</Alert>}
          <FormField id="email" label="E-mail" type="email" autoComplete="email" obrigatorio value={valores.email} onChange={alterar} erro={erros.email} />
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
          <Button type="submit" carregando={enviando}>
            Entrar
          </Button>
        </form>
      </Card>
    </div>
  );
}
