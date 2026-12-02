import { useEffect, useRef, useState } from 'react';
import authService from './services/authService';
import { validarSenha } from './regraDaSenha';

const PAUSA_MS = 500;

// RF-01 / CA-19, RS-46, RS-47 (PS-16, PS-17): consulta a senha na pausa de digitação ou ao sair do campo.
// Só a resposta 200 do serviço é guardada; depois de falha (inclusive 503) a mesma senha tem uma nova tentativa única.
// Os mapas moram só neste desenho da tela: nada em storage, endereço, console nem variável de módulo.
// É só aviso: a falha da consulta não mostra nada e vale "não vazada".
const MAX_TENTATIVAS = 2;

export default function useConsultaDeVazamento(senha) {
  const resultados = useRef(new Map()); // senha -> vazada, só respostas 200
  const tentativas = useRef(new Map()); // senha -> consultas enviadas
  const pendentes = useRef(new Set()); // senhas com consulta em andamento
  const [, redesenhar] = useState(0); // só para a tela ler os resultados de novo

  function consultar() {
    const enviadas = tentativas.current.get(senha) ?? 0;
    if (validarSenha(senha) || resultados.current.has(senha) || pendentes.current.has(senha) || enviadas >= MAX_TENTATIVAS) return;
    tentativas.current.set(senha, enviadas + 1);
    pendentes.current.add(senha);
    authService.consultarVazamento({ senha }).then(
      ({ vazada }) => {
        pendentes.current.delete(senha);
        resultados.current.set(senha, vazada);
        if (vazada) redesenhar((n) => n + 1);
      },
      () => pendentes.current.delete(senha),
    );
  }

  useEffect(() => {
    const pausa = setTimeout(consultar, PAUSA_MS);
    return () => clearTimeout(pausa);
    // shortcut: depende só de `senha` de propósito, para outro campo não recomeçar a contagem; `consultar` só lê `senha` e o mapa
  }, [senha]);

  return { vazada: resultados.current.get(senha) === true, consultarAoSair: consultar };
}
