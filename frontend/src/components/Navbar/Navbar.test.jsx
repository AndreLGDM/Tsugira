import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router';

const usuarioService = vi.hoisted(() => ({ buscarEu: vi.fn(), cadastrarCidadao: vi.fn() }));
const authService = vi.hoisted(() => ({ entrar: vi.fn(), sair: vi.fn() }));
vi.mock('../../services/usuarioService', () => ({ default: usuarioService, ...usuarioService }));
vi.mock('../../services/authService', () => ({ default: authService, ...authService }));

import SessaoProvider from '../../SessaoProvider';
import Navbar from './Navbar';

const erroApi = (status, mensagem) => Object.assign(new Error(mensagem), { status, mensagem });
const usuario = (perfil) => ({ id: 1, nome: 'Maria Souza', email: 'maria@exemplo.com', dataNascimento: '1990-05-10', perfil });

// a página inicial mostra a mensagem que chega no estado da navegação (UC-04, PR 4)
function PaginaInicial() {
  const { state } = useLocation();
  return <p>Página inicial{state?.mensagem ? `: ${state.mensagem}` : ''}</p>;
}

function renderizar(caminho = '/') {
  return render(
    <MemoryRouter initialEntries={[caminho]}>
      <SessaoProvider>
        <Navbar />
        <Routes>
          <Route path="/" element={<PaginaInicial />} />
          <Route path="*" element={<p>Outra página</p>} />
        </Routes>
      </SessaoProvider>
    </MemoryRouter>,
  );
}

const nomesNoMenu = () =>
  within(screen.getByRole('navigation', { name: 'Principal' }))
    .queryAllByRole('link')
    .map((link) => link.textContent.trim());

beforeEach(() => {
  vi.resetAllMocks();
  usuarioService.buscarEu.mockRejectedValue(erroApi(401, 'Sessão inválida.'));
  authService.sair.mockResolvedValue(undefined);
});

describe('Navbar', () => {
  it('RF-04 / CA-1: CIDADAO vê "Minhas inscrições"', async () => {
    usuarioService.buscarEu.mockResolvedValue(usuario('CIDADAO'));
    renderizar();

    expect(await screen.findByRole('link', { name: 'Minhas inscrições' })).toHaveAttribute('href', '/minhas-inscricoes');
  });

  it('RF-04 / CA-1: ORGANIZACAO vê "Minhas oportunidades"', async () => {
    usuarioService.buscarEu.mockResolvedValue(usuario('ORGANIZACAO'));
    renderizar();

    expect(await screen.findByRole('link', { name: 'Minhas oportunidades' })).toHaveAttribute('href', '/minhas-oportunidades');
    expect(screen.queryByRole('link', { name: 'Minhas inscrições' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Administração' })).not.toBeInTheDocument();
  });

  it('RF-04 / CA-1: ADMIN vê "Administração"', async () => {
    usuarioService.buscarEu.mockResolvedValue({ ...usuario('ADMIN'), dataNascimento: null });
    renderizar();

    expect(await screen.findByRole('link', { name: 'Administração' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Minhas inscrições' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Minhas oportunidades' })).not.toBeInTheDocument();
  });

  it('RF-06 / CA-6: CIDADAO não vê "Minhas oportunidades" nem "Administração"', async () => {
    usuarioService.buscarEu.mockResolvedValue(usuario('CIDADAO'));
    renderizar();

    await screen.findByRole('link', { name: 'Minhas inscrições' });
    expect(screen.queryByRole('link', { name: 'Minhas oportunidades' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Administração' })).not.toBeInTheDocument();
  });

  it('RF-04 / CA-5: visitante não vê o menu do perfil nem "Sair"', async () => {
    renderizar();

    await waitFor(() => expect(usuarioService.buscarEu).toHaveBeenCalled());
    expect(screen.getByRole('navigation')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Sair' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Minhas inscrições' })).not.toBeInTheDocument();
  });

  it('RF-04 / CA-5: escolher "Sair" leva à página inicial sem o menu do perfil', async () => {
    usuarioService.buscarEu.mockResolvedValue(usuario('CIDADAO'));
    renderizar('/minhas-inscricoes');

    await userEvent.click(await screen.findByRole('button', { name: 'Sair' }));

    expect(authService.sair).toHaveBeenCalledOnce();
    expect(await screen.findByText(/^Página inicial/)).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Minhas inscrições' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Sair' })).not.toBeInTheDocument();
  });

  it('RF-28 / CA-1: visitante vê a marca "TSUGIRA", dentro do link para a página inicial, e o slogan no cabeçalho', async () => {
    renderizar();

    const cabecalho = screen.getByRole('banner');
    const link = within(cabecalho).getByRole('link', { name: 'Tsugira' });
    expect(link).toHaveAttribute('href', '/');
    expect(within(link).getByRole('img', { name: 'Tsugira' })).toHaveTextContent(/^TSUGIRA$/);
    expect(within(cabecalho).getByText('A reconstrução de uma sociedade mais justa.')).toBeInTheDocument();
    await waitFor(() => expect(usuarioService.buscarEu).toHaveBeenCalled());
  });

  it('RNF-10 / CA-1: "Sobre o nome" sai do cabeçalho e fica só no rodapé', async () => {
    renderizar();

    await within(screen.getByRole('banner')).findByRole('link', { name: 'Entrar' });
    expect(within(screen.getByRole('banner')).queryByRole('link', { name: 'Sobre o nome' })).not.toBeInTheDocument();
  });

  it.each(['CIDADAO', 'ORGANIZACAO', 'ADMIN'])('RF-28 / CA-4, RNF-10 / CA-1: %s vê o slogan no cabeçalho, sem o link "Sobre o nome"', async (perfil) => {
    usuarioService.buscarEu.mockResolvedValue(usuario(perfil));
    renderizar('/sobre-o-nome');

    await screen.findByRole('button', { name: 'Sair' });
    const cabecalho = screen.getByRole('banner');
    expect(within(cabecalho).getByText('A reconstrução de uma sociedade mais justa.')).toBeInTheDocument();
    expect(within(cabecalho).queryByRole('link', { name: 'Sobre o nome' })).not.toBeInTheDocument();
  });

  it('RNF-10 / CA-1: o menu do visitante tem exatamente "Entrar" e "Criar conta" (os itens do PR 4)', async () => {
    renderizar();

    await within(screen.getByRole('banner')).findByRole('link', { name: 'Entrar' });
    expect(nomesNoMenu()).toEqual(['Entrar', 'Criar conta']);
    expect(screen.getByRole('link', { name: 'Entrar' })).toHaveAttribute('href', '/entrar');
    expect(screen.getByRole('link', { name: 'Criar conta' })).toHaveAttribute('href', '/cadastro');
  });

  it.each(['CIDADAO', 'ORGANIZACAO', 'ADMIN'])('RNF-10 / CA-1: o menu de %s tem "Sair" e nenhum item de visitante nem do rodapé', async (perfil) => {
    usuarioService.buscarEu.mockResolvedValue(usuario(perfil));
    renderizar();

    const menu = await screen.findByRole('navigation', { name: 'Principal' });
    expect(await within(menu).findByRole('button', { name: 'Sair' })).toBeInTheDocument();
    for (const item of ['Entrar', 'Criar conta', 'Sobre o nome', 'Ajuda']) {
      expect(within(menu).queryByRole('link', { name: item })).not.toBeInTheDocument();
    }
  });

  it('RNF-10 / CA-1: o botão "Menu" começa recolhido (aria-expanded="false") e abre ao ser acionado', async () => {
    const user = userEvent.setup();
    renderizar();
    await within(screen.getByRole('banner')).findByRole('link', { name: 'Entrar' });

    const menu = screen.getByRole('button', { name: 'Menu' });
    expect(menu).toHaveAttribute('aria-expanded', 'false');

    await user.click(menu);

    expect(screen.getByRole('button', { name: 'Menu' })).toHaveAttribute('aria-expanded', 'true');
  });

  it('RNF-10 / CA-1: com o menu aberto, Esc o recolhe', async () => {
    const user = userEvent.setup();
    renderizar();
    await within(screen.getByRole('banner')).findByRole('link', { name: 'Entrar' });
    await user.click(screen.getByRole('button', { name: 'Menu' }));

    await user.keyboard('{Escape}');

    expect(screen.getByRole('button', { name: 'Menu' })).toHaveAttribute('aria-expanded', 'false');
  });

  it('RNF-10 / CA-1: com o menu aberto, escolher um item o recolhe', async () => {
    const user = userEvent.setup();
    renderizar();
    await within(screen.getByRole('banner')).findByRole('link', { name: 'Entrar' });
    await user.click(screen.getByRole('button', { name: 'Menu' }));

    await user.click(screen.getByRole('link', { name: 'Entrar' }));

    expect(await screen.findByText('Outra página')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Menu' })).toHaveAttribute('aria-expanded', 'false');
  });

  // portão de qualidade do PR 4 (classes.md, Navbar): o menu aberto fecha ao tocar ou clicar fora dele e do botão "Menu"
  async function menuAberto(user) {
    renderizar();
    await within(screen.getByRole('banner')).findByRole('link', { name: 'Entrar' });
    await user.click(screen.getByRole('button', { name: 'Menu' }));
    expect(screen.getByRole('button', { name: 'Menu' })).toHaveAttribute('aria-expanded', 'true');
  }

  it('RNF-10 / CA-1: com o menu aberto, clicar fora dele (no conteúdo da página) o recolhe, sem navegar', async () => {
    const user = userEvent.setup();
    await menuAberto(user);

    await user.click(screen.getByText('Página inicial'));

    expect(screen.getByRole('button', { name: 'Menu' })).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByText('Página inicial')).toBeInTheDocument();
  });

  it('RNF-10 / CA-1: com o menu aberto, tocar fora dele (toque na tela do celular) o recolhe', async () => {
    const user = userEvent.setup();
    await menuAberto(user);

    await user.pointer({ keys: '[TouchA]', target: screen.getByText('Página inicial') });

    expect(screen.getByRole('button', { name: 'Menu' })).toHaveAttribute('aria-expanded', 'false');
  });

  it('RNF-10 / CA-1: com o menu aberto, acionar o próprio botão "Menu" o recolhe uma vez só (não conta como toque fora)', async () => {
    const user = userEvent.setup();
    await menuAberto(user);

    await user.click(screen.getByRole('button', { name: 'Menu' }));

    expect(screen.getByRole('button', { name: 'Menu' })).toHaveAttribute('aria-expanded', 'false');
  });

  it('RNF-10 / CA-2: enquanto a sessão não responde, o cabeçalho já mostra a marca e o slogan, sem "Entrar", "Criar conta" nem "Sair"', async () => {
    usuarioService.buscarEu.mockReturnValue(new Promise(() => {}));
    renderizar();

    await waitFor(() => expect(usuarioService.buscarEu).toHaveBeenCalled());
    const cabecalho = screen.getByRole('banner');
    expect(within(cabecalho).getByRole('img', { name: 'Tsugira' })).toBeInTheDocument();
    expect(within(cabecalho).getByText('A reconstrução de uma sociedade mais justa.')).toBeInTheDocument();
    expect(within(cabecalho).queryByRole('link', { name: 'Entrar' })).not.toBeInTheDocument();
    expect(within(cabecalho).queryByRole('link', { name: 'Criar conta' })).not.toBeInTheDocument();
    expect(within(cabecalho).queryByRole('button', { name: 'Sair' })).not.toBeInTheDocument();
  });

  it('RF-04 / CA-5: "Sair" leva à página inicial com a mensagem "Você saiu da sua conta." no estado da navegação', async () => {
    usuarioService.buscarEu.mockResolvedValue(usuario('CIDADAO'));
    const user = userEvent.setup();
    renderizar('/minhas-inscricoes');

    await user.click(await screen.findByRole('button', { name: 'Sair' }));

    expect(await screen.findByText('Página inicial: Você saiu da sua conta.')).toBeInTheDocument();
    expect(authService.sair).toHaveBeenCalledOnce();
  });
});

// RNF-10 / CA-1: os itens que entram na fatia 2
describe('Navbar, fatia 2', () => {
  it('RNF-10 / CA-1: ORGANIZACAO vê "Minha organização", que leva a /minha-organizacao', async () => {
    usuarioService.buscarEu.mockResolvedValue(usuario('ORGANIZACAO'));
    renderizar();

    expect(await screen.findByRole('link', { name: 'Minha organização' })).toHaveAttribute('href', '/minha-organizacao');
  });

  it('RNF-10 / CA-1: ADMIN vê "Organizações", em "Administração", que leva a /admin/organizacoes', async () => {
    usuarioService.buscarEu.mockResolvedValue({ ...usuario('ADMIN'), dataNascimento: null });
    renderizar();

    expect(await screen.findByText('Administração')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Organizações' })).toHaveAttribute('href', '/admin/organizacoes');
  });

  it.each(['CIDADAO', 'ADMIN'])('RF-06 / CA-6: %s não vê "Minha organização"', async (perfil) => {
    usuarioService.buscarEu.mockResolvedValue(usuario(perfil));
    renderizar();

    await screen.findByRole('button', { name: 'Sair' });
    expect(screen.queryByRole('link', { name: 'Minha organização' })).not.toBeInTheDocument();
  });

  it.each(['CIDADAO', 'ORGANIZACAO'])('RF-06 / CA-6: %s não vê "Organizações"', async (perfil) => {
    usuarioService.buscarEu.mockResolvedValue(usuario(perfil));
    renderizar();

    await screen.findByRole('button', { name: 'Sair' });
    expect(screen.queryByRole('link', { name: 'Organizações' })).not.toBeInTheDocument();
  });
});
