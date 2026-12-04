import FormField from '../FormField/FormField';

const LIMITE = 500;
const MENSAGEM_LONGA = `A mensagem pode ter no máximo ${LIMITE} caracteres.`;
const DICA = 'Não inclua dados sensíveis, como números de documentos, renda ou endereço completo.';

// RF-19 / CA-13, RS-17: a mesma regra do servidor para a mensagem da inscrição (no máximo 500 caracteres; vazia vale).
export const validarMensagem = (mensagem) => (mensagem.length > LIMITE ? MENSAGEM_LONGA : undefined);

// RF-19, RF-21: o campo "Mensagem" da inscrição, no detalhe (enviar) e em Minhas inscrições (editar). Quem o usa guarda `valor` e `erro`
// (`aoMudar(texto)`, `aoErro(mensagem)`) e passa `id` e `label`; `ref` chega como prop (React 19). Sair do campo só acrescenta erro, nunca apaga
// o que o servidor mandou (RS-17); digitar com erro na tela o refaz.
export default function CampoDeMensagem({ valor, erro, aoMudar, aoErro, ...rest }) {
  return (
    <FormField
      type="textarea"
      rows="4"
      autoComplete="off"
      autoCapitalize="sentences"
      dica={DICA}
      limite={[0, LIMITE]}
      contagem={(texto) => texto.length}
      value={valor}
      onChange={({ target }) => {
        aoMudar(target.value);
        if (erro) aoErro(validarMensagem(target.value));
      }}
      onBlur={() => {
        const invalido = validarMensagem(valor);
        if (invalido) aoErro(invalido);
      }}
      erro={erro}
      {...rest}
    />
  );
}
