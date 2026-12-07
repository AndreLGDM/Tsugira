import { useEffect, useRef, useState } from 'react';

// RNF-10 / CA-21: o resumo nasce no envio recusado com dois ou mais campos com erro e recebe o foco no lugar do primeiro campo.
// `campos` é a lista da tela, na ordem dela: [chave do erro, id do elemento que recebe o foco, rótulo visível].
// `validar` é a validação que a página já usa no envio (devolve os erros por chave, a partir dos valores de agora).
// Enquanto o resumo está na tela, ele lista todo campo que a validação recusa agora ou que tem erro na tela (os do servidor e os
// mostrados ao sair do campo), sem mover o foco; ao chegar a 0, some e só volta no próximo envio (sair de um campo nunca o cria).
export default function useResumoDeErros(erros, campos, validar) {
  const ref = useRef(null);
  const [ativo, setAtivo] = useState(false);
  const [pedido, setPedido] = useState(0);

  useEffect(() => {
    if (pedido) ref.current?.focus();
  }, [pedido]);

  const falhando = ativo ? validar() : {};
  const resumo = ativo ? campos.filter(([chave]) => erros[chave] || falhando[chave]).map(([, id, rotulo]) => ({ id, rotulo })) : [];
  const acabou = ativo && resumo.length === 0;

  useEffect(() => {
    if (acabou) setAtivo(false);
  }, [acabou]);

  // `comErro`: os erros do envio (os da tela e os do 400). Devolve true quando o resumo recebe o foco; com um só erro, a página foca o campo.
  const anunciar = (comErro) => {
    const dois = campos.filter(([chave]) => comErro[chave]).length >= 2;
    setAtivo(dois);
    if (dois) setPedido((n) => n + 1);
    return dois;
  };

  return { ref, anunciar, resumo };
}
