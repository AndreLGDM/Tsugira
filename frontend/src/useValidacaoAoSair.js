import { useRef } from 'react';

// RNF-10 / CA-13: o campo é conferido ao sair, só depois de a pessoa mudar o valor (quem só passou por ele não leva mensagem);
// com mensagem na tela, ela é recalculada a cada mudança e some quando o valor passa a valer.
// `validar(valores)` devolve os erros por chave, a mesma do envio; `setErros` grava a mensagem em erros[chave].
export default function useValidacaoAoSair(valores, erros, setErros, validar) {
  const mudados = useRef(new Set());
  return {
    aoAlterar: ({ target }) => {
      mudados.current.add(target.name);
      if (erros[target.name]) setErros((atuais) => ({ ...atuais, [target.name]: validar({ ...valores, [target.name]: target.value })[target.name] }));
    },
    aoSair: ({ target }) => {
      // só acrescenta mensagem: apagar a do servidor (RS-17) ao tirar o foco do campo, depois de um envio recusado, não cabe aqui
      const mensagem = mudados.current.has(target.name) && validar(valores)[target.name];
      if (mensagem) setErros((atuais) => ({ ...atuais, [target.name]: mensagem }));
    },
  };
}
