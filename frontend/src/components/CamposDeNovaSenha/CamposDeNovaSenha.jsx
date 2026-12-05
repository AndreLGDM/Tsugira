import { useState } from 'react';
import { AVISO_DE_SENHA_VAZADA, avisoDaConfirmacao, avisoDaSenha } from '../../regraDaSenha';
import useConsultaDeVazamento from '../../useConsultaDeVazamento';
import FormField from '../FormField/FormField';
import RegrasDaSenha from '../RegrasDaSenha/RegrasDaSenha';

// RF-05 / CA-7, CA-9, RF-29 / CA-10, CA-11: "Nova senha" (com a lista de regras, o medidor e o aviso de senha vazada, RS-46, RS-47) e "Confirmar
// nova senha", iguais na troca de senha e na redefinição. Quem usa guarda os valores (nomes `novaSenha` e `confirmacao`) e os erros por campo.
// `avisoExtra` entra acima do balão de senha vazada (ex.: "igual à atual"); `dadosPessoais` alimenta o medidor.
export default function CamposDeNovaSenha({ novaSenha, confirmacao, erros, aoAlterar, dadosPessoais, avisoExtra }) {
  const { vazada, consultarAoSair } = useConsultaDeVazamento(novaSenha);
  const [conferida, setConferida] = useState(false); // RF-01 / CA-12: nunca volta a falso

  return (
    <>
      <FormField
        id="novaSenha"
        label="Nova senha"
        type="password"
        autoComplete="new-password"
        obrigatorio
        value={novaSenha}
        onChange={aoAlterar}
        onBlur={consultarAoSair}
        erro={erros.novaSenha}
        aviso={avisoDaSenha(novaSenha) ?? avisoExtra}
        balao={vazada ? AVISO_DE_SENHA_VAZADA : undefined}
      />
      <RegrasDaSenha senha={novaSenha} dadosPessoais={dadosPessoais} vazada={vazada} />
      <FormField
        id="confirmacao"
        label="Confirmar nova senha"
        type="password"
        autoComplete="new-password"
        obrigatorio
        confirmacao
        sucesso={confirmacao === novaSenha}
        value={confirmacao}
        onChange={(evento) => {
          aoAlterar(evento);
          if (evento.target.value.length >= novaSenha.length) setConferida(true);
        }}
        onBlur={({ target }) => target.value && setConferida(true)}
        erro={erros.confirmacao}
        aviso={avisoDaConfirmacao(novaSenha, confirmacao, conferida)}
      />
    </>
  );
}
