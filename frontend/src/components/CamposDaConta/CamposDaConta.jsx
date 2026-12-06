import { useContext } from 'react';
import { AVISO_DE_SENHA_VAZADA, avisoDaConfirmacao, avisoDaSenha } from '../../regraDaSenha';
import CampoDataDeNascimento from '../CampoDataDeNascimento/CampoDataDeNascimento';
import FormField from '../FormField/FormField';
import LinhaDeSiteDeTeste, { DemonstracaoContext } from '../LinhaDeSiteDeTeste/LinhaDeSiteDeTeste';
import RegrasDaSenha from '../RegrasDaSenha/RegrasDaSenha';
import Secao from '../Secao/Secao';
import styles from './CamposDaConta.module.css';

const AVISO_DO_CIDADAO =
  'Para criar sua conta, guardamos seu nome, seu e-mail e sua data de nascimento (só para confirmar que você tem 18 anos ou mais). ' +
  'Usamos seu e-mail para você entrar e, se você pedir, para enviar o link de criar uma nova senha. ' +
  'No site publicado na internet, seus dados ficam guardados em servidores nos Estados Unidos, e o e-mail com o link de nova senha é enviado pelo Gmail, do Google. ' +
  'Quando você se ' +
  'inscreve em uma oportunidade, a organização responsável vê seu nome, seu e-mail e a mensagem que você escrever. Não pedimos documentos, endereço, ' +
  'telefone nem renda. Você pode corrigir seus dados e excluir sua conta quando quiser, em "Meus dados".';

// Campos da conta (RF-01, RF-03 / CA-8) do hook useFormularioDeConta, na ordem da tela. Os `children` (os campos
// da organização, no cadastro dela) entram entre a data de nascimento e o aviso de privacidade.
// Com `titulo`, os campos da conta ficam numa seção com esse título. `dicaDoEmail`: orientação do campo E-mail (RF-03).
// `avisoDePrivacidade`: o texto do aviso (RS-31); sem ele, vale o do cadastro de cidadão.
export default function CamposDaConta({ conta, titulo, dicaDoEmail, avisoDePrivacidade = AVISO_DO_CIDADAO, children }) {
  const demonstracao = useContext(DemonstracaoContext);
  const { valores, erros, alterar, sairDoCampo, alterarData, sairDaData, sairDaConfirmacao, confirmacaoConferida, vazada, consultarAoSair, dadosDoMedidor } = conta;
  const dados = (
    <>
      <FormField id="nome" label="Nome completo" autoComplete="name" obrigatorio value={valores.nome} onChange={alterar} onBlur={sairDoCampo} erro={erros.nome} />
      <FormField id="email" label="E-mail" type="email" autoComplete="email" inputMode="email" obrigatorio dica={dicaDoEmail} value={valores.email} onChange={alterar} onBlur={sairDoCampo} erro={erros.email} />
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
        onBlur={sairDaConfirmacao}
        erro={erros.confirmacao}
        aviso={avisoDaConfirmacao(valores.senha, valores.confirmacao, confirmacaoConferida)}
      />
      <CampoDataDeNascimento dia={valores.dia} mes={valores.mes} ano={valores.ano} aoMudar={alterarData} aoSairDoGrupo={sairDaData} erro={erros.dataNascimento} />
    </>
  );
  return (
    <>
      {titulo ? <Secao titulo={titulo}>{dados}</Secao> : dados}
      {children}
      <div className={styles.aviso}>
        <h2>Aviso de privacidade</h2>
        <p>{avisoDePrivacidade}</p>
      </div>
      {/* RNF-08 / CA-5, RS-31: fora do texto do aviso de privacidade, que não muda */}
      {demonstracao && <LinhaDeSiteDeTeste />}
      <FormField
        id="aceitePrivacidade"
        label="Li o aviso de privacidade e concordo com o uso dos meus dados."
        type="checkbox"
        obrigatorio
        checked={valores.aceitePrivacidade}
        onChange={alterar}
        erro={erros.aceitePrivacidade}
      />
    </>
  );
}
