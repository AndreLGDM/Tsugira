import { BrowserRouter, Route, Routes } from 'react-router';
import SessaoProvider from './SessaoProvider';
import Footer from './components/Footer/Footer';
import Navbar from './components/Navbar/Navbar';
import ProtectedRoute from './components/ProtectedRoute/ProtectedRoute';
import CadastroCidadaoPage from './pages/CadastroCidadaoPage/CadastroCidadaoPage';
import HomePage from './pages/HomePage/HomePage';
import LoginPage from './pages/LoginPage/LoginPage';
import styles from './App.module.css';

// Marcador das telas de fatias futuras (docs/05-arquitetura.md, "Rotas do frontend"): só a proteção da rota existe agora.
const emBreve = <p>Esta área será liberada em breve.</p>;

function protegida(perfil) {
  return <ProtectedRoute perfis={[perfil]}>{emBreve}</ProtectedRoute>;
}

export default function App() {
  return (
    <BrowserRouter>
      <SessaoProvider>
        <div className={styles.aplicacao}>
          <Navbar />
          <main className={styles.principal}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/cadastro" element={<CadastroCidadaoPage />} />
              <Route path="/entrar" element={<LoginPage />} />
              <Route path="/minhas-inscricoes" element={protegida('CIDADAO')} />
              <Route path="/minhas-oportunidades" element={protegida('ORGANIZACAO')} />
              <Route path="/admin/organizacoes" element={protegida('ADMIN')} />
            </Routes>
          </main>
          <Footer />
        </div>
      </SessaoProvider>
    </BrowserRouter>
  );
}
