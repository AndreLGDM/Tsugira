import styles from './SobreONomePage.module.css';

// UC-35: página estática, sem chamada à API.
export default function SobreONomePage() {
  return (
    <div className={styles.pagina}>
      <h1>Sobre o nome</h1>
      <p className={styles.destaque}>Não podemos construir uma sociedade justa ignorando as rupturas que existem nela.</p>
      <h2>O que o nome quer dizer</h2>
      <p>
        <strong>Tsugi</strong> vem do Kintsugi, a arte japonesa de unir e reparar os fragmentos de uma peça quebrada.
      </p>
      <p>
        <strong>Ra</strong> vem de Libra, a balança, símbolo de equilíbrio e justiça. Aqui é só o símbolo da balança, sem astrologia.
      </p>
      <h2>As rupturas fazem parte da transformação</h2>
      <p>
        No Kintsugi, as marcas do conserto não são escondidas. No Tsugira, as rupturas da sociedade também são reconhecidas como parte da
        transformação. Por isso o nome conecta a ODS 5 (Igualdade de Gênero) e a ODS 10 (Redução das Desigualdades).
      </p>
    </div>
  );
}
