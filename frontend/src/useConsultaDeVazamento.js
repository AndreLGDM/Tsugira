import { useEffect, useRef, useState } from 'react';
import authService from './services/authService';
import { validarSenha } from './regraDaSenha';

const PAUSA_MS = 500;

// RF-01 / CA-19, RS-46, RS-47 (PS-16): consulta a senha na pausa de digitação ou ao sair do campo, uma vez por senha.
// O mapa senha -> vazada mora só neste desenho da tela: nada em storage, endereço, console nem variável de módulo.
// É só aviso: a falha da consulta vale "não vazada" e não mostra nada.
export default function useConsultaDeVazamento(senha) {
  const consultadas = useRef(new Map());
  const [, redesenhar] = useState(0); // só para a tela ler o mapa de novo

  function consultar() {
    if (validarSenha(senha) || consultadas.current.has(senha)) return;
    consultadas.current.set(senha, false); // pendente e falha contam como consultadas
    authService.consultarVazamento({ senha }).then(
      ({ vazada }) => {
        if (!vazada) return;
        consultadas.current.set(senha, true);
        redesenhar((n) => n + 1);
      },
      () => {},
    );
  }

  useEffect(() => {
    const pausa = setTimeout(consultar, PAUSA_MS);
    return () => clearTimeout(pausa);
    // shortcut: depende só de `senha` de propósito, para outro campo não recomeçar a contagem; `consultar` só lê `senha` e o mapa
  }, [senha]);

  return { vazada: consultadas.current.get(senha) === true, consultarAoSair: consultar };
}
