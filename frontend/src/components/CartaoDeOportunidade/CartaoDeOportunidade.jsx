import { Link } from 'react-router';
import Card from '../Card/Card';
import DadosDaOportunidade from '../DadosDaOportunidade/DadosDaOportunidade';
import styles from './CartaoDeOportunidade.module.css';

// RF-15 / CA-6, RF-17 / CA-1: o cartão da oportunidade, da busca e de "Minhas oportunidades". `linkDoTitulo` ({ to, state }) faz do título
// um link para o detalhe; as ações (`children`) e a situação vêm de quem usa. O selo "Para mulheres" é texto, não só cor (CA-3).
export default function CartaoDeOportunidade({ oportunidade, linkDoTitulo, situacao, children }) {
  return (
    <Card>
      <h2 className={styles.titulo}>{linkDoTitulo ? <Link {...linkDoTitulo}>{oportunidade.titulo}</Link> : oportunidade.titulo}</h2>
      {oportunidade.publicoPrioritario === 'MULHERES' && <p className={styles.selo}>Para mulheres</p>}
      {situacao && <p className={styles.situacao}>{situacao}</p>}
      <DadosDaOportunidade oportunidade={oportunidade} />
      {children}
    </Card>
  );
}
