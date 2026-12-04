import { nomeDoServidor } from '../../link';
import styles from './LinkExterno.module.css';

// RS-21, RF-08 / CA-22, RF-16 / CA-7: só https vira link. Quem lê vê antes de clicar o nome do servidor em ASCII (domínio de outro
// alfabeto não passa por igual) e o aviso de que o link sai do Tsugira; o resto aparece como texto.
export default function LinkExterno({ link }) {
  if (!link?.startsWith('https://')) return link ? <p className={styles.link}>{link}</p> : null;
  const servidor = nomeDoServidor(link);
  return (
    <div className={styles.link}>
      {servidor && <strong className={styles.servidor}>{servidor}</strong>}
      <a href={link} target="_blank" rel="noopener noreferrer">
        {link}
        <span className={styles.oculto}> (abre em outra aba)</span>
      </a>
      <small className={styles.saida}>Este link sai do Tsugira. O Tsugira nunca pede sua senha em outro site.</small>
    </div>
  );
}
