import { Link, useNavigate } from 'react-router';
import { useSessao } from '../../SessaoProvider';
import Button from '../Button/Button';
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
        <Link to="/" className={styles.marca}>
          Tsugira
        </Link>
        <nav aria-label="Principal">
          <ul className={styles.lista}>
            {!carregando && !usuario && (
              <>
                <li>
                  <Link to="/entrar" className={styles.link}>
                    Entrar
                  </Link>
                </li>
                <li>
                  <Link to="/cadastro" className={styles.link}>
                    Criar conta
                  </Link>
                </li>
              </>
            )}
            {item && (
              <>
                <li>
                  <Link to={item.to} className={styles.link}>
                    {item.texto}
                  </Link>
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
