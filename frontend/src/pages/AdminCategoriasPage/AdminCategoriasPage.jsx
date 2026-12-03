import { useEffect, useRef, useState } from 'react';
import categoriaService from '../../services/categoriaService';
import Button from '../../components/Button/Button';
import ErroAoCarregar from '../../components/ErroAoCarregar/ErroAoCarregar';
import Toast from '../../components/Toast/Toast';
import useTituloDoFormulario from '../../useTituloDoFormulario';
import { CartaoDeCategoria, LinhaDeCategoria } from './CategoriaNaLista';
import JanelaDeCategoria from './JanelaDeCategoria';
import { semConfirmacao } from './regrasDaCategoria';
import styles from './AdminCategoriasPage.module.css';

const VAZIA = "Nenhuma categoria cadastrada. Use 'Nova categoria' para criar a primeira.";
const TEXTO_DO_RESULTADO = {
  criar: (nome) => `Categoria "${nome}" criada.`,
  editar: (nome) => `Nome alterado para "${nome}".`,
  remover: (nome) => `Categoria "${nome}" removida.`,
};

// UC-09, UC-28, UC-29, UC-30, RF-09: a lista de categorias do ADMIN, com criar, editar e remover em janelas.
// shortcut: sem paginação nem busca, a lista toda vem de uma vez; ela é pequena (ADR da fatia 3), paginar se passar de algumas dezenas.
export default function AdminCategoriasPage() {
  const [lista, setLista] = useState([]);
  const [estado, setEstado] = useState('carregando'); // carregando | erro | pronto
  const [tentativa, setTentativa] = useState(0);
  const [janela, setJanela] = useState(null); // { modo: 'criar' | 'editar' | 'remover', categoria }
  const [erros, setErros] = useState({}); // erros dos campos da janela, por nome do campo
  const [aviso, setAviso] = useState(null); // { depoisDe, texto }: resultado da última ação; `depoisDe` nulo = abaixo de "Nova categoria"
  const [foco, setFoco] = useState(null); // id-base do elemento que recebe o foco depois da próxima atualização
  const h1 = useRef(null);
  const refazendo = useRef(false); // "Tentar de novo" foi acionado e a resposta ainda não chegou
  const tentarDeNovo = useRef(null);
  const nova = useRef(null);
  const pedido = useRef(0); // só a resposta do último pedido vale
  const [titulo, recusar] = useTituloDoFormulario('Categorias', erros); // RNF-10 / CA-14

  // `silencioso`: refaz a lista depois de uma ação, sem tirá-la da tela. Devolve a lista, ou null se a chamada falhou: nesse caso
  // a tela mostra o erro com "Tentar de novo" em vez de uma lista que pode estar velha.
  function carregar(silencioso = false) {
    const meu = ++pedido.current;
    if (!silencioso) setEstado('carregando');
    return categoriaService
      .listar()
      .then((categorias) => {
        if (meu === pedido.current) {
          setLista(categorias);
          setEstado('pronto');
        }
        return categorias;
      })
      .catch(() => {
        if (meu === pedido.current) setEstado('erro');
        return null;
      });
  }

  useEffect(() => {
    carregar();
  }, [tentativa]);

  // RNF-10 / CA-4: depois de "Tentar de novo" o botão some; quando a resposta chega, o foco vai ao título (ou ao novo "Tentar de novo")
  useEffect(() => {
    if (estado === 'pronto' && refazendo.current) h1.current.focus();
    if (estado === 'erro' && refazendo.current) tentarDeNovo.current.focus();
    if (estado !== 'carregando') refazendo.current = false;
  }, [estado]);

  // RNF-10 / CA-4: o foco vai ao elemento `foco` quando ele aparece, em vez de cair no body. Cada categoria tem um botão no cartão e
  // outro na tabela, e só um deles aparece.
  useEffect(() => {
    if (!foco) return;
    if (foco === 'titulo') h1.current.focus();
    else if (foco === 'nova') nova.current.focus();
    else if (foco === 'tentar') tentarDeNovo.current.focus();
    else {
      const elementos = ['cartao', 'tabela'].map((variante) => document.getElementById(`${foco}-${variante}`)).filter(Boolean);
      (elementos.find((elemento) => elemento.getClientRects().length) ?? elementos[0])?.focus();
    }
    setFoco(null);
  }, [foco]);

  // RF-09 / CA-17: com `recarregar`, a categoria sumiu: a lista é pedida de novo e o foco vai ao título
  function fechar(recarregar = false) {
    setJanela(null);
    setErros({});
    // RNF-10 / CA-4, CA-8: com a lista em erro, o botão que abriu a janela sumiu: o foco vai a "Tentar de novo"
    if (estado === 'erro') setFoco('tentar');
    if (recarregar) carregar(true).then(() => setFoco('titulo'));
  }

  // RF-09 / CA-1, CA-5, CA-6: depois do sucesso, a lista é pedida de novo em vez de trocar o item pela resposta. A janela fecha
  // antes de o foco ir ao resultado; o erro volta para a janela, que sabe mostrá-lo.
  async function enviar(dados) {
    const { modo, categoria } = janela;
    let resposta;
    try {
      resposta =
        modo === 'criar'
          ? await categoriaService.criar(dados)
          : modo === 'editar'
            ? await categoriaService.atualizar(categoria.id, dados)
            : await categoriaService.remover(categoria.id, dados);
    } catch (erro) {
      if (semConfirmacao(erro)) carregar(true); // CA-16: confere o que o servidor gravou
      throw erro;
    }
    const antes = lista.map(({ id }) => id);
    const recarregada = await carregar(true);
    const novas = (recarregada ?? []).map(({ id }) => id);
    let depoisDe = modo === 'criar' ? resposta.id : categoria.id; // o aviso e o foco vão com a linha
    let alvo = depoisDe;
    if (modo === 'remover') {
      // a linha saiu: o aviso fica no lugar dela e o foco vai à seguinte (ou à anterior, ou a "Nova categoria" se a lista ficou vazia)
      const posicao = antes.indexOf(categoria.id);
      const anteriores = antes.slice(0, posicao).reverse().filter((id) => novas.includes(id));
      depoisDe = anteriores[0] ?? null;
      alvo = antes.slice(posicao + 1).find((id) => novas.includes(id)) ?? depoisDe;
    }
    fechar();
    // RNF-10 / CA-4, CA-8: a ação deu certo, mas a lista não voltou: o aviso fica abaixo de "Nova categoria", junto do erro de carga, e o foco vai a "Tentar de novo"
    if (!recarregada) depoisDe = null;
    setAviso({ depoisDe, texto: TEXTO_DO_RESULTADO[modo](resposta?.nome ?? categoria.nome) });
    setFoco(!recarregada ? 'tentar' : alvo === null ? 'nova' : `editar-${alvo}`);
  }

  // RNF-10 / CA-15, critério 2: o aviso da ação anterior some quando outra janela abre
  function abrirJanela(nova) {
    setAviso(null);
    setJanela(nova);
  }

  const itemDe = (categoria) => ({
    categoria,
    aviso: aviso?.depoisDe === categoria.id ? aviso.texto : undefined,
    fecharAviso: () => setAviso(null),
    abrirEdicao: () => abrirJanela({ modo: 'editar', categoria }),
    abrirRemocao: () => abrirJanela({ modo: 'remover', categoria }),
  });

  return (
    <div className={styles.pagina}>
      <title>{titulo}</title>
      <h1 ref={h1} tabIndex="-1">
        Categorias
      </h1>
      <div className={styles.nova}>
        <Button ref={nova} onClick={() => abrirJanela({ modo: 'criar' })}>
          Nova categoria
        </Button>
      </div>
      {aviso?.depoisDe === null && (
        <Toast noLugar aoFechar={() => setAviso(null)}>
          {aviso.texto}
        </Toast>
      )}
      {/* W3C ARIA22: a região viva já está na página quando o texto entra: "Carregando...", o total ou a lista vazia */}
      <div role="status">
        {estado === 'carregando' ? 'Carregando...' : estado === 'pronto' && (lista.length ? `${lista.length} ${lista.length === 1 ? 'categoria' : 'categorias'}.` : VAZIA)}
      </div>
      {estado === 'erro' && (
        <ErroAoCarregar
          botao={tentarDeNovo}
          aoTentarDeNovo={() => {
            refazendo.current = true;
            setTentativa(tentativa + 1);
          }}
        />
      )}
      {estado === 'pronto' && lista.length > 0 && (
        <>
          {/* RF-09 / CA-4: cartões abaixo de 768 px e tabela a partir daí; o CSS esconde (display: none) a que não vale */}
          <ul className={styles.cartoes}>
            {lista.map((categoria) => (
              <CartaoDeCategoria key={categoria.id} {...itemDe(categoria)} />
            ))}
          </ul>
          <table className={styles.tabela}>
            <caption className={styles.oculto}>Categorias cadastradas</caption>
            <thead>
              <tr>
                <th scope="col">Nome</th>
                <th scope="col">Ações</th>
              </tr>
            </thead>
            <tbody>
              {lista.map((categoria) => (
                <LinhaDeCategoria key={categoria.id} {...itemDe(categoria)} />
              ))}
            </tbody>
          </table>
        </>
      )}
      {janela && (
        <JanelaDeCategoria
          modo={janela.modo}
          categoria={janela.categoria}
          erros={erros}
          setErros={setErros}
          aoRecusar={recusar}
          aoEnviar={enviar}
          aoFechar={fechar}
        />
      )}
    </div>
  );
}
