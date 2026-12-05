import { NavLink, useLocation } from 'react-router';
import styles from './TipoDeConta.module.css';

// Ícones decorativos em SVG inline: o nome acessível continua sendo o texto do link.
const Icone = ({ children }) => (
  <svg className={styles.icone} viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
    {children}
  </svg>
);
const Pessoa = () => (
  <Icone>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21a8 8 0 0 1 16 0" />
  </Icone>
);
const Predio = () => (
  <Icone>
    <path d="M4 21V4a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v17M14 10h5a1 1 0 0 1 1 1v10M2 21h20M8 7h2M8 11h2M8 15h2" />
  </Icone>
);

const ABAS = [
  { to: '/cadastro', titulo: 'Para mim', frase: 'Para buscar e se inscrever em oportunidades.', icone: <Pessoa /> },
  { to: '/cadastro/organizacao', titulo: 'Para uma organização', frase: 'Para publicar oportunidades gratuitas.', icone: <Predio /> },
];

// RNF-10 / CA-18: navegação (não abas ARIA) entre os dois cadastros, no topo do cartão. O NavLink põe aria-current="page" na atual
// (`end`: /cadastro não é "atual" em /cadastro/organizacao). A troca com dados digitados passa pelo AvisoDeSaida da página.
export default function TipoDeConta() {
  // RS-43: o destino do login (vindo do "Inscrever-se") sobrevive à troca de aba, só no estado da navegação
  const destino = useLocation().state?.destino;
  return (
    <nav aria-label="Tipo de conta" className={styles.abas}>
      {ABAS.map(({ to, titulo, frase, icone }) => (
        <NavLink key={to} to={to} end state={{ focarTitulo: true, ...(destino && { destino }) }} className={styles.aba}>
          {icone}
          <span className={styles.texto}>
            <span className={styles.titulo}>{titulo}</span> <span className={styles.frase}>{frase}</span>
          </span>
        </NavLink>
      ))}
    </nav>
  );
}
