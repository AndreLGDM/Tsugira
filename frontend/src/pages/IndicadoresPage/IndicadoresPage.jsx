import { useEffect, useRef, useState } from 'react';
import ErroAoCarregar from '../../components/ErroAoCarregar/ErroAoCarregar';
import indicadorService from '../../services/indicadorService';
import { PUBLICO_PRIORITARIO } from '../../textosDeLista';
import layout from '../../styles/pagina-formulario.module.css';
import styles from './IndicadoresPage.module.css';

const SEM_OPORTUNIDADES = 'Ainda não há oportunidades publicadas.';

// "A, B e C": a lista dos zeros numa frase só (RF-26 / CA-5).
const enumerar = (nomes) => (nomes.length > 1 ? `${nomes.slice(0, -1).join(', ')} e ${nomes.at(-1)}` : nomes[0]);

// RF-26 / CA-4, CA-5: só as contagens maiores que 0 viram linhas; as zeradas se reúnem numa frase logo abaixo da tabela.
function Tabela({ legenda, coluna, contagens }) {
  const comOportunidade = contagens.filter(({ total }) => total > 0);
  const zeradas = contagens.filter(({ total }) => total === 0);
  return (
    <>
      <table className={styles.tabela}>
        <caption>{legenda}</caption>
        <thead>
          <tr>
            <th scope="col">{coluna}</th>
            <th scope="col" className={styles.numero}>
              Oportunidades
            </th>
          </tr>
        </thead>
        <tbody>
          {comOportunidade.map(({ nome, total }) => (
            <tr key={nome}>
              <td>{nome}</td>
              <td className={styles.numero}>{total}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {zeradas.length > 0 && <p className={styles.zeros}>Sem oportunidades no momento: {enumerar(zeradas.map(({ nome }) => nome))}.</p>}
    </>
  );
}

// UC-12, RF-26: contagens públicas por categoria e por público prioritário, sem login.
export default function IndicadoresPage() {
  const [estado, setEstado] = useState('carregando'); // carregando | erro | pronto
  const [indicadores, setIndicadores] = useState(null);
  const [tentativa, setTentativa] = useState(0);
  const h1 = useRef(null);
  const tentarDeNovo = useRef(null);
  const refazendo = useRef(false); // "Tentar de novo" foi acionado e a resposta ainda não chegou

  useEffect(() => {
    let ativo = true;
    setEstado('carregando');
    indicadorService
      .consultar()
      .then((resposta) => {
        if (!ativo) return;
        setIndicadores(resposta);
        setEstado('pronto');
      })
      .catch(() => ativo && setEstado('erro'));
    return () => {
      ativo = false;
    };
  }, [tentativa]);

  // RNF-10 / CA-4: depois de "Tentar de novo" o botão some; o foco vai ao título (ou ao novo botão, se falhar) em vez de cair no body
  useEffect(() => {
    if (estado === 'pronto' && refazendo.current) h1.current.focus();
    if (estado === 'erro' && refazendo.current) tentarDeNovo.current.focus();
    if (estado !== 'carregando') refazendo.current = false;
  }, [estado]);

  const vazio = estado === 'pronto' && [...indicadores.porCategoria, ...indicadores.porPublicoPrioritario].every(({ total }) => total === 0);

  return (
    <div className={layout.pagina}>
      <title>Indicadores · Tsugira</title>
      <h1 ref={h1} tabIndex="-1">
        Indicadores
      </h1>
      {/* W3C ARIA22: a região viva já está na página quando o texto entra */}
      <div role="status">{estado === 'carregando' && 'Carregando...'}</div>
      {estado === 'erro' && (
        <ErroAoCarregar
          botao={tentarDeNovo}
          aoTentarDeNovo={() => {
            refazendo.current = true;
            setTentativa(tentativa + 1);
          }}
        />
      )}
      {vazio && <p>{SEM_OPORTUNIDADES}</p>}
      {estado === 'pronto' && !vazio && (
        <>
          <Tabela legenda="Oportunidades abertas por categoria" coluna="Categoria" contagens={indicadores.porCategoria} />
          <Tabela
            legenda="Oportunidades abertas por público prioritário"
            coluna="Público prioritário"
            contagens={indicadores.porPublicoPrioritario.map(({ nome, total }) => ({ nome: PUBLICO_PRIORITARIO[nome] ?? nome, total }))}
          />
        </>
      )}
    </div>
  );
}
