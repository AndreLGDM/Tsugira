import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import apiClient from './services/apiClient';
import { MSG_REDE } from './mensagens';
import authService from './services/authService';
import usuarioService from './services/usuarioService';

const SessaoContext = createContext(null);


// RS-07: quem está logado e o rascunho ficam só em memória; o cookie HttpOnly não é lido por ninguém aqui.
// Precisa ficar dentro do roteador: leva ao login (navigate) quando a sessão vence.
export default function SessaoProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [temRascunho, setTemRascunho] = useState(false);
  const navigate = useNavigate();
  const localizacao = useLocation();

  // Referências: a função do 401 é registrada uma vez, então lê sempre o valor atual daqui.
  const usuarioAtual = useRef(null);
  const rascunho = useRef(null); // { caminho, valores, dono } (RF-06 / CA-8); só um por vez
  const donoDoRascunho = useRef(null);
  const aoVencer = useRef(null);
  aoVencer.current = async () => {
    // trecho comum, seção 3: sem usuário em memória (login errado, recuperação da sessão, visitante) não faz nada
    if (!usuarioAtual.current) return;
    donoDoRascunho.current = usuarioAtual.current.id;
    usuarioAtual.current = null;
    const { pathname, search, hash } = localizacao;
    // espera a navegação terminar antes de esquecer o usuário: assim a rota protegida não chega a redirecionar ao login sem o state.sessaoExpirada;
    // flushSync: o roteador aplica a navegação numa transição, que sem isso é desenhada depois do setUsuario(null)
    await navigate('/entrar', { flushSync: true, state: { destino: `${pathname}${search}${hash}`, sessaoExpirada: true } });
    setUsuario(null);
  };

  // RF-06 / CA-7: o apiClient avisa esta função a cada 401.
  useEffect(() => {
    apiClient.aoReceber401(() => {
      aoVencer.current(); // sem await: o apiClient só avisa
    });
  }, []);

  // UC-05: a cada carga, pergunta ao servidor quem está logado; 401 só significa "visitante".
  useEffect(() => {
    let ativo = true;
    usuarioService
      .buscarEu()
      .then((eu) => {
        if (!ativo) return;
        usuarioAtual.current = eu;
        setUsuario(eu);
      })
      .catch(() => ativo && setUsuario(null))
      .finally(() => ativo && setCarregando(false));
    return () => {
      ativo = false;
    };
  }, []);

  const descartarRascunho = useCallback(() => {
    rascunho.current = null;
    setTemRascunho(false);
  }, []);

  const acoes = useMemo(
    () => ({
      // UC-03: depois do login, o usuário guardado vem de "Meus dados" (com a data), não do resumo do login.
      entrar: async (credenciais) => {
        await authService.entrar(credenciais);
        let eu;
        try {
          eu = await usuarioService.buscarEu();
        } catch {
          // o cookie pode ter sido gravado sem a tela saber quem é: desfaz o login e mostra a falha de rede
          await authService.sair().catch(() => {});
          throw Object.assign(new Error(MSG_REDE), { status: 0 });
        }
        // RS-07: o rascunho de outra conta nunca aparece para quem entrou agora
        if (rascunho.current && rascunho.current.dono !== eu.id) descartarRascunho();
        usuarioAtual.current = eu;
        setUsuario(eu);
      },
      // UC-04: shortcut: se a rede falhar o cookie continua no navegador, mas a tela já esquece o usuário; o próximo carregamento da página recupera a sessão, trocar por aviso de erro se isso incomodar.
      sair: async () => {
        await authService.sair().catch(() => {});
        usuarioAtual.current = null;
        setUsuario(null);
        descartarRascunho();
      },
      // RF-06 / CA-8: a página entrega os valores do formulário (nunca campo de senha) quando o envio volta 401.
      guardarRascunho: (caminho, valores) => {
        rascunho.current = { caminho, valores, dono: usuarioAtual.current?.id ?? donoDoRascunho.current };
        setTemRascunho(true);
      },
      // Devolve os valores uma única vez, só para o caminho que os guardou; senão null.
      retomarRascunho: (caminho) => {
        if (rascunho.current?.caminho !== caminho) return null;
        const { valores } = rascunho.current;
        descartarRascunho();
        return valores;
      },
    }),
    [descartarRascunho],
  );

  const valor = useMemo(
    () => ({ usuario, carregando, temRascunho, ...acoes }),
    [usuario, carregando, temRascunho, acoes],
  );

  return <SessaoContext value={valor}>{children}</SessaoContext>;
}

export function useSessao() {
  return useContext(SessaoContext);
}
