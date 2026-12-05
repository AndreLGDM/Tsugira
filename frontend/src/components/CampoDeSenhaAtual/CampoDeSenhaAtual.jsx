import { avisoDaSenha } from '../../regraDaSenha';
import FormField from '../FormField/FormField';

// RF-05 / CA-9, RF-27 / CA-8, RS-02: "Senha atual" da troca de senha e da exclusão da conta. Sem lista de regras e sem medidor: só o aviso
// imediato de caractere proibido ou de mais de 72 caracteres, que nunca apaga nem corta o que foi digitado. `ref` chega como prop (React 19).
export default function CampoDeSenhaAtual({ id, valor, erro, aoAlterar, ...rest }) {
  return (
    <FormField
      id={id}
      label="Senha atual"
      type="password"
      autoComplete="current-password"
      obrigatorio
      value={valor}
      onChange={aoAlterar}
      erro={erro}
      aviso={avisoDaSenha(valor)}
      {...rest}
    />
  );
}
