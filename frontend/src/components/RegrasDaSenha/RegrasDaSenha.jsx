import { useEffect, useMemo, useState } from 'react';
import { itensDaRegra, textoDaForca } from '../../regraDaSenha';
import styles from './RegrasDaSenha.module.css';

// RF-01 / CA-18, ADR-032: os três pacotes do medidor saem do pacote principal (import() dinâmico, o Vite os põe em
// arquivos à parte) e são baixados uma vez por carga da página, só por quem monta este componente. São arquivos do
// próprio site: digitar a senha não faz requisição (RS-46).
let medidorPromessa;
function carregarMedidor() {
  medidorPromessa ??= Promise.all([import('@zxcvbn-ts/core'), import('@zxcvbn-ts/language-common'), import('@zxcvbn-ts/language-pt-br')])
    .then(
      ([core, comum, ptBr]) =>
        new core.ZxcvbnFactory({
          translations: ptBr.translations,
          graphs: comum.adjacencyGraphs,
          dictionary: { ...comum.dictionary, ...ptBr.dictionary },
        }),
    )
    .catch((erro) => {
      medidorPromessa = undefined; // a próxima tela que montar o componente tenta de novo
      throw erro;
    });
  return medidorPromessa;
}

// Ícones decorativos: o estado também vem em texto ("Atendido" ou "Pendente") e pelo formato (marca ou círculo vazio).
function Icone({ atendido }) {
  return (
    <svg className={styles.icone} viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {atendido ? <path d="M5 12.5l4.5 4.5L19 7.5" /> : <circle cx="12" cy="12" r="7" />}
    </svg>
  );
}

// RF-01 / CA-15 e CA-18: lista de regras marcada em tempo real e medidor de força. Só informam: não impedem o envio.
export default function RegrasDaSenha({ senha }) {
  const [medidor, setMedidor] = useState(null);

  useEffect(() => {
    let montado = true;
    // sem o medidor (arquivo que não chegou), a lista e o formulário seguem funcionando
    carregarMedidor().then((m) => montado && setMedidor(m), () => {});
    return () => {
      montado = false;
    };
  }, []);

  const itens = itensDaRegra(senha);
  const score = useMemo(() => (medidor && senha ? medidor.check(senha).score : null), [medidor, senha]);
  // RF-01 / CA-18: com item da lista pendente, a força nunca passa de "fraca"
  const nota = score !== null && itens.some((item) => !item.atendido) ? Math.min(score, 1) : score;

  return (
    <div className={styles.regras}>
      <ul className={styles.lista}>
        {itens.map(({ texto, atendido }) => (
          <li key={texto} className={atendido ? styles.atendido : styles.pendente}>
            <Icone atendido={atendido} />
            <span>{texto}</span>
            <span className={styles.oculto}>{atendido ? ': Atendido' : ': Pendente'}</span>
          </li>
        ))}
      </ul>
      {/* a região existe sempre: o leitor de tela só anuncia mudança numa região que já estava na página */}
      <p className={nota === null ? styles.forca : `${styles.forca} ${styles[`nota${nota}`]}`} aria-live="polite">
        {nota !== null && textoDaForca(nota)}
      </p>
    </div>
  );
}
