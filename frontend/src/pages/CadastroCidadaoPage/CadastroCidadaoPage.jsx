import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import usuarioService from '../../services/usuarioService';
import Alert from '../../components/Alert/Alert';
import AvisoDeSaida from '../../components/AvisoDeSaida/AvisoDeSaida';
import Button from '../../components/Button/Button';
import CampoDataDeNascimento from '../../components/CampoDataDeNascimento/CampoDataDeNascimento';
import Card from '../../components/Card/Card';
import FormField from '../../components/FormField/FormField';
import RegrasDaSenha from '../../components/RegrasDaSenha/RegrasDaSenha';
import { AVISO_DE_SENHA_VAZADA, avisoDaConfirmacao, avisoDaSenha, conferirConfirmacao, dadosPessoais } from '../../regraDaSenha';
import useConsultaDeVazamento from '../../useConsultaDeVazamento';
import validarCadastro, { montarData, validarData } from './validacao';
import layout from '../../styles/pagina-formulario.module.css';
import styles from './CadastroCidadaoPage.module.css';

// Ordem da tela: o foco vai ao primeiro com erro. [chave do erro, id do campo que recebe o foco]: o erro da data vai para "Dia".
const CAMPOS = [
  ['nome', 'nome'],
  ['email', 'email'],
  ['senha', 'senha'],
  ['confirmacao', 'confirmacao'],
  ['dataNascimento', 'dia'],
  ['aceitePrivacidade', 'aceitePrivacidade'],
];
const INICIAL = { nome: '', email: '', senha: '', confirmacao: '', dia: '', mes: '', ano: '', aceitePrivacidade: false };
const COM_VALIDACAO_AO_SAIR = ['nome', 'email'];
const MENSAGEM_DE_CONTA_CRIADA = 'Conta criada. Entre para continuar.';

export default function CadastroCidadaoPage() {
  const [valores, setValores] = useState(INICIAL);
  const [erros, setErros] = useState({});
  const [erroGeral, setErroGeral] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [emailCriado, setEmailCriado] = useState(null); // com valor, o cadastro foi aceito e a tela vai ao login
  const navigate = useNavigate();
  const { key } = useLocation();
  const formulario = useRef(null);
  const alertaDoErro = useRef(null);
  const [confirmacaoConferida, setConfirmacaoConferida] = useState(false); // RF-01 / CA-12: nunca volta a falso
  const { vazada, consultarAoSair } = useConsultaDeVazamento(valores.senha); // RF-01 / CA-19, RS-47
  const dadosDoMedidor = useMemo(() => dadosPessoais(valores.nome, valores.email), [valores.nome, valores.email]);

  // RNF-10 / CA-7: qualquer campo diferente do inicial é "alterado"; depois do 201 não há mais o que perder
  const alterado = emailCriado === null && Object.keys(INICIAL).some((chave) => valores[chave] !== INICIAL[chave]);

  // RNF-10 / CA-4: o erro que não é de um campo leva o foco à mensagem
  useEffect(() => {
    if (erroGeral) alertaDoErro.current?.focus();
  }, [erroGeral]);

  // RF-01 / CA-11: a ida ao login espera o AvisoDeSaida saber que não há mais alteração (ele roda antes deste efeito)
  useEffect(() => {
    if (emailCriado !== null) navigate('/entrar', { state: { mensagem: MENSAGEM_DE_CONTA_CRIADA, email: emailCriado } });
  }, [emailCriado, navigate]);

  // ao alterar um campo, o erro dele sai e o aviso volta a acompanhar a digitação;
  // RNF-10 / CA-13: Nome e E-mail com mensagem na tela têm a mensagem recalculada a cada mudança (some quando o valor passa a valer)
  const alterar = ({ target }) => {
    const valor = target.type === 'checkbox' ? target.checked : target.value;
    const novos = { ...valores, [target.name]: valor };
    setValores(novos);
    const recalculado = COM_VALIDACAO_AO_SAIR.includes(target.name) && erros[target.name] ? validarCadastro(novos)[target.name] : undefined;
    // RF-01 / CA-12: mudar a senha também tira o erro da confirmação, e a mensagem volta a acompanhar em tempo real
    setErros({ ...erros, [target.name]: recalculado, ...(target.name === 'senha' && { confirmacao: undefined }) });
    if (target.name === 'confirmacao' && valor.length >= valores.senha.length) setConfirmacaoConferida(true);
  };

  // RNF-10 / CA-13: Nome e E-mail com algo digitado são validados ao sair, pela mesma validarCadastro do envio; vazio não é erro de quem só passou
  const sairDoCampo = ({ target }) => {
    if (target.value) setErros((atuais) => ({ ...atuais, [target.name]: validarCadastro(valores)[target.name] }));
  };

  // RF-01 / CA-13: a data guarda os três valores juntos; com mensagem na tela, ela é trocada pela da próxima validação (ou some, se a data vale)
  const alterarData = (data) => {
    setValores({ ...valores, ...data });
    if (erros.dataNascimento) setErros({ ...erros, dataNascimento: validarData(data.dia, data.mes, data.ano) });
  };

  // RF-01 / CA-13: a mesma validação do envio, ao sair do grupo; só se algo foi digitado (quem só passou pelo grupo não leva mensagem)
  const sairDaData = () => {
    if (valores.dia || valores.mes || valores.ano) setErros((atuais) => ({ ...atuais, dataNascimento: validarData(valores.dia, valores.mes, valores.ano) }));
  };

  async function enviar(evento) {
    evento.preventDefault();
    setErroGeral('');
    const confirmacao = conferirConfirmacao(valores.senha, valores.confirmacao);
    const invalidos = { ...validarCadastro(valores), ...(confirmacao && { confirmacao }) };
    setErros(invalidos);
    const focar = (erros) => {
      const primeiro = CAMPOS.find(([chave]) => erros[chave]);
      if (primeiro) formulario.current.elements[primeiro[1]].focus();
      return Boolean(primeiro);
    };
    if (focar(invalidos)) return undefined;

    setEnviando(true);
    try {
      // a confirmação e os três campos da data são da tela: a API recebe a data montada e o nome aparado (RF-01 / CA-13, CA-21)
      const { confirmacao: _conferencia, dia, mes, ano, ...resto } = valores;
      const dados = { ...resto, nome: valores.nome.trim(), dataNascimento: montarData(dia, mes, ano) };
      await usuarioService.cadastrarCidadao(dados); // RS-12: o corpo nunca leva perfil
      setEmailCriado(valores.email.trim());
    } catch (erro) {
      const campos = erro.campos ?? {};
      setErros(campos); // RF-01 / CA-3: a mensagem da API fica ao lado de cada campo
      if (!focar(campos)) setErroGeral(erro.message); // sem campo conhecido, a mensagem leva o foco
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className={layout.pagina}>
      <h1>Criar conta</h1>
      <AvisoDeSaida alterado={alterado} />
      <Card>
        <form ref={formulario} onSubmit={enviar} noValidate className={layout.formulario}>
          {erroGeral && (
            <Alert tipo="erro" ref={alertaDoErro}>
              {erroGeral}
            </Alert>
          )}
          <FormField id="nome" label="Nome completo" autoComplete="name" obrigatorio value={valores.nome} onChange={alterar} onBlur={sairDoCampo} erro={erros.nome} />
          <FormField id="email" label="E-mail" type="email" autoComplete="email" inputMode="email" obrigatorio value={valores.email} onChange={alterar} onBlur={sairDoCampo} erro={erros.email} />
          <FormField
            id="senha"
            label="Senha"
            type="password"
            autoComplete="new-password"
            obrigatorio
            value={valores.senha}
            onChange={alterar}
            onBlur={consultarAoSair}
            erro={erros.senha}
            aviso={avisoDaSenha(valores.senha)}
            balao={vazada ? AVISO_DE_SENHA_VAZADA : undefined}
          />
          <RegrasDaSenha senha={valores.senha} dadosPessoais={dadosDoMedidor} vazada={vazada} />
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
            onBlur={({ target }) => target.value && setConfirmacaoConferida(true)}
            erro={erros.confirmacao}
            aviso={avisoDaConfirmacao(valores.senha, valores.confirmacao, confirmacaoConferida)}
          />
          <CampoDataDeNascimento dia={valores.dia} mes={valores.mes} ano={valores.ano} aoMudar={alterarData} aoSairDoGrupo={sairDaData} erro={erros.dataNascimento} />
          <div className={styles.aviso}>
            <h2>Aviso de privacidade</h2>
            <p>
              Para criar sua conta, guardamos seu nome, seu e-mail e sua data de nascimento (só para confirmar que você tem 18 anos ou mais). Quando você se
              inscreve em uma oportunidade, a organização responsável vê seu nome, seu e-mail e a mensagem que você escrever. Não pedimos documentos, endereço,
              telefone nem renda. Você pode corrigir seus dados e excluir sua conta quando quiser, em &quot;Meus dados&quot;.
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
          <div className={styles.acoes}>
            <Button type="submit" carregando={enviando}>
              Criar conta
            </Button>
            {/* RNF-10 / CA-7: volta à tela anterior; aberto direto (key 'default', sem tela anterior no app), vai para a página inicial; com campo alterado, o AvisoDeSaida pergunta antes */}
            <Button variant="secondary" onClick={() => (key === 'default' ? navigate('/') : navigate(-1))}>
              Cancelar
            </Button>
          </div>
        </form>
      </Card>
      <p className={layout.alternativa}>
        Já tem conta? <Link to="/entrar">Entrar</Link>
      </p>
    </div>
  );
}
