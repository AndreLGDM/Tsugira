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
  const [formularioAlterado, setFormularioAlterado] = useState(false); // UC-04: o AvisoDeSaida avisa; o Navbar pergunta antes de sair
  const navigate = useNavigate();
  const localizacao = useLocation();
  const irPara = useRef(navigate); // a função `sair` fica estável: lê o navigate atual daqui
  irPara.current = navigate;
  const aoChegar = useRef(null); // resolve a espera do sair() quando a navegação dele chega
  useEffect(() => {
    aoChegar.current?.();
    aoChegar.current = null;
  }, [localizacao]);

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
      // UC-04 / RF-04 / CA-5, CA-12: primeiro o pedido, depois a navegação, e só então a tela esquece o usuário (a rota protegida em que a
      // pessoa estava não chega a mandá-la ao login). Se o pedido falha, sair() rejeita e nada muda: o Navbar avisa.
      sair: async () => {
        await authService.sair();
        // espera a página inicial ser desenhada (o roteador de dados já navega na hora com flushSync; o de memória, dos testes, usa transição)
        const chegou = new Promise((resolver) => (aoChegar.current = resolver));
        irPara.current('/', { flushSync: true, state: { mensagem: 'Você saiu da sua conta.', focarTitulo: true, saiu: true } });
        await chegou;
        usuarioAtual.current = null;
        setUsuario(null);
        descartarRascunho();
      },
      // UC-37: depois da redefinição o servidor já apagou o cookie; a tela só esquece quem estava logado, sem chamar a API nem navegar
      esquecer: () => {
        usuarioAtual.current = null;
        setUsuario(null);
        descartarRascunho();
      },
      marcarFormularioAlterado: setFormularioAlterado,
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
    () => ({ usuario, carregando, temRascunho, formularioAlterado, ...acoes }),
    [usuario, carregando, temRascunho, formularioAlterado, acoes],
  );

  return <SessaoContext value={valor}>{children}</SessaoContext>;
}

export function useSessao() {
  return useContext(SessaoContext);
}
