import { useEffect } from 'react';
import { Link, useLocation } from 'react-router';
import { IR_AO_TITULO } from '../../components/Navbar/Navbar';
import { useSessao } from '../../SessaoProvider';
import layout from '../../styles/pagina-formulario.module.css';
import styles from './AjudaPage.module.css';

// RF-32 / CA-4: casos na ordem da tabela do requisito, com os perfis que os veem.
// RS-10: escolher os casos pelo perfil é conforto; os links levam a telas que a API protege como sempre.
const LOGADOS = ['CIDADAO', 'ORGANIZACAO', 'ADMIN'];
const ID_EMAIL_OU_DATA = 'email-ou-data-errados'; // RF-05 / CA-12: o cadastro e o login levam a este caso pelo fragmento
const TITULO_EMAIL_OU_DATA = 'Cadastrei o e-mail ou a data de nascimento errados';
const NAO_TROCA = 'O e-mail e a data de nascimento não podem ser trocados depois do cadastro, nem pela equipe.';
const meusDados = (rotulo, ancora) => ({ rotulo, para: `/meus-dados#${ancora}` }); // sem state.focarTitulo: o foco vai ao título da seção
const irPara = (rotulo, para) => ({ rotulo, para, state: IR_AO_TITULO });
const VOCE_RESOLVE = [
  {
    titulo: 'Quero trocar minha senha',
    texto:
      'Em Meus dados, preencha "Trocar senha" com a senha atual e a nova. Se não lembra a senha atual, ou esta conta não é sua, saia e use "Esqueci minha senha" na tela de entrar.',
    perfis: LOGADOS,
    link: meusDados('Trocar senha', 'trocar-senha'),
  },
  {
    titulo: 'Quero cancelar uma inscrição',
    texto:
      'Em Minhas inscrições, escolha "Cancelar inscrição" e confirme. Se a inscrição já foi aceita, você perde a vaga. Enquanto as inscrições estiverem abertas, você pode se inscrever de novo.',
    perfis: ['CIDADAO'],
    link: irPara('Minhas inscrições', '/minhas-inscricoes'),
  },
  {
    titulo: 'Quero excluir minha conta',
    texto:
      'Em Meus dados, escolha "Excluir minha conta" e confirme com a sua senha. Seus dados e todas as suas inscrições são apagados, inclusive as já aceitas, e não dá para desfazer.',
    perfis: ['CIDADAO'],
    link: meusDados('Excluir conta', 'excluir-conta'),
  },
  {
    titulo: 'Não consigo mudar o local ou a data de uma oportunidade',
    texto:
      'Quando uma oportunidade já tem inscrições aceitas, local, cidade, UF, início e modalidade não podem mudar. Para mudar, remova a oportunidade em Minhas oportunidades e publique outra com os dados certos. Ao remover, quem já tem inscrição aceita perde a vaga.',
    perfis: ['ORGANIZACAO'],
    link: irPara('Minhas oportunidades', '/minhas-oportunidades'),
  },
  {
    titulo: 'Quero excluir a conta da organização',
    texto:
      'Em Meus dados, escolha "Excluir minha conta" e confirme com a sua senha. Seus dados, a organização e todas as oportunidades dela saem do Tsugira, e não dá para desfazer. Quem se inscreveu passa a ver a oportunidade como indisponível.',
    perfis: ['ORGANIZACAO'],
    link: meusDados('Excluir conta', 'excluir-conta'),
  },
  // RF-32 / CA-4, RS-32: o mesmo título nos três perfis, cada um com o seu texto e o seu link; a equipe não troca e-mail nem data
  {
    id: ID_EMAIL_OU_DATA,
    titulo: TITULO_EMAIL_OU_DATA,
    texto: `${NAO_TROCA} Entre na conta, exclua-a em Meus dados e cadastre-se de novo com os dados certos. Se não consegue entrar, crie outra conta com o e-mail certo. Se a conta é de uma organização, excluí-la tira do ar todas as oportunidades dela, e a nova conta passa por uma nova análise.`,
    perfis: ['VISITANTE'],
    link: [irPara('Entrar', '/entrar'), irPara('Criar conta', '/cadastro')], // o texto manda entrar na conta; sem ela, criar outra
  },
  {
    id: ID_EMAIL_OU_DATA,
    titulo: TITULO_EMAIL_OU_DATA,
    texto: `${NAO_TROCA} Exclua a conta em Meus dados e cadastre-se de novo com os dados certos. Ao excluir, suas inscrições também são apagadas.`,
    perfis: ['CIDADAO'],
    link: meusDados('Excluir conta', 'excluir-conta'),
  },
  {
    id: ID_EMAIL_OU_DATA,
    titulo: TITULO_EMAIL_OU_DATA,
    texto: `${NAO_TROCA} Exclua a conta em Meus dados e cadastre a organização de novo com os dados certos. Atenção: excluir a conta tira do ar todas as oportunidades da organização, e a nova conta passa por uma nova análise antes de publicar.`,
    perfis: ['ORGANIZACAO'],
    link: meusDados('Excluir conta', 'excluir-conta'),
  },
];
const ESCREVA = [
  {
    titulo: 'Minha conta foi desativada',
    texto: 'Se você não consegue entrar e acha que sua conta foi desativada, escreva contando o que aconteceu.',
    perfis: ['VISITANTE'],
  },
  {
    titulo: 'Minha organização foi rejeitada e eu discordo',
    texto:
      'Primeiro, veja o motivo em Minha organização: você pode corrigir os dados e salvar para pedir uma nova análise. Se ainda discordar, escreva explicando por quê.',
    perfis: ['VISITANTE', 'ORGANIZACAO'],
    link: irPara('Minha organização', '/minha-organizacao'),
  },
  {
    titulo: 'Não recebo o e-mail para criar uma nova senha',
    texto:
      'Confira se digitou o e-mail certo e olhe a caixa de spam. Se pediu mais de uma vez, use só o e-mail mais recente. Se depois de alguns minutos o e-mail ainda não chegou, escreva informando o e-mail da sua conta.',
    perfis: ['VISITANTE'], // RF-04 / CA-13: com sessão, o link levaria à página inicial
    link: irPara('Esqueci minha senha', '/esqueci-minha-senha'),
  },
];
const ABERTURA =
  'Se alguma das situações abaixo aconteceu com você, escreva para a equipe do Tsugira. Conte o que aconteceu e informe o e-mail da sua conta. Não envie senha nem foto de documento.';

// RS-27: só variável com o prefixo CONTATO_ chega ao navegador; o valor é fixado no build.
const CONTATO = import.meta.env.CONTATO_EMAIL;
// RF-32 / CA-4: o e-mail só quebra de linha depois de "@" ou de "."
const comQuebras = (email) => email.split(/(?<=[@.])/).flatMap((parte, i) => (i ? [<wbr key={i} />, parte] : [parte]));

function Casos({ casos }) {
  if (!casos.length) return null; // RF-32 / CA-4: nenhuma lista sem itens (o ADMIN e o CIDADAO não têm casos em "Escreva para a equipe")
  return (
    <dl className={styles.casos}>
      {casos.map(({ id, titulo, texto, link }) => (
        <div key={titulo} className={styles.caso}>
          <dt id={id} tabIndex={id ? -1 : undefined}>{titulo}</dt>
          <dd>{texto}</dd>
          {[link ?? []].flat().map(({ rotulo, para, state }) => (
            <dd key={para} className={styles.acao}>
              <Link to={para} state={state} className={styles.link}>
                {rotulo}
              </Link>
            </dd>
          ))}
        </div>
      ))}
    </dl>
  );
}

// UC-42: sem chamada à API; o perfil vem da sessão que o site já consulta ao abrir (RF-32 / CA-6).
export default function AjudaPage() {
  const { usuario, carregando } = useSessao();
  const perfil = usuario?.perfil ?? 'VISITANTE';
  const { hash } = useLocation();
  const casosDoPerfil = (casos) => casos.filter(({ perfis }) => perfis.includes(perfil));
  const resolve = casosDoPerfil(VOCE_RESOLVE);
  const escreva = casosDoPerfil(ESCREVA);

  // RF-05 / CA-12, RF-01 / CA-14: aberta pelo fragmento do caso, o foco vai ao título dele quando ele aparece (depois da sessão)
  useEffect(() => {
    if (hash === `#${ID_EMAIL_OU_DATA}`) document.getElementById(ID_EMAIL_OU_DATA)?.focus();
  }, [hash, carregando, perfil]);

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
      {!carregando && resolve.length > 0 && (
        <section className={styles.grupo}>
          <h2>Você resolve aqui</h2>
          <Casos casos={resolve} />
        </section>
      )}
      {/* RF-32 / CA-6: o contato fica no mesmo lugar da árvore com a sessão desconhecida e depois dela, para o link (e o foco nele) não ser recriado */}
      <section className={styles.grupo}>
        {!carregando && <h2>Escreva para a equipe</h2>}
        {contato}
        {carregando ? (
          <p role="status">Carregando...</p>
        ) : (
          <>
            {escreva.length > 0 && <p>{ABERTURA}</p>}
            <Casos casos={escreva} />
          </>
        )}
      </section>
    </div>
  );
}
