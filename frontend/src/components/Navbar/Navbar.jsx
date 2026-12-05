import { useEffect, useId, useRef, useState } from 'react';
import { Link, NavLink } from 'react-router';
import { useSessao } from '../../SessaoProvider';
import Alert from '../Alert/Alert';
import { JanelaSairSemSalvar } from '../AvisoDeSaida/AvisoDeSaida';
import Button from '../Button/Button';
import Marca from '../Marca/Marca';
import styles from './Navbar.module.css';

const MSG_FALHA_AO_SAIR =
  'Sua conta continua aberta neste computador. Tente de novo ou peça ajuda a quem cuida do espaço. A sessão se encerra sozinha em até 30 minutos.';

// RF-04 / CA-1: o menu vem do perfil. É conforto: quem garante o acesso é a API (RS-10).
// RNF-10 / CA-1: "Administração" abre a primeira tela de administração e lista as demais (as outras fatias acrescentam itens em `filhos`).
const MEUS_DADOS = { to: '/meus-dados', texto: 'Meus dados' }; // RF-05: os três perfis
const MENU = {
  CIDADAO: [{ to: '/minhas-inscricoes', texto: 'Minhas inscrições' }, MEUS_DADOS],
  ORGANIZACAO: [
    { to: '/minha-organizacao', texto: 'Minha organização' },
    { to: '/minhas-oportunidades', texto: 'Minhas oportunidades' },
    MEUS_DADOS,
  ],
  ADMIN: [
    {
      to: '/admin/organizacoes',
      texto: 'Administração',
      filhos: [
        { to: '/admin/organizacoes', texto: 'Organizações' },
        { to: '/admin/categorias', texto: 'Categorias' },
        { to: '/admin/usuarios', texto: 'Usuários' },
      ],
    },
    MEUS_DADOS,
  ],
};

export default function Navbar() {
  const { usuario, carregando, formularioAlterado, sair } = useSessao();
  const [saindo, setSaindo] = useState(false); // pedido de saída pendente: "Sair" mostra "Saindo..." e "Tentar de novo" fica em carregando
  const [perguntando, setPerguntando] = useState(false); // janela "Sair sem salvar?", antes do pedido
  // RF-04 / CA-12: quantas saídas falharam; um número (e não um booleano) para o foco voltar ao aviso a cada nova falha
  const [falhas, setFalhas] = useState(0);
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

  // RF-04 / CA-12: o aviso acompanha a pessoa entre as telas e só sai quando não há mais usuário (a saída deu certo ou a sessão venceu)
  useEffect(() => {
    if (!usuario) setFalhas(0);
  }, [usuario]);

  // RNF-10 / CA-4: a cada falha o foco vai ao aviso
  useEffect(() => {
    if (falhas) aviso.current?.focus();
  }, [falhas]);

  // RF-04 / CA-5: primeiro o pedido; a navegação para a página inicial é do sair() do SessaoProvider, depois do 204
  async function sairDeVez() {
    setPerguntando(false);
    setSaindo(true);
    try {
      await sair();
    } catch {
      setFalhas((n) => n + 1);
    } finally {
      setSaindo(false);
      setAberto(false); // no celular o menu ficou aberto para mostrar "Saindo..."; com a resposta, o aviso de falha precisa aparecer
    }
  }

  function aoSair(evento) {
    // RNF-10 / CA-7: com o menu aberto do celular, o foco vai ao "Menu" antes da janela abrir; é a ele que a janela o devolve,
    // porque o "Sair" some quando o menu recolhe
    if (aberto) botao.current.focus();
    if (formularioAlterado) {
      setPerguntando(true);
      return;
    }
    evento.stopPropagation(); // sem a pergunta, o menu não fecha ao escolher "Sair": é nele que "Saindo..." aparece (RNF-10 / CA-16)
    sairDeVez();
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
            {/* RNF-10 / CA-1: a busca é pública, então o item é de todos, primeiro da lista */}
            <li>
              <NavLink to="/oportunidades" className={styles.link}>
                Buscar oportunidades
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
                  <Button variant="secondary" carregando={saindo} onClick={aoSair}>
                    {saindo ? 'Saindo...' : 'Sair'}
                  </Button>
                </li>
              </>
            )}
          </ul>
        </nav>
      </div>
      {falhas > 0 && usuario && (
        <div className={styles.aviso}>
          <Alert ref={aviso}>{MSG_FALHA_AO_SAIR}</Alert>
          <Button variant="secondary" carregando={saindo} onClick={aoSair}>
            Tentar de novo
          </Button>
        </div>
      )}
      {perguntando && <JanelaSairSemSalvar aoSair={sairDeVez} aoContinuar={() => setPerguntando(false)} />}
    </header>
  );
}
