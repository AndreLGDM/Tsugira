import { Link } from 'react-router';
import { useSessao } from '../../SessaoProvider';
import layout from '../../styles/pagina-formulario.module.css';
import styles from './ComoFuncionaPage.module.css';

// RF-30 / CA-1, CA-5: textos exatos do requisito; um só link por seção, para o próximo passo. UC-38: página estática, sem chamada à API.
export default function ComoFuncionaPage() {
  const { usuario, carregando } = useSessao(); // RF-30 / CA-6: o cadastro de organização é só do visitante; com a sessão desconhecida, nenhum dos dois
  return (
    <div className={layout.pagina}>
      <title>Como funciona · Tsugira</title>
      <h1>Como funciona</h1>
      <section className={styles.secao}>
        <h2>Para quem procura uma oportunidade</h2>
        <ol>
          <li>Busque por cidade, categoria e público.</li>
          <li>Crie sua conta, com 18 anos ou mais.</li>
          <li>Inscreva-se e acompanhe a resposta em &quot;Minha conta&quot;, &quot;Minhas inscrições&quot;.</li>
        </ol>
        <Link to="/oportunidades" className={styles.link}>
          Buscar oportunidades
        </Link>
      </section>
      <section className={styles.secao}>
        <h2>Para organizações</h2>
        <ol>
          <li>Cadastre a organização.</li>
          <li>Aguarde a análise da equipe.</li>
          <li>Publique oportunidades gratuitas e responda às inscrições.</li>
        </ol>
        {usuario ? (
          <p>Para cadastrar uma organização, saia da sua conta e crie outra com outro e-mail.</p>
        ) : (
          !carregando && (
            <Link to="/cadastro/organizacao" className={styles.link}>
              Cadastrar uma organização
            </Link>
          )
        )}
      </section>
      <section className={styles.secao}>
        <h2>Cuidados</h2>
        <ul>
          <li>Tudo no Tsugira é gratuito: ninguém pode cobrar para você participar.</li>
          <li>Se alguém pedir pagamento, não pague.</li>
          <li>O Tsugira só envia e-mail quando você pede um link de nova senha e nunca pede senha, pagamento ou foto de documento.</li>
          <li>
            A análise da equipe não garante a oportunidade; avise a equipe pela página{' '}
            <Link to="/ajuda" className={styles.linkNoTexto}>
              Ajuda
            </Link>
            .
          </li>
        </ul>
      </section>
    </div>
  );
}
