import { Link } from 'react-router';
import Card from '../Card/Card';
import DadosDaOportunidade from '../DadosDaOportunidade/DadosDaOportunidade';
import styles from './CartaoDeOportunidade.module.css';

// RF-15 / CA-6 e CA-22, RF-12 / CA-8, RF-17 / CA-1: o cartão da oportunidade, da busca e de "Minhas oportunidades"; `resumo` (sem ele, nada) vem antes da situação. `linkDoTitulo` ({ to, state }) faz do título
// um link para o detalhe; as ações (`children`) e a situação vêm de quem usa. Os selos ("Para mulheres" e, com `demonstracao`, "Exemplo fictício",
// RNF-08 / CA-4, RS-56) são texto comum numa faixa que vem logo depois do título no código, para o leitor de tela ouvir o título primeiro, e
// o CSS sobe ao topo do cartão. A faixa existe também vazia: ela reserva a altura de uma linha, e os títulos de uma mesma linha da grade se alinham.
// Com o selo "Para mulheres" a linha "Público" não se repete (CA-1). `aposACidade` (RF-12 / CA-7) é o aviso que fica junto da linha da cidade.
export default function CartaoDeOportunidade({ oportunidade, linkDoTitulo, situacao, aposACidade, children }) {
  const paraMulheres = oportunidade.publicoPrioritario === 'MULHERES';
  return (
    <Card>
      <div className={styles.conteudo}>
        <h3 className={styles.titulo}>{linkDoTitulo ? <Link {...linkDoTitulo}>{oportunidade.titulo}</Link> : oportunidade.titulo}</h3>
        <div className={styles.selos}>
          {paraMulheres && (
            <>
              <span className={styles.selo}>Para mulheres</span>{' '}
            </>
          )}
          {oportunidade.demonstracao && <span className={`${styles.selo} ${styles.demonstracao}`}>Exemplo fictício</span>}
        </div>
        {oportunidade.resumo && <p className={styles.resumo}>{oportunidade.resumo}</p>}
        {situacao && <p className={styles.situacao}>{situacao}</p>}
        <DadosDaOportunidade oportunidade={oportunidade} semPublico={paraMulheres} publicoPorUltimo aposACidade={aposACidade} />
        {children}
      </div>
    </Card>
  );
}
