import { useEffect, useState } from 'react';

// RNF-10 / CA-14: "Nome da tela · Tsugira"; o prefixo "Erro: " só entra depois de um envio recusado (chame `recusar()`) e
// fica enquanto algum campo tiver mensagem. Erro mostrado ao sair do campo, sem envio, não põe o prefixo.
export default function useTituloDoFormulario(nome, erros) {
  const [recusado, setRecusado] = useState(false);
  const temErro = Object.values(erros).some(Boolean);

  useEffect(() => {
    if (!temErro) setRecusado(false);
  }, [temErro]);

  return [`${recusado && temErro ? 'Erro: ' : ''}${nome} · Tsugira`, () => setRecusado(true)];
}
