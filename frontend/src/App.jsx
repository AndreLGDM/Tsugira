import { useEffect, useRef, useState } from 'react';
import { Outlet, ScrollRestoration, createBrowserRouter, useLocation } from 'react-router';
// de react-router/dom: só ele liga o flushSync do react-dom, que o navigate da sessão vencida usa (SessaoProvider)
import { RouterProvider } from 'react-router/dom';
import SessaoProvider from './SessaoProvider';
import { semConfirmacao } from './mensagens';
import Footer from './components/Footer/Footer';
import { DemonstracaoContext } from './components/LinhaDeSiteDeTeste/LinhaDeSiteDeTeste';
import Navbar from './components/Navbar/Navbar';
import ProtectedRoute from './components/ProtectedRoute/ProtectedRoute';
import RotaDeVisitante from './components/RotaDeVisitante/RotaDeVisitante';
import { AvisosContext } from './components/Toast/Toast';
import indicadorService from './services/indicadorService';
import AjudaPage from './pages/AjudaPage/AjudaPage';
import AdminUsuariosPage from './pages/AdminUsuariosPage/AdminUsuariosPage';
import AdminCategoriasPage from './pages/AdminCategoriasPage/AdminCategoriasPage';
import BuscaPage from './pages/BuscaPage/BuscaPage';
import AdminOrganizacoesPage from './pages/AdminOrganizacoesPage/AdminOrganizacoesPage';
import ComoFuncionaPage from './pages/ComoFuncionaPage/ComoFuncionaPage';
import EsqueciSenhaPage from './pages/EsqueciSenhaPage/EsqueciSenhaPage';
import IndicadoresPage from './pages/IndicadoresPage/IndicadoresPage';
import MeusDadosPage from './pages/MeusDadosPage/MeusDadosPage';
import NovaSenhaPage from './pages/NovaSenhaPage/NovaSenhaPage';
import CadastroCidadaoPage from './pages/CadastroCidadaoPage/CadastroCidadaoPage';
import CadastroOrganizacaoPage from './pages/CadastroOrganizacaoPage/CadastroOrganizacaoPage';
import HistoricoOrganizacaoPage from './pages/HistoricoOrganizacaoPage/HistoricoOrganizacaoPage';
import HomePage from './pages/HomePage/HomePage';
import LoginPage from './pages/LoginPage/LoginPage';
import InscricoesOportunidadePage from './pages/InscricoesOportunidadePage/InscricoesOportunidadePage';
import MinhaOrganizacaoPage from './pages/MinhaOrganizacaoPage/MinhaOrganizacaoPage';
import NaoEncontradaPage from './pages/NaoEncontradaPage/NaoEncontradaPage';
import OportunidadeDetalhePage from './pages/OportunidadeDetalhePage/OportunidadeDetalhePage';
import OportunidadeFormPage from './pages/OportunidadeFormPage/OportunidadeFormPage';
import MinhasInscricoesPage from './pages/MinhasInscricoesPage/MinhasInscricoesPage';
import MinhasOportunidadesPage from './pages/MinhasOportunidadesPage/MinhasOportunidadesPage';
import SobreONomePage from './pages/SobreONomePage/SobreONomePage';
import layout from './styles/pagina-formulario.module.css';
import styles from './App.module.css';

// Marcador das telas de fatias futuras (docs/05-arquitetura.md, "Rotas do frontend"): só a proteção da rota existe agora.
const emBreve = (
  <div className={layout.pagina}>
    <title>Em breve · Tsugira</title>
    <p>Esta área será liberada em breve.</p>
  </div>
);

function protegida(perfil, tela = emBreve) {
  return <ProtectedRoute perfis={[perfil]}>{tela}</ProtectedRoute>;
}

// Elemento da rota raiz: o SessaoProvider fica dentro do roteador (navega ao login quando a sessão vence) e envolve cabeçalho, página e rodapé.
function Layout() {
  const principal = useRef(null);
  const [avisos, setAvisos] = useState(null); // elemento do contêiner de avisos, entregue aos Toasts pelo contexto
  const [demonstracao, setDemonstracao] = useState(false);
  const consulta = useRef('livre'); // livre | voando | respondeu
  const { key, pathname, state } = useLocation();

  // RNF-08 / CA-5: a linha de site de teste vem do campo `demonstracao` dos indicadores. A falha é silenciosa: a linha é só informação,
  // e a consulta se repete na próxima rota até a primeira resposta.
  useEffect(() => {
    if (consulta.current !== 'livre') return;
    consulta.current = 'voando';
    indicadorService
      .consultar()
      .then((indicadores) => {
        consulta.current = 'respondeu';
        setDemonstracao(indicadores.demonstracao === true);
      })
      .catch((erro) => {
        // só rede caída e 5xx (inclusive o do proxy) valem outra tentativa; um 4xx é resposta definitiva da API
        consulta.current = semConfirmacao(erro) ? 'livre' : 'respondeu';
      });
  }, [pathname]);

  // RNF-10 / CA-4: depois de entrar, o foco vai para o título (h1) da tela de destino; tela sem h1 não recebe foco.
  useEffect(() => {
    if (!state?.focarTitulo) return;
    const titulo = principal.current?.querySelector('h1');
    if (!titulo) return;
    titulo.setAttribute('tabindex', '-1');
    titulo.focus();
  }, [key, state]);

  return (
    <SessaoProvider>
      <div className={styles.aplicacao}>
        <Navbar />
        {/* regra 12 de interface: os Toasts aparecem aqui, logo abaixo do cabeçalho, e não dentro da página */}
        <div ref={setAvisos} className={styles.avisos} />
        <main ref={principal} className={styles.principal}>
          <AvisosContext value={avisos}>
            <DemonstracaoContext value={demonstracao}>
              <Outlet />
            </DemonstracaoContext>
          </AvisosContext>
        </main>
        {/* RNF-10 / CA-4: tela nova abre no topo; voltar devolve a posição de antes */}
        <ScrollRestoration />
        <Footer demonstracao={demonstracao} />
      </div>
    </SessaoProvider>
  );
}

const rotas = [
  {
    element: <Layout />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/cadastro', element: <RotaDeVisitante><CadastroCidadaoPage /></RotaDeVisitante> },
      { path: '/cadastro/organizacao', element: <RotaDeVisitante><CadastroOrganizacaoPage /></RotaDeVisitante> },
      { path: '/entrar', element: <RotaDeVisitante><LoginPage /></RotaDeVisitante> },
      { path: '/sobre-o-nome', element: <SobreONomePage /> },
      { path: '/ajuda', element: <AjudaPage /> },
      { path: '/como-funciona', element: <ComoFuncionaPage /> },
      { path: '/indicadores', element: <IndicadoresPage /> },
      { path: '/esqueci-minha-senha', element: <RotaDeVisitante><EsqueciSenhaPage /></RotaDeVisitante> },
      { path: '/nova-senha', element: <NovaSenhaPage /> },
      { path: '/meus-dados', element: <ProtectedRoute><MeusDadosPage /></ProtectedRoute> },
      { path: '/minhas-inscricoes', element: protegida('CIDADAO', <MinhasInscricoesPage />) },
      { path: '/oportunidades', element: <BuscaPage /> },
      { path: '/oportunidades/:id', element: <OportunidadeDetalhePage /> },
      { path: '/minhas-oportunidades', element: protegida('ORGANIZACAO', <MinhasOportunidadesPage />) },
      { path: '/minhas-oportunidades/nova', element: protegida('ORGANIZACAO', <OportunidadeFormPage />) },
      { path: '/minhas-oportunidades/:id/editar', element: protegida('ORGANIZACAO', <OportunidadeFormPage />) },
      { path: '/minhas-oportunidades/:id/inscricoes', element: protegida('ORGANIZACAO', <InscricoesOportunidadePage />) },
      { path: '/minha-organizacao', element: protegida('ORGANIZACAO', <MinhaOrganizacaoPage />) },
      { path: '/admin/categorias', element: protegida('ADMIN', <AdminCategoriasPage />) },
      { path: '/admin/usuarios', element: protegida('ADMIN', <AdminUsuariosPage />) },
      { path: '/admin/organizacoes', element: protegida('ADMIN', <AdminOrganizacoesPage />) },
      { path: '/admin/organizacoes/:id/historico', element: protegida('ADMIN', <HistoricoOrganizacaoPage />) },
      { path: '*', element: <NaoEncontradaPage /> },
    ],
  },
];

export default function App() {
  // useBlocker (AvisoDeSaida) exige roteador de dados; o roteador é criado uma vez por montagem do App
  const [roteador] = useState(() => createBrowserRouter(rotas));
  return <RouterProvider router={roteador} />;
}
