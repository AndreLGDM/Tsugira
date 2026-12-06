import { Link } from 'react-router';
import { IR_AO_TITULO } from '../../components/Navbar/Navbar';
import { useSessao } from '../../SessaoProvider';
import layout from '../../styles/pagina-formulario.module.css';
import styles from './AjudaPage.module.css';

// RF-32 / CA-4: [título, texto, perfis que veem, link [rótulo, destino, state]], na ordem da tabela do requisito.
// RS-10: escolher os casos pelo perfil é conforto; os links levam a telas que a API protege como sempre.
const LOGADOS = ['CIDADAO', 'ORGANIZACAO', 'ADMIN'];
const MEUS_DADOS = (rotulo, ancora) => [rotulo, `/meus-dados#${ancora}`]; // sem state.focarTitulo: o foco vai ao título da seção
const VOCE_RESOLVE = [
  [
    'Quero trocar minha senha',
    'Em Meus dados, preencha "Trocar senha" com a senha atual e a nova. Se não lembra a senha atual, ou esta conta não é sua, saia e use \'Esqueci minha senha\' na tela de entrar.',
    LOGADOS,
    MEUS_DADOS('Trocar senha', 'trocar-senha'),
  ],
  [
    'Quero cancelar uma inscrição',
    'Em Minhas inscrições, escolha "Cancelar inscrição" e confirme. Se a inscrição já foi aceita, você perde a vaga. Enquanto as inscrições estiverem abertas, você pode se inscrever de novo.',
    ['CIDADAO'],
    ['Minhas inscrições', '/minhas-inscricoes', IR_AO_TITULO],
  ],
  [
    'Quero excluir minha conta',
    'Em Meus dados, escolha "Excluir minha conta" e confirme com a sua senha. Seus dados e todas as suas inscrições são apagados, inclusive as já aceitas, e não dá para desfazer.',
    ['CIDADAO'],
    MEUS_DADOS('Excluir conta', 'excluir-conta'),
  ],
  [
    'Não consigo mudar o local ou a data de uma oportunidade',
    'Quando uma oportunidade já tem inscrições aceitas, local, cidade, UF, início e modalidade não podem mudar. Para mudar, remova a oportunidade em Minhas oportunidades e publique outra com os dados certos. Ao remover, quem já tem inscrição aceita perde a vaga.',
    ['ORGANIZACAO'],
    ['Minhas oportunidades', '/minhas-oportunidades', IR_AO_TITULO],
  ],
  [
    'Quero excluir a conta da organização',
    'Em Meus dados, escolha "Excluir minha conta" e confirme com a sua senha. Seus dados, a organização e todas as oportunidades dela saem do Tsugira, e não dá para desfazer. Quem se inscreveu passa a ver a oportunidade como indisponível.',
    ['ORGANIZACAO'],
    MEUS_DADOS('Excluir conta', 'excluir-conta'),
  ],
];
const ESCREVA = [
  ['Minha conta foi desativada', 'Se você não consegue entrar e acha que sua conta foi desativada, escreva contando o que aconteceu.', ['VISITANTE']],
  [
    'Cadastrei o e-mail errado',
    'O e-mail não pode ser trocado depois do cadastro. Escreva contando qual e-mail foi cadastrado e qual é o certo.',
    ['VISITANTE', 'CIDADAO', 'ORGANIZACAO'],
  ],
  [
    'Minha organização foi rejeitada e eu discordo',
    'Primeiro, veja o motivo em Minha organização: você pode corrigir os dados e salvar para pedir uma nova análise. Se ainda discordar, escreva explicando por quê.',
    ['VISITANTE', 'ORGANIZACAO'],
    ['Minha organização', '/minha-organizacao', IR_AO_TITULO],
  ],
  [
    'Não recebo o e-mail para criar uma nova senha',
    'Confira se digitou o e-mail certo e olhe a caixa de spam. Se pediu mais de uma vez, use só o e-mail mais recente. Se depois de alguns minutos o e-mail ainda não chegou, escreva informando o e-mail da sua conta.',
    ['VISITANTE'], // RF-04 / CA-13: com sessão, o link levaria à página inicial
    ['Esqueci minha senha', '/esqueci-minha-senha', IR_AO_TITULO],
  ],
];
const ABERTURA =
  'Se alguma das situações abaixo aconteceu com você, escreva para a equipe do Tsugira. Conte o que aconteceu e informe o e-mail da sua conta. Não envie senha nem foto de documento.';

// RS-27: só variável com o prefixo CONTATO_ chega ao navegador; o valor é fixado no build.
const CONTATO = import.meta.env.CONTATO_EMAIL;
// RF-32 / CA-4: o e-mail só quebra de linha depois de "@" ou de "."
const comQuebras = (email) => email.split(/(?<=[@.])/).flatMap((parte, i) => (i ? [<wbr key={i} />, parte] : [parte]));

function Casos({ casos, perfil }) {
  return (
    <dl className={styles.casos}>
      {casos
        .filter(([, , perfis]) => perfis.includes(perfil))
        .map(([titulo, texto, , link]) => (
          <div key={titulo} className={styles.caso}>
            <dt>{titulo}</dt>
            <dd>{texto}</dd>
            {link && (
              <dd className={styles.acao}>
                <Link to={link[1]} state={link[2]} className={styles.link}>
                  {link[0]}
                </Link>
              </dd>
            )}
          </div>
        ))}
    </dl>
  );
}

// UC-42: sem chamada à API; o perfil vem da sessão que o site já consulta ao abrir (RF-32 / CA-6).
export default function AjudaPage() {
  const { usuario, carregando } = useSessao();
  const perfil = usuario?.perfil ?? 'VISITANTE';
  const contato = CONTATO ? (
    <p className={styles.contato}>
      E-mail da equipe: <a href={`mailto:${CONTATO}`} className={styles.link}>{comQuebras(CONTATO)}</a>
    </p>
  ) : (
    <p className={styles.contato}>
      O e-mail da equipe ainda não está disponível. Enquanto isso, procure a organização ou o local onde você conheceu o Tsugira.
    </p>
  );

  return (
    <div className={layout.pagina}>
      <title>Ajuda · Tsugira</title>
      <h1>Ajuda</h1>
      {carregando ? (
        <>
          {contato}
          <p role="status">Carregando...</p>
        </>
      ) : (
        <>
          {perfil !== 'VISITANTE' && (
            <section className={styles.grupo}>
              <h2>Você resolve aqui</h2>
              <Casos casos={VOCE_RESOLVE} perfil={perfil} />
            </section>
          )}
          <section className={styles.grupo}>
            <h2>Escreva para a equipe</h2>
            {contato}
            {perfil !== 'ADMIN' && <p>{ABERTURA}</p>}
            <Casos casos={ESCREVA} perfil={perfil} />
          </section>
        </>
      )}
    </div>
  );
}
