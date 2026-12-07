import { useMemo, useState } from 'react';
import validarCadastro, { validarData } from './pages/CadastroCidadaoPage/validacao';
import { conferirConfirmacao, dadosPessoais } from './regraDaSenha';
import useConsultaDeVazamento from './useConsultaDeVazamento';

export const CONTA_INICIAL = { nome: '', email: '', senha: '', confirmacao: '', dia: '', mes: '', ano: '', aceitePrivacidade: false };
const COM_VALIDACAO_AO_SAIR = ['nome', 'email'];

// Estado e tratadores dos dados da conta (nome, e-mail, senha, confirmação, data de nascimento e aceite), iguais no cadastro
// de cidadão (RF-01) e no do responsável da organização (RF-03 / CA-8). `extras` são os campos que a tela acrescenta, com o valor inicial.
export default function useFormularioDeConta(extras = {}) {
  const [valores, setValores] = useState({ ...CONTA_INICIAL, ...extras });
  const [erros, setErros] = useState({});
  const [confirmacaoConferida, setConfirmacaoConferida] = useState(false); // RF-01 / CA-12: nunca volta a falso
  const { vazada, consultarAoSair } = useConsultaDeVazamento(valores.senha); // RF-01 / CA-19, RS-47
  const dadosDoMedidor = useMemo(() => dadosPessoais(valores.nome, valores.email), [valores.nome, valores.email]);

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
    // RF-01 / CA-13: a data colada (mais de uma parte muda de uma vez) é conferida na hora, com a frase dos 120 anos ou a dos 18
    const colou = ['dia', 'mes', 'ano'].filter((parte) => data[parte] !== valores[parte]).length > 1;
    if (erros.dataNascimento || colou) setErros({ ...erros, dataNascimento: validarData(data.dia, data.mes, data.ano) });
  };

  // RF-01 / CA-13: a mesma validação do envio, ao sair do grupo; só se algo foi digitado (quem só passou pelo grupo não leva mensagem)
  const sairDaData = () => {
    if (valores.dia || valores.mes || valores.ano) setErros((atuais) => ({ ...atuais, dataNascimento: validarData(valores.dia, valores.mes, valores.ano) }));
  };

  const sairDaConfirmacao = ({ target }) => target.value && setConfirmacaoConferida(true);

  // erros do envio: os da conta e, só com os campos acabados de digitar, a conferência da confirmação (RF-01 / CA-12)
  const validar = () => {
    const confirmacao = conferirConfirmacao(valores.senha, valores.confirmacao);
    return { ...validarCadastro(valores), ...(confirmacao && { confirmacao }) };
  };

  return {
    valores,
    setValores,
    erros,
    setErros,
    alterar,
    sairDoCampo,
    alterarData,
    sairDaData,
    sairDaConfirmacao,
    confirmacaoConferida,
    vazada,
    consultarAoSair,
    dadosDoMedidor,
    validar,
  };
}
