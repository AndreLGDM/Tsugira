import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import authService from './services/authService';
import usuarioService from './services/usuarioService';

const SessaoContext = createContext(null);

// RS-07: quem está logado fica só em memória; o cookie HttpOnly não é lido por ninguém aqui.
export default function SessaoProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [carregando, setCarregando] = useState(true);

  // UC-05: a cada carga, pergunta ao servidor quem está logado; 401 só significa "visitante".
  useEffect(() => {
    let ativo = true;
    usuarioService
      .buscarEu()
      .then((eu) => ativo && setUsuario(eu))
      .catch(() => ativo && setUsuario(null))
      .finally(() => ativo && setCarregando(false));
    return () => {
      ativo = false;
    };
  }, []);

  const valor = useMemo(
    () => ({
      usuario,
      carregando,
      // UC-03: guarda o resumo devolvido pelo login para montar o menu do perfil.
      entrar: async (credenciais) => setUsuario(await authService.entrar(credenciais)),
      // UC-04: shortcut: se a rede falhar o cookie continua no navegador, mas a tela já esquece o usuário; o próximo carregamento da página recupera a sessão, trocar por aviso de erro se isso incomodar.
      sair: async () => {
        await authService.sair().catch(() => {});
        setUsuario(null);
      },
    }),
    [usuario, carregando],
  );

  return <SessaoContext value={valor}>{children}</SessaoContext>;
}

export function useSessao() {
  return useContext(SessaoContext);
}
