import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';

const usuarioService = vi.hoisted(() => ({ buscarEu: vi.fn(), cadastrarCidadao: vi.fn() }));
const authService = vi.hoisted(() => ({ entrar: vi.fn(), sair: vi.fn() }));
vi.mock('../../services/usuarioService', () => ({ default: usuarioService, ...usuarioService }));
vi.mock('../../services/authService', () => ({ default: authService, ...authService }));

import SessaoProvider from '../../SessaoProvider';
import LoginPage from './LoginPage';

const erroApi = (status, mensagem) => Object.assign(new Error(mensagem), { status, mensagem });

// UC-03: a LoginPage entra pelo entrar() do SessaoProvider
function renderizar() {
  return render(
    <MemoryRouter initialEntries={['/entrar']}>
      <SessaoProvider>
        <LoginPage />
      </SessaoProvider>
    </MemoryRouter>,
  );
}

async function entrarCom(user, email, senha) {
  if (email) await user.type(screen.getByLabelText(/e-mail/i), email);
  if (senha) await user.type(screen.getByLabelText(/^Senha/), senha);
  await user.click(screen.getByRole('button', { name: 'Entrar' }));
}

beforeEach(() => {
  vi.resetAllMocks();
  usuarioService.buscarEu.mockRejectedValue(erroApi(401, 'Sessão inválida.'));
});

describe('LoginPage', () => {
  it('RF-04 / CA-1: envia e-mail e senha pelo entrar da sessão', async () => {
    authService.entrar.mockResolvedValue({ id: 1, nome: 'Maria Souza', email: 'maria@exemplo.com', perfil: 'CIDADAO', ativo: true });
    const user = userEvent.setup();
    renderizar();

    await entrarCom(user, 'maria@exemplo.com', 'Tsugira#2026a');

    await waitFor(() => expect(authService.entrar).toHaveBeenCalledOnce());
    expect(authService.entrar.mock.calls[0][0]).toEqual({ email: 'maria@exemplo.com', senha: 'Tsugira#2026a' });
  });

  it('RF-04 / CA-2: senha errada mostra "E-mail ou senha inválidos."', async () => {
    authService.entrar.mockRejectedValue(erroApi(401, 'E-mail ou senha inválidos.'));
    const user = userEvent.setup();
    renderizar();

    await entrarCom(user, 'maria@exemplo.com', 'errada123');

    expect(await screen.findByText('E-mail ou senha inválidos.')).toBeInTheDocument();
  });

  it('RF-04 / CA-6, RS-04: a tela de login mostra a mensagem de bloqueio', async () => {
    authService.entrar.mockRejectedValue(erroApi(429, 'Muitas tentativas. Aguarde 15 minutos e tente de novo.'));
    const user = userEvent.setup();
    renderizar();

    await entrarCom(user, 'maria@exemplo.com', 'Tsugira#2026a');

    expect(await screen.findByText('Muitas tentativas. Aguarde 15 minutos e tente de novo.')).toBeInTheDocument();
  });

  it('RS-17: mostra o erro no campo e não chama a API', async () => {
    const user = userEvent.setup();
    renderizar();

    await entrarCom(user, '', '');

    await waitFor(() => expect(screen.getByLabelText(/e-mail/i)).toHaveAccessibleDescription(/.+/));
    expect(screen.getByLabelText(/^Senha/)).toHaveAccessibleDescription(/.+/);
    expect(authService.entrar).not.toHaveBeenCalled();
  });

  it('RS-17: o login não confere o formato do e-mail (RS-16)', async () => {
    authService.entrar.mockRejectedValue(erroApi(401, 'E-mail ou senha inválidos.'));
    const user = userEvent.setup();
    renderizar();

    await entrarCom(user, 'maria@', 'Tsugira#2026a');

    await waitFor(() => expect(authService.entrar).toHaveBeenCalledOnce());
    expect(authService.entrar.mock.calls[0][0]).toEqual({ email: 'maria@', senha: 'Tsugira#2026a' });
  });

  it('carregando: o botão "Entrar" fica desabilitado enquanto espera a resposta', async () => {
    authService.entrar.mockReturnValue(new Promise(() => {}));
    const user = userEvent.setup();
    renderizar();

    await entrarCom(user, 'maria@exemplo.com', 'Tsugira#2026a');

    await waitFor(() => expect(screen.getByRole('button', { name: 'Entrar' })).toBeDisabled());
  });

  it('RNF-09 / CA-1: "Mostrar senha" deixa a senha legível sem enviar; "Ocultar senha" volta a ocultar', async () => {
    const user = userEvent.setup();
    renderizar();
    await user.type(screen.getByLabelText(/^Senha/), 'Tsugira#2026a');
    expect(screen.getByLabelText(/^Senha/)).toHaveAttribute('type', 'password');

    await user.click(screen.getByRole('button', { name: 'Mostrar senha' }));

    expect(screen.getByLabelText(/^Senha/)).toHaveAttribute('type', 'text');
    expect(screen.getByLabelText(/^Senha/)).toHaveValue('Tsugira#2026a');

    await user.click(screen.getByRole('button', { name: 'Ocultar senha' }));

    expect(screen.getByLabelText(/^Senha/)).toHaveAttribute('type', 'password');
    expect(screen.getByRole('button', { name: 'Mostrar senha' })).toBeInTheDocument();
    expect(authService.entrar).not.toHaveBeenCalled();
  });

  it('RNF-09 / CA-2: "Entrar" acionado duas vezes faz uma só chamada e fica desabilitado com aria-busy; com o sucesso, volta a ficar disponível', async () => {
    const resposta = adiada();
    authService.entrar.mockReturnValue(resposta.promise);
    const user = userEvent.setup();
    renderizar();
    await user.type(screen.getByLabelText(/^E-mail/), 'maria@exemplo.com');
    await user.type(screen.getByLabelText(/^Senha/), 'Tsugira#2026a');

    await user.dblClick(screen.getByRole('button', { name: 'Entrar' }));

    const botao = screen.getByRole('button', { name: 'Entrar' });
    await waitFor(() => expect(botao).toHaveAttribute('aria-busy', 'true'));
    expect(botao).toBeDisabled();
    expect(authService.entrar).toHaveBeenCalledOnce();

    resposta.resolve({ id: 1, nome: 'Maria Souza', email: 'maria@exemplo.com', perfil: 'CIDADAO', ativo: true });

    await waitFor(() => expect(screen.getByRole('button', { name: 'Entrar' })).toBeEnabled());
    expect(screen.getByRole('button', { name: 'Entrar' })).not.toHaveAttribute('aria-busy');
    expect(authService.entrar).toHaveBeenCalledOnce();
  });

  it('RNF-09 / CA-2: com o erro 401, "Entrar" volta a ficar disponível, sem aria-busy', async () => {
    const resposta = adiada();
    authService.entrar.mockReturnValue(resposta.promise);
    const user = userEvent.setup();
    renderizar();
    await user.type(screen.getByLabelText(/^E-mail/), 'maria@exemplo.com');
    await user.type(screen.getByLabelText(/^Senha/), 'errada123');

    await user.dblClick(screen.getByRole('button', { name: 'Entrar' }));
    await waitFor(() => expect(screen.getByRole('button', { name: 'Entrar' })).toHaveAttribute('aria-busy', 'true'));

    resposta.reject(erroApi(401, 'E-mail ou senha inválidos.'));

    expect(await screen.findByText('E-mail ou senha inválidos.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Entrar' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Entrar' })).not.toHaveAttribute('aria-busy');
    expect(authService.entrar).toHaveBeenCalledOnce();
  });

  it('RNF-09 / CA-3: "E-mail" e "Senha" mostram "(obrigatório)" no rótulo e são anunciados como obrigatórios', () => {
    renderizar();

    const email = screen.getByRole('textbox', { name: 'E-mail' });
    const senha = screen.getByLabelText(/^Senha/);
    for (const campo of [email, senha]) {
      expect(campo).toHaveAttribute('aria-required', 'true');
      expect(campo.labels[0]).toHaveTextContent('(obrigatório)');
    }
  });

  it('RNF-09 / CA-3: e-mail vazio mostra "Informe o e-mail." ligada ao campo e não chama a API', async () => {
    const user = userEvent.setup();
    renderizar();

    await entrarCom(user, '', 'Tsugira#2026a');

    await waitFor(() => expect(screen.getByRole('textbox', { name: 'E-mail' })).toHaveAccessibleDescription('Informe o e-mail.'));
    expect(authService.entrar).not.toHaveBeenCalled();
  });

  it('RF-04 / CA-9, RS-02: no login, caractere fora do conjunto mostra o aviso e não chama a API', async () => {
    const user = userEvent.setup();
    renderizar();

    await user.type(screen.getByLabelText(/e-mail/i), 'maria@exemplo.com');
    await user.type(screen.getByLabelText(/^Senha/), 'Tsugirá#2026a');

    const senha = screen.getByLabelText(/^Senha/);
    expect(senha).toHaveAccessibleDescription(/A senha não pode ter acentos\./);
    expect(screen.getByText('A senha não pode ter acentos.').closest('[aria-live="polite"]')).not.toBeNull();
    expect(senha).toHaveValue('Tsugirá#2026a');
    expect(senha).not.toHaveAttribute('aria-invalid');

    await user.click(screen.getByRole('button', { name: 'Entrar' }));

    await waitFor(() => expect(screen.getByLabelText(/^Senha/)).toHaveAttribute('aria-invalid', 'true'));
    expect(screen.getByLabelText(/^Senha/)).toHaveAccessibleDescription(/A senha não pode ter acentos\./);
    expect(authService.entrar).not.toHaveBeenCalled();
  });

  it.each([
    ['Tsugira 2026!', 'A senha não pode ter espaços.'],
    ['Tsugirá 2026!', 'A senha não pode ter espaços nem acentos.'],
    ['Tsugira#2026€', 'Use só letras sem acento, números e símbolos do teclado.'],
  ])('RF-04 / CA-9, RS-02: no login, "%s" mostra "%s", a mesma mensagem do cadastro', async (digitada, mensagem) => {
    const user = userEvent.setup();
    renderizar();

    await user.type(screen.getByLabelText(/^Senha/), digitada);

    expect(screen.getByLabelText(/^Senha/)).toHaveAccessibleDescription(expect.stringContaining(mensagem));
  });

  it.each(['digitada', 'colada'])(
    'RF-04 / CA-9, RS-02: no login, senha acima de 72 caracteres mostra o aviso e não chama a API (%s)',
    async (modo) => {
      const senha73 = 'Aa1!' + 'b'.repeat(69);
      const user = userEvent.setup();
      renderizar();
      await user.type(screen.getByLabelText(/e-mail/i), 'maria@exemplo.com');

      if (modo === 'digitada') {
        await user.type(screen.getByLabelText(/^Senha/), senha73);
      } else {
        await user.click(screen.getByLabelText(/^Senha/));
        await user.paste(senha73);
      }

      const senha = screen.getByLabelText(/^Senha/);
      expect(senha).toHaveValue(senha73);
      expect(senha).not.toHaveAttribute('maxlength');
      expect(senha).toHaveAccessibleDescription(/A senha pode ter até 72 caracteres\./);
      expect(screen.getByText('A senha pode ter até 72 caracteres.').closest('[aria-live="polite"]')).not.toBeNull();
      expect(senha).not.toHaveAttribute('aria-invalid');

      await user.click(screen.getByRole('button', { name: 'Entrar' }));

      await waitFor(() => expect(screen.getByLabelText(/^Senha/)).toHaveAttribute('aria-invalid', 'true'));
      expect(screen.getByLabelText(/^Senha/)).toHaveAccessibleDescription(/A senha pode ter até 72 caracteres\./);
      expect(authService.entrar).not.toHaveBeenCalled();
    },
  );

  it('RF-04 / CA-9: no login, com 72 caracteres o aviso não aparece e a senha é enviada', async () => {
    authService.entrar.mockResolvedValue({ id: 1, nome: 'Maria Souza', email: 'maria@exemplo.com', perfil: 'CIDADAO', ativo: true });
    const senha72 = 'Aa1!' + 'b'.repeat(68);
    const user = userEvent.setup();
    renderizar();

    await user.type(screen.getByLabelText(/e-mail/i), 'maria@exemplo.com');
    await user.click(screen.getByLabelText(/^Senha/));
    await user.paste(senha72);

    expect(screen.queryByText('A senha pode ter até 72 caracteres.')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Entrar' }));

    await waitFor(() => expect(authService.entrar).toHaveBeenCalledOnce());
    expect(authService.entrar.mock.calls[0][0]).toEqual({ email: 'maria@exemplo.com', senha: senha72 });
  });

  it('RS-46, RNF-09 / CA-5: no login, colar a senha é permitido', async () => {
    authService.entrar.mockResolvedValue({ id: 1, nome: 'Maria Souza', email: 'maria@exemplo.com', perfil: 'CIDADAO', ativo: true });
    const user = userEvent.setup();
    renderizar();

    await user.type(screen.getByLabelText(/e-mail/i), 'maria@exemplo.com');
    await user.click(screen.getByLabelText(/^Senha/));
    await user.paste('Tsugira#2026a');

    expect(screen.getByLabelText(/^Senha/)).toHaveValue('Tsugira#2026a');
    expect(screen.queryByText('Digite a senha de novo para confirmar.')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Entrar' }));

    await waitFor(() => expect(authService.entrar).toHaveBeenCalledOnce());
    expect(authService.entrar.mock.calls[0][0]).toEqual({ email: 'maria@exemplo.com', senha: 'Tsugira#2026a' });
  });

  it('RF-04 / CA-10, RS-02: no login, senha sem símbolo é enviada: a tela não confere tamanho nem composição', async () => {
    authService.entrar.mockResolvedValue({ id: 1, nome: 'Maria Souza', email: 'maria@exemplo.com', perfil: 'CIDADAO', ativo: true });
    const user = userEvent.setup();
    renderizar();

    await entrarCom(user, 'maria@exemplo.com', 'abcdefg1');

    await waitFor(() => expect(authService.entrar).toHaveBeenCalledOnce());
    expect(authService.entrar.mock.calls[0][0]).toEqual({ email: 'maria@exemplo.com', senha: 'abcdefg1' });
  });

  // o login não baixar os pacotes do medidor é conferido em App.test.jsx, pela cadeia real de importação
  it('RF-04 / CA-9, RF-01 / CA-18: o login não tem a lista de regras nem o medidor', async () => {
    const user = userEvent.setup();
    renderizar();

    await user.type(screen.getByLabelText(/^Senha/), 'Tsugira#2026a');

    expect(screen.queryByText('Pelo menos 8 caracteres')).not.toBeInTheDocument();
    expect(screen.queryByRole('listitem')).not.toBeInTheDocument();
    expect(screen.queryByText(/Força da senha/)).not.toBeInTheDocument();
  });

  it('RNF-09 / CA-5, RS-46: no login, a senha não pode ser copiada nem recortada, oculta ou à mostra, e pode ser colada', async () => {
    const user = userEvent.setup();
    renderizar();
    await user.type(screen.getByLabelText(/^Senha/), 'Tsugira#2026a');

    expect(fireEvent.copy(screen.getByLabelText(/^Senha/))).toBe(false);
    expect(fireEvent.cut(screen.getByLabelText(/^Senha/))).toBe(false);

    await user.click(screen.getByRole('button', { name: 'Mostrar senha' }));

    expect(fireEvent.copy(screen.getByLabelText(/^Senha/))).toBe(false);
    expect(fireEvent.cut(screen.getByLabelText(/^Senha/))).toBe(false);
    expect(fireEvent.paste(screen.getByLabelText(/^Senha/))).toBe(true);
    expect(screen.getByLabelText(/^Senha/)).toHaveValue('Tsugira#2026a');
  });
});

// promessa que o teste resolve ou rejeita quando quiser: simula a API ainda sem responder
function adiada() {
  let resolve;
  let reject;
  const promise = new Promise((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}
