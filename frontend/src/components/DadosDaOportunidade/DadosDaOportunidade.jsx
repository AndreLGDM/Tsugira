import formatarData from '../../formatarData';
import { IconeDoAviso } from '../Input/Input';
import { MODALIDADE, PUBLICO_PRIORITARIO } from '../../textosDeLista';
import styles from './DadosDaOportunidade.module.css';

const SEM_INSCRICAO = ['Prazo para se inscrever', 'Vagas'];

// RF-16 / CA-14, ADR-039: o selo vem pronto do servidor (`cnpjConferidoEm`); ícone e texto, nunca só a cor. Sem conferência, nada aparece.
function SeloDoCnpj({ conferidoEm }) {
  return (
    <span className={styles.selo}>
      <IconeDoAviso tipo="sucesso" />
      <span className={styles.seloTitulo}>CNPJ verificado</span>
      <span>conferido na Receita em {formatarData(conferidoEm)}</span>
    </span>
  );
}

// RNF-10 / CA-5, CA-6: o que o cartão e o detalhe da oportunidade mostram, com os textos de tela (nunca os códigos) e as datas como
// "31/12/2026" e "05/01/2027 às 14:00". ONLINE vem sem local (RF-11 / CA-7) e, com ou sem cidade gravada (RF-11 / CA-19), a tela não tem as
// linhas "Local" nem "Cidade": "Online" aparece uma vez só, na linha "Modalidade" (RF-15 / CA-6, RF-16 / CA-17).
// RS-20: tudo entra como texto. `semPublico`: o cartão com o selo "Para mulheres" não repete a linha (o detalhe a mostra sempre);
// `publicoPorUltimo` (o cartão): "Público" fecha a lista, e a falta dela não troca os outros campos de lado na grade de duas colunas;
// `aposOLocal`: um aviso que fica junto do endereço (a frase de demonstração do detalhe), na linha "Modalidade" quando é ONLINE;
// `aposACidade`: um aviso que fica junto da cidade (RF-12 / CA-7).
export default function DadosDaOportunidade({ oportunidade: o, semPublico = false, publicoPorUltimo = false, aposOLocal, aposACidade }) {
  const online = o.modalidade === 'ONLINE';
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
    [
      'Modalidade',
      <>
        {MODALIDADE[o.modalidade]}
        {online && aposOLocal}
      </>,
    ],
    ...(online
      ? []
      : [
          [
            'Cidade',
            <>
              {o.cidade}, {o.uf}
              {aposACidade}
            </>,
          ],
          [
            'Local',
            <>
              {o.local}
              {aposOLocal}
            </>,
          ],
        ]),
    ['Início', formatarData(o.inicio)],
    ['Prazo para se inscrever', formatarData(o.prazo)],
    ['Vagas', `${o.vagas} ${o.vagas === 1 ? 'vaga' : 'vagas'} no total`],
  ];
  // RF-12 / CA-3: a removida pelo ADMIN já não aceita inscrição; prazo e vagas não fazem sentido
  const ocultas = [...(o.removidaPeloAdminEm ? SEM_INSCRICAO : []), ...(semPublico ? ['Público'] : [])];
  const mostradas = linhas.filter(([rotulo]) => !ocultas.includes(rotulo));
  const publico = mostradas.findIndex(([rotulo]) => rotulo === 'Público');
  if (publicoPorUltimo && publico >= 0) mostradas.push(...mostradas.splice(publico, 1));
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
