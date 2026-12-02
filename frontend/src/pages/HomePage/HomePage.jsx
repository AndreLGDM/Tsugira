import styles from './HomePage.module.css';

// Só a casca da fatia 1: a busca de oportunidades entra nas fatias seguintes.
export default function HomePage() {
  return (
    <div className={styles.pagina}>
      <h1>Oportunidades gratuitas para recomeçar</h1>
      <p className={styles.apoio}>
        Documentação, orientação jurídica, cursos, inclusão digital e renda em um só lugar, publicados por organizações verificadas.
      </p>
    </div>
  );
}
