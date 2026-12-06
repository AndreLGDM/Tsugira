import { useEffect, useId, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router';
import { useSessao } from '../../SessaoProvider';
import Alert from '../Alert/Alert';
import { JanelaSairSemSalvar } from '../AvisoDeSaida/AvisoDeSaida';
import Button from '../Button/Button';
import Marca from '../Marca/Marca';
import styles from './Navbar.module.css';

const MSG_FALHA_AO_SAIR =
  'Sua conta continua aberta neste computador. Tente de novo ou peça ajuda a quem cuida do espaço. A sessão se encerra sozinha em até 30 minutos.';

// RF-04 / CA-1: o menu vem do perfil. É conforto: quem garante o acesso é a API (RS-10).
// RNF-10 / CA-1: os itens do perfil ficam no menu suspenso "Minha conta"; o ADMIN tem também "Administração".
const MEUS_DADOS = { to: '/meus-dados', texto: 'Meus dados' }; // RF-05: os três perfis
const CONTA = {
  CIDADAO: [{ to: '/minhas-inscricoes', texto: 'Minhas inscrições' }, MEUS_DADOS],
  ORGANIZACAO: [
    { to: '/minha-organizacao', texto: 'Minha organização' },
    { to: '/minhas-oportunidades', texto: 'Minhas oportunidades' },
    MEUS_DADOS,
  ],
  ADMIN: [MEUS_DADOS],
};
const ADMINISTRACAO = [
  { to: '/admin/organizacoes', texto: 'Organizações' },
  { to: '/admin/categorias', texto: 'Categorias' },
  { to: '/admin/usuarios', texto: 'Usuários' },
];
// RNF-10 / CA-17: o cabeçalho não oferece a busca na página inicial, na própria busca (caminho exato: o detalhe tem o link) nem nas telas de acesso (decisão de 2026-12-05)
const SEM_BUSCA = ['/', '/oportunidades', '/entrar', '/cadastro', '/cadastro/organizacao', '/esqueci-minha-senha', '/nova-senha'];
// RNF-10 / CA-4: escolher um item leva o foco ao título da tela nova (o Layout trata o state)
export const IR_AO_TITULO = { focarTitulo: true };

// Ícones decorativos em SVG inline (sem dependência): o nome acessível continua só o texto do link ou do botão.
const Icone = ({ children }) => (
  <svg className={styles.icone} viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
    {children}
  </svg>
);
const Lupa = () => (
  <Icone>
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </Icone>
);
const PortaComSeta = () => (
  <Icone>
    <path d="M10 4H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h5" />
    <path d="M16 8l4 4-4 4M20 12H9" />
  </Icone>
);

// Menu suspenso no padrão disclosure (RNF-10 / CA-17): abaixo de 768 px o CSS mostra o rótulo e o painel já aberto dentro do "Menu".
function Grupo({ nome, aberto, aoAlternar, aoFocar, children }) {
  const id = useId();
  return (
    <li className={styles.grupo}>
      <span id={`${id}-rotulo`} className={styles.rotulo}>
        {nome}
      </span>
      {/* o foco que chega ao botão de outro grupo fecha o que estava aberto, sem abrir este */}
      <button
        type="button"
        className={styles.botaoGrupo}
        aria-expanded={aberto}
        aria-controls={id}
        onClick={aoAlternar}
        onFocus={() => !aberto && aoFocar()}
      >
        {nome} <span aria-hidden="true">▾</span>
      </button>
      <ul id={id} aria-labelledby={`${id}-rotulo`} className={`${styles.painel} ${aberto ? styles.painelAberto : ''}`}>
        {children}
      </ul>
    </li>
  );
}

export default function Navbar() {
  const { usuario, carregando, formularioAlterado, sair } = useSessao();
  const [saindo, setSaindo] = useState(false); // pedido de saída pendente: "Sair" mostra "Saindo..." e "Tentar de novo" fica em carregando
  const [perguntando, setPerguntando] = useState(false); // janela "Sair sem salvar?", antes do pedido
  // RF-04 / CA-12: quantas saídas falharam; um número (e não um booleano) para o foco voltar ao aviso a cada nova falha
  const [falhas, setFalhas] = useState(0);
  const aviso = useRef(null);
  const { pathname, key } = useLocation();
  const itens = usuario && CONTA[usuario.perfil];
  // RNF-10 / CA-1: um estado só diz o que está aberto (null, 'menu' do celular, 'administracao' ou 'conta'); abrir um fecha o outro
  const [aberto, setAberto] = useState(null);
  const menu = useRef(null);
  const idDaLista = useId();
  const fechar = () => setAberto(null);
  const alternar = (qual) => setAberto(aberto === qual ? null : qual);
  // a janela "Sair sem salvar?" fica fora do nav, mas o menu aberto espera por ela: o foco e o clique nela não o fecham
  const foraDoMenu = (alvo) => !menu.current.contains(alvo) && !alvo.closest('[role="dialog"]');
  const botaoAberto = () => menu.current.querySelector('[aria-expanded="true"]');

  // RNF-10 / CA-17: o menu fecha quando a navegação acontece; a barrada por "Sair sem salvar?" não muda a localização e o painel fica aberto.
  // O pathname vem junto da chave porque o "Voltar" de uma entrada sem chave de histórico repete a chave "default".
  // Fecha durante a renderização (e não num efeito) para a tela nova nunca aparecer com o menu ainda aberto.
  const aqui = `${key} ${pathname}`;
  const [visto, setVisto] = useState(aqui);
  if (visto !== aqui) {
    setVisto(aqui);
    setAberto(null);
  }

  // RNF-10 / CA-1: Esc fecha o que está aberto e devolve o foco ao botão dele; tocar ou clicar fora do nav também fecha
  useEffect(() => {
    if (!aberto) return undefined;
    const aoTeclar = (evento) => {
      if (evento.key !== 'Escape') return;
      botaoAberto().focus();
      setAberto(null);
    };
    const aoTocar = (evento) => {
      if (foraDoMenu(evento.target)) setAberto(null);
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
      setAberto(null); // o menu ficou aberto para mostrar "Saindo..."; com a resposta, o aviso de falha precisa aparecer
    }
  }

  function aoSair() {
    // RNF-10 / CA-7: o foco vai ao botão do menu aberto antes da janela abrir; é a ele que a janela o devolve,
    // porque o "Sair" some quando o menu recolhe
    if (formularioAlterado) {
      if (aberto) botaoAberto().focus();
      setAberto(null);
      setPerguntando(true);
      return;
    }
    sairDeVez(); // sem a pergunta, o menu continua aberto: é nele que "Saindo..." aparece (RNF-10 / CA-16)
  }

  const itemDoMenu = ({ to, texto }) => (
    <li key={to}>
      <NavLink to={to} state={IR_AO_TITULO} className={styles.link}>
        {texto}
      </NavLink>
    </li>
  );
  // "Buscar oportunidades" é ação, não grupo: lupa antes do texto e fundo claro e translúcido, com cara de botão
  const buscar = (
    <li key="buscar">
      {/* RF-16 / CA-16: só no detalhe (/oportunidades/:id) o link tem aria-current, "true" no lugar de "page", que diria à pessoa que ela está na página da busca;
          na própria busca (/oportunidades/ inclusive) não tem nenhum, por isso é Link e não NavLink (que poria "page") */}
      <Link to="/oportunidades" state={IR_AO_TITULO} aria-current={/^\/oportunidades\/[^/]/.test(pathname) ? 'true' : undefined} className={`${styles.link} ${styles.buscar}`}>
        <Lupa />
        Buscar oportunidades
      </Link>
    </li>
  );

  return (
    <header className={styles.cabecalho}>
      <div className={styles.conteudo}>
        <div className={styles.identidade}>
          <Link to="/" state={IR_AO_TITULO} className={styles.marca}>
            <Marca />
          </Link>
          <p className={styles.slogan}>A reconstrução de uma sociedade mais justa.</p>
        </div>
        {/* o foco que sai do nav com destino fora dele fecha o menu, sem mover o foco; destino nulo (clique em área sem foco) não fecha */}
        <nav
          ref={menu}
          aria-label="Principal"
          className={styles.menu}
          onBlur={(evento) => evento.relatedTarget && foraDoMenu(evento.relatedTarget) && setAberto(null)}
        >
          <button
            type="button"
            className={styles.botaoMenu}
            aria-expanded={aberto === 'menu'}
            aria-controls={idDaLista}
            onClick={() => alternar('menu')}
          >
            <span aria-hidden="true">☰</span> Menu
          </button>
          <ul id={idDaLista} className={`${styles.lista} ${aberto === 'menu' ? styles.aberta : ''}`}>
            {/* RNF-10 / CA-17: a página inicial, a busca e as telas de acesso não têm o item; nas demais, ele é só do visitante e do CIDADAO (decisão de 2026-12-05),
                primeiro da lista; espera a sessão, para o ADMIN e a ORGANIZACAO não o verem piscar */}
            {!SEM_BUSCA.includes(pathname) && !carregando && (!usuario || usuario.perfil === 'CIDADAO') && buscar}
            {!carregando && !usuario && (
              <>
                {itemDoMenu({ to: '/entrar', texto: 'Entrar' })}
                <li>
                  <NavLink to="/cadastro" state={IR_AO_TITULO} className={styles.cta}>
                    Criar conta
                  </NavLink>
                </li>
              </>
            )}
            {itens && (
              <>
                {usuario.perfil === 'ADMIN' && (
                  <Grupo nome="Administração" aberto={aberto === 'administracao'} aoAlternar={() => alternar('administracao')} aoFocar={fechar}>
                    {ADMINISTRACAO.map(itemDoMenu)}
                  </Grupo>
                )}
                <Grupo nome="Minha conta" aberto={aberto === 'conta'} aoAlternar={() => alternar('conta')} aoFocar={fechar}>
                  {itens.map(itemDoMenu)}
                  <li className={styles.sair}>
                    {/* mesmo comportamento do Button (RNF-09 / CA-2: desabilitado e aria-busy no envio), com o visual dos links do painel */}
                    <button
                      type="button"
                      className={`${styles.link} ${styles.itemSair}`}
                      disabled={saindo}
                      aria-busy={saindo ? 'true' : undefined}
                      onClick={aoSair}
                    >
                      <PortaComSeta />
                      {saindo ? 'Saindo...' : 'Sair'}
                    </button>
                  </li>
                </Grupo>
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
