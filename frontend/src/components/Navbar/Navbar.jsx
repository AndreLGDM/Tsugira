import { useEffect, useId, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router';
import { useSessao } from '../../SessaoProvider';
import Alert from '../Alert/Alert';
import Button from '../Button/Button';
import Marca from '../Marca/Marca';
import styles from './Navbar.module.css';

let pedidos = 0;

// RF-04 / CA-1: o menu vem do perfil. É conforto: quem garante o acesso é a API (RS-10).
// RNF-10 / CA-1: "Administração" abre a primeira tela de administração e lista as demais (as outras fatias acrescentam itens em `filhos`).
const MENU = {
  CIDADAO: [{ to: '/minhas-inscricoes', texto: 'Minhas inscrições' }],
  ORGANIZACAO: [
    { to: '/minhas-oportunidades', texto: 'Minhas oportunidades' },
    { to: '/minha-organizacao', texto: 'Minha organização' },
  ],
  ADMIN: [{ to: '/admin/organizacoes', texto: 'Administração', filhos: [{ to: '/admin/organizacoes', texto: 'Organizações' }] }],
};

export default function Navbar() {
  const { usuario, carregando, sair } = useSessao();
  const navigate = useNavigate();
  const local = useLocation();
  const saindo = useRef(null); // marca da saída pendente (ou null)
  // RF-04 / CA-12: { local } da localização em que a saída falhou; o aviso só vale enquanto `local` for a localização atual
  const [falha, setFalha] = useState(null);
  const [tentando, setTentando] = useState(false);
  const aviso = useRef(null);
  const itens = usuario && MENU[usuario.perfil];
  const [aberto, setAberto] = useState(false);
  const botao = useRef(null);
  const menu = useRef(null);
  const idDaLista = useId();

  // RNF-10 / CA-1: abaixo de 768 px o menu fica recolhido atrás do botão "Menu"; Esc o fecha e devolve o foco ao botão.
  useEffect(() => {
    if (!aberto) return undefined;
    const aoTeclar = (evento) => {
      if (evento.key !== 'Escape') return;
      setAberto(false);
      botao.current?.focus();
    };
    // tocar ou clicar fora do menu (botão incluído: o botão alterna sozinho) o recolhe
    const aoTocar = (evento) => {
      if (!menu.current.contains(evento.target)) setAberto(false);
    };
    document.addEventListener('keydown', aoTeclar);
    document.addEventListener('pointerdown', aoTocar);
    return () => {
      document.removeEventListener('keydown', aoTeclar);
      document.removeEventListener('pointerdown', aoTocar);
    };
  }, [aberto]);

  // RF-04 / CA-5: o `navigate` não diz se o aviso de saída (useBlocker) o barrou, e "Sair sem salvar" chega depois dele;
  // por isso a sessão só termina quando chega a localização que leva a marca desta saída (`state.saida`), não qualquer uma com
  // `saida` (o histórico guarda as de saídas antigas). A marca vale para a próxima localização apenas: sair barrado e depois
  // navegar para outro lugar, ou voltar no histórico, a descarta.
  useEffect(() => {
    const marca = saindo.current;
    saindo.current = null;
    if (marca && local.state?.saida === marca) sair().catch(() => setFalha({ local }));
  }, [local, sair]);

  // RNF-10 / CA-4: a cada falha o foco vai ao aviso (o aviso não existe se a localização já mudou)
  useEffect(() => {
    if (falha) aviso.current?.focus();
  }, [falha]);

  // RF-04 / CA-12: chama sair() de novo, sem navegar antes; com sucesso o aviso sai com a nova localização
  async function tentarDeNovo() {
    setTentando(true);
    try {
      await sair();
      setFalha(null);
      navigate('/', { replace: true, state: { mensagem: 'Você saiu da sua conta.', focarTitulo: true } });
    } catch {
      setFalha({ local });
    } finally {
      setTentando(false);
    }
  }

  function aoSair() {
    // RNF-10 / CA-4 e CA-15: focarTitulo leva o foco ao h1 da página inicial; o Toast não leva o foco
    // RF-04 / CA-5: vai à página inicial antes de esquecer o usuário, para a rota protegida não mandar ao login
    // RNF-10 / CA-7: com o menu aberto do celular, o foco vai ao "Menu" antes da janela abrir; é a ele que a janela o devolve,
    // porque o "Sair" some quando o menu recolhe
    if (aberto) botao.current.focus();
    // marca única por pedido sem crypto.randomUUID, que só existe em contexto seguro (https ou localhost)
    saindo.current = `${Date.now()}-${++pedidos}`;
    navigate('/', { state: { mensagem: 'Você saiu da sua conta.', focarTitulo: true, saida: saindo.current } });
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
        <nav ref={menu} aria-label="Principal" className={styles.menu}>
          <button
            ref={botao}
            type="button"
            className={styles.botaoMenu}
            aria-expanded={aberto}
            aria-controls={idDaLista}
            onClick={() => setAberto(!aberto)}
          >
            Menu
          </button>
          {/* escolher um item fecha o menu */}
          <ul id={idDaLista} className={`${styles.lista} ${aberto ? styles.aberta : ''}`} onClick={() => setAberto(false)}>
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
            {itens && (
              <>
                {itens.map(({ to, texto, filhos }) => (
                  <li key={texto} className={filhos ? styles.grupo : undefined}>
                    <NavLink to={to} className={styles.link}>
                      {texto}
                    </NavLink>
                    {filhos && (
                      <ul className={styles.submenu}>
                        {filhos.map((filho) => (
                          <li key={filho.texto}>
                            <NavLink to={filho.to} className={styles.link}>
                              {filho.texto}
                            </NavLink>
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                ))}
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
      {falha?.local === local && (
        <div className={styles.aviso}>
          <Alert ref={aviso}>Não foi possível sair agora. Verifique sua conexão e tente de novo.</Alert>
          <Button variant="secondary" carregando={tentando} onClick={tentarDeNovo}>
            Tentar de novo
          </Button>
        </div>
      )}
    </header>
  );
}
