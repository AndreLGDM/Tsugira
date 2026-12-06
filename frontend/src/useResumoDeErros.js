import { useEffect, useRef, useState } from 'react';

// RNF-10 / CA-21: o resumo nasce no envio recusado com dois ou mais campos com erro e recebe o foco no lugar do primeiro campo.
// `campos` é a lista da tela, na ordem dela: [chave do erro, id do elemento que recebe o foco, rótulo visível].
// Depois do envio, o resumo só acompanha os campos que entraram nele e ainda têm erro (sair de outro campo nunca o cria).
export default function useResumoDeErros(erros, campos) {
  const ref = useRef(null);
  const [chaves, setChaves] = useState([]);
  const [pedido, setPedido] = useState(0);

  useEffect(() => {
    if (pedido) ref.current?.focus();
  }, [pedido]);

  // `comErro`: os erros do envio (os da tela e os do 400). Devolve true quando o resumo recebe o foco; com um só erro, a página foca o campo.
  const anunciar = (comErro) => {
    const lista = campos.filter(([chave]) => comErro[chave]).map(([chave]) => chave);
    const dois = lista.length >= 2;
    setChaves(dois ? lista : []);
    if (dois) setPedido((n) => n + 1);
    return dois;
  };

  return {
    ref,
    anunciar,
    resumo: campos.filter(([chave]) => chaves.includes(chave) && erros[chave]).map(([, id, rotulo]) => ({ id, rotulo })),
  };
}
