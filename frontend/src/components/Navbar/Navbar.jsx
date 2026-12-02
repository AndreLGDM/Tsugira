import { Link, NavLink, useNavigate } from 'react-router';
import { useSessao } from '../../SessaoProvider';
import Button from '../Button/Button';
import Marca from '../Marca/Marca';
import styles from './Navbar.module.css';

// RF-04 / CA-1: o menu vem do perfil. É conforto: quem garante o acesso é a API (RS-10).
const MENU = {
  CIDADAO: { to: '/minhas-inscricoes', texto: 'Minhas inscrições' },
  ORGANIZACAO: { to: '/minhas-oportunidades', texto: 'Minhas oportunidades' },
  ADMIN: { to: '/admin/organizacoes', texto: 'Administração' },
};

export default function Navbar() {
  const { usuario, carregando, sair } = useSessao();
  const navigate = useNavigate();
  const item = usuario && MENU[usuario.perfil];

  async function aoSair() {
    navigate('/'); // antes de esquecer o usuário, para a rota protegida não mandar ao login
    await sair();
  }

  return (
    <header className={styles.cabecalho}>
      <div className={styles.conteudo}>
        <div className={styles.identidade}>
          <Link to="/" className={styles.marca}>
            <Marca />
          </Link>
          <p className={styles.slogan}>A reconstrução de uma sociedade mais justa.</p>
        </div>
        <nav aria-label="Principal">
          <ul className={styles.lista}>
            <li>
              <NavLink to="/sobre-o-nome" className={styles.link}>
                Sobre o nome
              </NavLink>
            </li>
            {!carregando && !usuario && (
              <>
                <li>
                  <NavLink to="/entrar" className={styles.link}>
                    Entrar
                  </NavLink>
                </li>
                <li>
                  <NavLink to="/cadastro" className={styles.cta}>
                    Criar conta
                  </NavLink>
                </li>
              </>
            )}
            {item && (
              <>
                <li>
                  <NavLink to={item.to} className={styles.link}>
                    {item.texto}
                  </NavLink>
                </li>
                <li>
                  <Button variant="secondary" onClick={aoSair}>
                    Sair
                  </Button>
                </li>
              </>
            )}
          </ul>
        </nav>
      </div>
    </header>
  );
}
