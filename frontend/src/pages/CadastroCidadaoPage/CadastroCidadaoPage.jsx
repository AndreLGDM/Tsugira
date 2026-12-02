import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router';
import authService from '../../services/authService';
import usuarioService from '../../services/usuarioService';
import Alert from '../../components/Alert/Alert';
import Button from '../../components/Button/Button';
import Card from '../../components/Card/Card';
import FormField from '../../components/FormField/FormField';
import { IconeDoAviso } from '../../components/Input/Input';
import RegrasDaSenha from '../../components/RegrasDaSenha/RegrasDaSenha';
import { avisoDaConfirmacao, avisoDaSenha, conferirConfirmacao, dadosPessoais, validarSenha } from '../../regraDaSenha';
import validarCadastro from './validacao';
import layout from '../../styles/pagina-formulario.module.css';
import styles from './CadastroCidadaoPage.module.css';

const CAMPOS = ['nome', 'email', 'senha', 'confirmacao', 'dataNascimento', 'aceitePrivacidade']; // ordem da tela: o foco vai ao primeiro com erro
const INICIAL = { nome: '', email: '', senha: '', confirmacao: '', dataNascimento: '', aceitePrivacidade: false };

export default function CadastroCidadaoPage() {
  const [valores, setValores] = useState(INICIAL);
  const [erros, setErros] = useState({});
  const [erroGeral, setErroGeral] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [criada, setCriada] = useState(false);
  const [confirmacaoConferida, setConfirmacaoConferida] = useState(false); // RF-01 / CA-12: nunca volta a falso
  const [senhaVazada, setSenhaVazada] = useState(null); // RS-47: a senha que a consulta disse vazada
  const senhaDoCampo = useRef(''); // a senha de agora, para descartar a resposta de uma consulta antiga
  const dadosDoMedidor = useMemo(() => dadosPessoais(valores.nome, valores.email), [valores.nome, valores.email]);

  // ao alterar um campo, o erro dele sai e o aviso volta a acompanhar a digitação
  const alterar = ({ target }) => {
    const valor = target.type === 'checkbox' ? target.checked : target.value;
    setValores({ ...valores, [target.name]: valor });
    if (target.name === 'senha') senhaDoCampo.current = valor;
    // RF-01 / CA-12: mudar a senha também tira o erro da confirmação, e a mensagem volta a acompanhar em tempo real
    setErros({ ...erros, [target.name]: undefined, ...(target.name === 'senha' && { confirmacao: undefined }) });
    if (target.name === 'senha') setSenhaVazada(null);
    if (target.name === 'confirmacao' && valor.length >= valores.senha.length) setConfirmacaoConferida(true);
  };

  // RF-01 / CA-19, RS-47: ao sair de "Senha" dentro da regra, pergunta à API se ela já vazou. É só aviso: erro ou demora não mostram nada.
  // A resposta vale só enquanto a senha do campo for a consultada: a de uma senha anterior é descartada.
  function consultarVazamento() {
    const { senha } = valores;
    if (validarSenha(senha)) return;
    authService.consultarVazamento({ senha }).then(
      ({ vazada }) => vazada && senha === senhaDoCampo.current && setSenhaVazada(senha),
      () => {},
    );
  }

  async function enviar(evento) {
    evento.preventDefault();
    setErroGeral('');
    const confirmacao = conferirConfirmacao(valores.senha, valores.confirmacao);
    const invalidos = { ...validarCadastro(valores), ...(confirmacao && { confirmacao }) };
    setErros(invalidos);
    const primeiro = CAMPOS.find((nome) => invalidos[nome]);
    if (primeiro) return evento.currentTarget.elements[primeiro].focus();

    setEnviando(true);
    try {
      const { confirmacao: _conferencia, ...dados } = valores; // a confirmação é conferência da tela: não vai para a API
      await usuarioService.cadastrarCidadao(dados); // RS-12: o corpo nunca leva perfil
      setCriada(true);
    } catch (erro) {
      setErroGeral(erro.message);
      setErros(erro.campos ?? {}); // RF-01 / CA-3: a mensagem da API fica ao lado de cada campo
    } finally {
      setEnviando(false);
    }
  }

  if (criada) {
    return (
      <div className={layout.pagina}>
        <h1>Criar conta</h1>
        <Alert tipo="sucesso">Conta criada. Entre para continuar.</Alert>
        <p>
          <Link to="/entrar" className={styles.link}>Ir para a tela de entrada</Link>
        </p>
      </div>
    );
  }

  return (
    <div className={layout.pagina}>
      <h1>Criar conta</h1>
      <Card>
        <form onSubmit={enviar} noValidate className={layout.formulario}>
          {erroGeral && <Alert tipo="erro">{erroGeral}</Alert>}
          <FormField id="nome" label="Nome completo" autoComplete="name" obrigatorio value={valores.nome} onChange={alterar} erro={erros.nome} />
          <FormField id="email" label="E-mail" type="email" autoComplete="email" obrigatorio value={valores.email} onChange={alterar} erro={erros.email} />
          <FormField
            id="senha"
            label="Senha"
            type="password"
            autoComplete="new-password"
            obrigatorio
            value={valores.senha}
            onChange={alterar}
            onBlur={consultarVazamento}
            erro={erros.senha}
            aviso={avisoDaSenha(valores.senha)}
          />
          <RegrasDaSenha senha={valores.senha} dadosPessoais={dadosDoMedidor} />
          {/* a região existe sempre: o leitor de tela só anuncia mudança numa região que já estava na página */}
          <p className={styles.vazada} aria-live="polite">
            {senhaVazada === valores.senha && (
              <>
                <IconeDoAviso />
                Esta senha já apareceu em vazamentos de dados. Recomendamos escolher outra.
              </>
            )}
          </p>
          <FormField
            id="confirmacao"
            label="Confirmar senha"
            type="password"
            autoComplete="new-password"
            obrigatorio
            confirmacao
            sucesso={valores.confirmacao === valores.senha}
            value={valores.confirmacao}
            onChange={alterar}
            onBlur={() => setConfirmacaoConferida(true)}
            erro={erros.confirmacao}
            aviso={avisoDaConfirmacao(valores.senha, valores.confirmacao, confirmacaoConferida)}
          />
          <FormField
            id="dataNascimento"
            label="Data de nascimento"
            type="date"
            autoComplete="bday"
            obrigatorio
            dica="Só para confirmar que você tem 18 anos ou mais."
            value={valores.dataNascimento}
            onChange={alterar}
            erro={erros.dataNascimento}
          />
          <div className={styles.aviso}>
            <h2>Aviso de privacidade</h2>
            <p>
              Para criar sua conta, guardamos seu nome, seu e-mail, sua data de nascimento (só para confirmar que você tem 18 anos ou mais) e sua senha, que fica
              protegida. Quando você se inscreve em uma oportunidade, a organização responsável vê seu nome, seu e-mail e a mensagem que você escrever. Não pedimos
              documentos, endereço, telefone nem renda. Você pode corrigir seus dados e excluir sua conta quando quiser, em &quot;Meus dados&quot;.
            </p>
          </div>
          <FormField
            id="aceitePrivacidade"
            label="Li o aviso de privacidade e concordo com o uso dos meus dados."
            type="checkbox"
            obrigatorio
            checked={valores.aceitePrivacidade}
            onChange={alterar}
            erro={erros.aceitePrivacidade}
          />
          <Button type="submit" carregando={enviando}>
            Criar conta
          </Button>
        </form>
      </Card>
    </div>
  );
}
