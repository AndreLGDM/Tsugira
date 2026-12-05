import { Link } from 'react-router';
import layout from '../../styles/pagina-formulario.module.css';
import styles from './AjudaPage.module.css';

// RF-32 / CA-1: casos com os textos exatos do requisito. O quarto caso (e-mail de nova senha) veio com o RF-29.
const CASOS = [
  ['Minha conta foi desativada', 'Se você não consegue entrar e acha que sua conta foi desativada, escreva contando o que aconteceu.'],
  ['Cadastrei o e-mail errado', 'O e-mail não pode ser trocado depois do cadastro. Escreva contando qual e-mail foi cadastrado e qual é o certo.'],
  [
    'Minha organização foi rejeitada e eu discordo',
    'Primeiro, veja o motivo em Minha organização: você pode corrigir os dados e salvar para pedir uma nova análise. Se ainda discordar, escreva explicando por quê.',
  ],
  [
    'Não recebo o e-mail para criar uma nova senha',
    'Confira se digitou o e-mail certo e olhe a caixa de spam. Se pediu mais de uma vez, use só o e-mail mais recente. Se depois de alguns minutos o e-mail ainda não chegou, escreva informando o e-mail da sua conta.',
    '/esqueci-minha-senha', // RF-29 / CA-1: o caso leva à tela que pede o link, sem login
  ],
];

// RS-27: só variável com o prefixo CONTATO_ chega ao navegador; o valor é fixado no build.
const CONTATO = import.meta.env.CONTATO_EMAIL;

// UC-42: página estática, sem login e sem chamada à API.
export default function AjudaPage() {
  return (
    <div className={layout.pagina}>
      <title>Ajuda · Tsugira</title>
      <h1>Ajuda</h1>
      <p>
        Se alguma das situações abaixo aconteceu com você, escreva para a equipe do Tsugira. Conte o que aconteceu e informe o e-mail da sua
        conta. Não envie senha nem foto de documento.
      </p>
      {CONTATO ? (
        <p className={styles.contato}>
          E-mail da equipe: <a href={`mailto:${CONTATO}`} className={styles.link}>{CONTATO}</a>
        </p>
      ) : (
        <p className={styles.contato}>
          O e-mail da equipe ainda não está disponível. Enquanto isso, procure a organização ou o local onde você conheceu o Tsugira.
        </p>
      )}
      <dl className={styles.casos}>
        {CASOS.map(([caso, texto, pedirLink]) => (
          <div key={caso} className={styles.caso}>
            <dt>{caso}</dt>
            <dd>{texto}</dd>
            {pedirLink && (
              <dd className={styles.acao}>
                <Link to={pedirLink} className={styles.link}>
                  Esqueci minha senha
                </Link>
              </dd>
            )}
          </div>
        ))}
      </dl>
    </div>
  );
}
