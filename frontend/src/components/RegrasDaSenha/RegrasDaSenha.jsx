import { useEffect, useMemo, useState } from 'react';
import { itensDaRegra, motivoDaForca, textoDaForca } from '../../regraDaSenha';
import styles from './RegrasDaSenha.module.css';

// RF-01 / CA-18, ADR-032: os quatro pacotes do medidor saem do pacote principal (import() dinâmico, o Vite os põe em
// arquivos à parte) e são baixados uma vez por carga da página, só por quem monta este componente. São arquivos do
// próprio site: digitar a senha não faz requisição (RS-46).
// "fácil" também vale como "facil": quem digita sem acento não escapa do dicionário (PS-14)
const semAcento = (dicionario) => [...new Set(Object.values(dicionario).flat().map((palavra) => palavra.normalize('NFD').replace(/[\u0300-\u036f]/g, '')))];

let medidorPromessa;
function carregarMedidor() {
  medidorPromessa ??= Promise.all([import('@zxcvbn-ts/core'), import('@zxcvbn-ts/language-common'), import('@zxcvbn-ts/language-en'), import('@zxcvbn-ts/language-pt-br')])
    .then(
      ([core, comum, en, ptBr]) =>
        // sem `translations`: o feedback traz as chaves, que motivoDaForca traduz (RF-01 / CA-20)
        new core.ZxcvbnFactory({
          graphs: comum.adjacencyGraphs,
          dictionary: { ...comum.dictionary, ...en.dictionary, ...ptBr.dictionary, ptBrSemAcento: semAcento(ptBr.dictionary) },
        }),
    )
    .catch((erro) => {
      medidorPromessa = undefined; // a próxima tela que montar o componente tenta de novo
      throw erro;
    });
  return medidorPromessa;
}

// Ícones decorativos: o estado também vem em texto ("Atendido", "Pendente" ou "Não atendido") e pelo formato (marca, círculo vazio ou X).
function Icone({ atendido, naoAtendido }) {
  return (
    <svg className={styles.icone} viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {atendido ? <path d="M5 12.5l4.5 4.5L19 7.5" /> : naoAtendido ? <path d="M6 6l12 12M18 6L6 18" /> : <circle cx="12" cy="12" r="7" />}
    </svg>
  );
}

const SEM_DADOS = [];

// RF-01 / CA-15, CA-18 e CA-20: lista de regras marcada em tempo real e medidor de força. Só informam: não impedem o envio.
export default function RegrasDaSenha({ senha, dadosPessoais = SEM_DADOS, vazada = false }) {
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
  const resultado = useMemo(() => (medidor && senha ? medidor.check(senha, dadosPessoais) : null), [medidor, senha, dadosPessoais]);
  // sem o medidor pronto, a nota é 0; com item da lista pendente ou mais de 72 caracteres, nunca passa de "fraca" (2)
  const nota = !senha ? null : Math.min(resultado?.score ?? 0, itens.some((item) => !item.atendido) || [...senha].length > 72 ? 2 : 4);
  // RF-01 / CA-20: o nome ou o e-mail da própria pessoa na senha tem o motivo próprio, antes do aviso da biblioteca
  const temDadoPessoal = dadosPessoais.some((dado) => dado.length >= 3 && senha.toLowerCase().includes(dado.toLowerCase()));
  const segmentos = nota <= 2 ? 1 : nota - 1;
  // com `vazada`, o balão da senha vazada diz o que importa e o motivo do medidor se cala (CA-20)
  const motivo = !vazada && nota !== null && nota < 4 && resultado ? motivoDaForca(temDadoPessoal ? { warning: 'userInputs', suggestions: [] } : resultado.feedback, resultado.sequence) : undefined;

  return (
    <div className={styles.regras}>
      <ul className={styles.lista}>
        {itens.map(({ texto, atendido, naoAtendido }) => (
          <li key={texto} className={atendido ? styles.atendido : naoAtendido ? styles.naoAtendido : styles.pendente}>
            <Icone atendido={atendido} naoAtendido={naoAtendido} />
            <span>{texto}</span>
            <span className={styles.oculto}>{atendido ? ': Atendido' : naoAtendido ? ': Não atendido' : ': Pendente'}</span>
          </li>
        ))}
      </ul>
      <div className={nota === null ? styles.medidor : `${styles.medidor} ${styles[`nota${nota}`]}`}>
        {nota !== null && (
          <div className={styles.barra} aria-hidden="true">
            {[1, 2, 3].map((posicao) => (
              <span key={posicao} className={posicao <= segmentos ? `${styles.segmento} ${styles.cheio}` : styles.segmento} />
            ))}
          </div>
        )}
        {/* a região existe sempre: o leitor de tela só anuncia mudança numa região que já estava na página */}
        <div className={styles.texto} aria-live="polite">
          {nota !== null && <p className={styles.forca}>{textoDaForca(nota)}</p>}
          {motivo && <p className={styles.motivo}>{motivo}</p>}
        </div>
      </div>
    </div>
  );
}
