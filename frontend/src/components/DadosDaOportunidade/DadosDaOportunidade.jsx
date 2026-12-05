import formatarData from '../../formatarData';
import { IconeDoAviso } from '../Input/Input';
import { MODALIDADE, PUBLICO_PRIORITARIO } from '../../textosDeLista';
import styles from './DadosDaOportunidade.module.css';

const SEM_INSCRICAO = ['Prazo para se inscrever', 'Vagas'];

// RF-16 / CA-14, ADR-039: o selo vem pronto do servidor (`cnpjConferidoEm`); ícone e texto, nunca só a cor. Sem conferência, nada aparece.
function SeloDoCnpj({ conferidoEm }) {
  return (
    <span className={styles.selo}>
      <IconeDoAviso sucesso />
      <span className={styles.seloTitulo}>CNPJ verificado</span>
      <span>conferido na Receita em {formatarData(conferidoEm)}</span>
    </span>
  );
}

// RNF-10 / CA-5, CA-6: o que o cartão e o detalhe da oportunidade mostram, com os textos de tela (nunca os códigos) e as datas como
// "31/12/2026" e "05/01/2027 às 14:00". ONLINE vem sem local: a tela mostra "Online" no lugar do endereço (RF-11 / CA-7).
// RS-20: tudo entra como texto.
export default function DadosDaOportunidade({ oportunidade: o }) {
  const linhas = [
    [
      'Organização',
      <>
        {o.organizacaoNome}
        {o.cnpjConferidoEm && <SeloDoCnpj conferidoEm={o.cnpjConferidoEm} />}
      </>,
    ],
    ['Categoria', o.categoriaNome],
    ['Público', PUBLICO_PRIORITARIO[o.publicoPrioritario]],
    ['Modalidade', MODALIDADE[o.modalidade]],
    ['Cidade', `${o.cidade}, ${o.uf}`],
    ['Local', o.local ?? 'Online'],
    ['Início', formatarData(o.inicio)],
    ['Prazo para se inscrever', formatarData(o.prazo)],
    ['Vagas', `${o.vagas} ${o.vagas === 1 ? 'vaga' : 'vagas'} no total`],
  ];
  // RF-12 / CA-3: a removida pelo ADMIN já não aceita inscrição; prazo e vagas não fazem sentido
  const mostradas = o.removidaPeloAdminEm ? linhas.filter(([rotulo]) => !SEM_INSCRICAO.includes(rotulo)) : linhas;
  return (
    <dl className={styles.dados}>
      {mostradas.map(([rotulo, valor]) => (
        <div key={rotulo} className={styles.linha}>
          <dt>{rotulo}</dt>
          <dd>{valor}</dd>
        </div>
      ))}
    </dl>
  );
}
