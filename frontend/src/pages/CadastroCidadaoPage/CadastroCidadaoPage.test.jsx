import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';

const usuarioService = vi.hoisted(() => ({ buscarEu: vi.fn(), cadastrarCidadao: vi.fn() }));
const authService = vi.hoisted(() => ({ entrar: vi.fn(), sair: vi.fn() }));
vi.mock('../../services/usuarioService', () => ({ default: usuarioService, ...usuarioService }));
vi.mock('../../services/authService', () => ({ default: authService, ...authService }));

import SessaoProvider from '../../SessaoProvider';
import CadastroCidadaoPage from './CadastroCidadaoPage';

const ACEITE = 'Li o aviso de privacidade e concordo com o uso dos meus dados.';
const MSG_IDADE = 'É preciso ter 18 anos ou mais para se cadastrar.';
const MSG_ACEITE = 'Para criar a conta, marque que você leu o aviso de privacidade.';

const erroApi = (status, mensagem, campos) => Object.assign(new Error(mensagem), { status, mensagem, campos });
const contem = (texto) => new RegExp(texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));

const campo = {
  nome: () => screen.getByLabelText(/nome/i),
  email: () => screen.getByLabelText(/e-mail/i),
  senha: () => screen.getByLabelText(/^Senha/),
  dataNascimento: () => screen.getByLabelText(/data de nascimento/i),
  aceite: () => screen.getByRole('checkbox', { name: ACEITE }),
  enviar: () => screen.getByRole('button', { name: /criar conta/i }),
};

const MARIA = { nome: 'Maria Souza', email: 'maria@exemplo.com', senha: 'Tsugira#2026a', dataNascimento: '1990-05-10', aceite: true };

function renderizar() {
  return render(
    <MemoryRouter initialEntries={['/cadastro']}>
      <SessaoProvider>
        <CadastroCidadaoPage />
      </SessaoProvider>
    </MemoryRouter>,
  );
}

async function preencherEEnviar(user, dados) {
  const { nome, email, senha, dataNascimento, aceite } = { ...MARIA, ...dados };
  if (nome) await user.type(campo.nome(), nome);
  if (email) await user.type(campo.email(), email);
  if (senha) await user.type(campo.senha(), senha);
  if (dataNascimento) await user.type(campo.dataNascimento(), dataNascimento);
  if (aceite) await user.click(campo.aceite());
  await user.click(campo.enviar());
}

beforeEach(() => {
  vi.resetAllMocks();
  usuarioService.buscarEu.mockRejectedValue(erroApi(401, 'Sessão inválida.'));
});

describe('CadastroCidadaoPage', () => {
  it('RF-01 / CA-1: cadastro válido envia só os dados do formulário e mostra "Conta criada. Entre para continuar."', async () => {
    usuarioService.cadastrarCidadao.mockResolvedValue({ id: 1, nome: 'Maria Souza', email: 'maria@exemplo.com', perfil: 'CIDADAO', ativo: true });
    const user = userEvent.setup();
    renderizar();

    await preencherEEnviar(user, {});

    expect(await screen.findByText('Conta criada. Entre para continuar.')).toBeInTheDocument();
    expect(usuarioService.cadastrarCidadao).toHaveBeenCalledOnce();
    // RS-12: o corpo não leva perfil
    expect(usuarioService.cadastrarCidadao.mock.calls[0][0]).toEqual({
      nome: 'Maria Souza',
      email: 'maria@exemplo.com',
      senha: 'Tsugira#2026a',
      dataNascimento: '1990-05-10',
      aceitePrivacidade: true,
    });
  });

  it('RF-01 / CA-2: e-mail já cadastrado mostra "Este e-mail já está cadastrado."', async () => {
    usuarioService.cadastrarCidadao.mockRejectedValue(erroApi(409, 'Este e-mail já está cadastrado.'));
    const user = userEvent.setup();
    renderizar();

    await preencherEEnviar(user, {});

    expect(await screen.findByText('Este e-mail já está cadastrado.')).toBeInTheDocument();
  });

  it('RF-01 / CA-3: os erros de "campos" devolvidos pela API aparecem ligados a cada campo', async () => {
    const campos = {
      nome: 'Mensagem do servidor sobre o nome.',
      email: 'Mensagem do servidor sobre o e-mail.',
      senha: 'Mensagem do servidor sobre a senha.',
    };
    usuarioService.cadastrarCidadao.mockRejectedValue(erroApi(400, 'Um ou mais campos estão inválidos.', campos));
    const user = userEvent.setup();
    renderizar();

    await preencherEEnviar(user, {});

    await waitFor(() => expect(campo.nome()).toHaveAccessibleDescription(contem(campos.nome)));
    expect(campo.email()).toHaveAccessibleDescription(contem(campos.email));
    expect(campo.senha()).toHaveAccessibleDescription(contem(campos.senha));
  });

  it('RF-01 / CA-3, RS-17: nome vazio, e-mail "maria@" e senha de 7 caracteres mostram o erro no campo e não chamam a API', async () => {
    const user = userEvent.setup();
    renderizar();

    await preencherEEnviar(user, { nome: '', email: 'maria@', senha: '1234567' });

    // as mensagens de nome e e-mail ainda não têm texto fixado (classes.md: "escritas na Fase 5")
    await waitFor(() => expect(campo.senha()).toHaveAccessibleDescription(contem('A senha deve ter pelo menos 8 caracteres.')));
    expect(campo.nome()).toHaveAccessibleDescription(/.+/);
    expect(campo.email()).toHaveAccessibleDescription(/.+/);
    expect(usuarioService.cadastrarCidadao).not.toHaveBeenCalled();
  });

  // a tela conta o nome como o @Size do backend: sem aparar; só o nome em branco é recusado
  it('RS-17: nome "  A" (3 caracteres sem aparar) não é recusado pela regra de tamanho e o cadastro é enviado', async () => {
    usuarioService.cadastrarCidadao.mockResolvedValue({ id: 3, nome: '  A', email: 'maria@exemplo.com', perfil: 'CIDADAO', ativo: true });
    const user = userEvent.setup();
    renderizar();

    await preencherEEnviar(user, { nome: '  A' });

    await waitFor(() => expect(usuarioService.cadastrarCidadao).toHaveBeenCalledOnce());
    expect(screen.queryByText('O nome deve ter de 2 a 120 caracteres.')).not.toBeInTheDocument();
  });

  it('RS-17: nome só com espaços mostra "Informe o nome." no campo e não chama a API', async () => {
    const user = userEvent.setup();
    renderizar();

    await preencherEEnviar(user, { nome: '   ' });

    await waitFor(() => expect(campo.nome()).toHaveAccessibleDescription(contem('Informe o nome.')));
    expect(usuarioService.cadastrarCidadao).not.toHaveBeenCalled();
  });

  it('RF-01 / CA-6, RS-31: a caixa de aceite começa desmarcada e o aviso de privacidade aparece', () => {
    renderizar();

    expect(campo.aceite()).not.toBeChecked();
    expect(screen.getByText(/Não pedimos documentos, endereço, telefone nem renda/)).toBeInTheDocument();
  });

  it('RF-01 / CA-6, RS-31: sem o aceite, o formulário não chama a API', async () => {
    const user = userEvent.setup();
    renderizar();

    await preencherEEnviar(user, { aceite: false });

    await waitFor(() => expect(campo.aceite()).toHaveAccessibleDescription(contem(MSG_ACEITE)));
    expect(usuarioService.cadastrarCidadao).not.toHaveBeenCalled();
  });

  it('RS-02: o formulário mostra a regra da senha', () => {
    renderizar();

    expect(campo.senha()).toHaveAccessibleDescription(/8 caracteres/);
    expect(campo.senha()).toHaveAccessibleDescription(/letra/);
    expect(campo.senha()).toHaveAccessibleDescription(/número/);
  });

  it('RF-01 / CA-9: a dica da senha é exatamente "Mínimo de 8 caracteres, com letras e números" e não cita o limite de 72', () => {
    renderizar();

    expect(campo.senha()).toHaveAccessibleDescription('Mínimo de 8 caracteres, com letras e números');
    expect(campo.senha()).not.toHaveAccessibleDescription(/72/);
  });

  it('RF-01 / CA-9: senha de 73 caracteres sem acento mostra "A senha é longa demais. Use uma senha menor." no campo e não chama a API', async () => {
    const user = userEvent.setup();
    renderizar();

    await preencherEEnviar(user, { senha: 'a'.repeat(72) + '1' });

    await waitFor(() => expect(campo.senha()).toHaveAccessibleDescription(contem('A senha é longa demais. Use uma senha menor.')));
    expect(usuarioService.cadastrarCidadao).not.toHaveBeenCalled();
  });

  it.each([
    ['12345678', 'sem letra', 'A senha deve ter pelo menos uma letra e um número.'],
    ['abcdefgh', 'sem número', 'A senha deve ter pelo menos uma letra e um número.'],
    ['a'.repeat(72) + '1', '73 caracteres', 'A senha é longa demais. Use uma senha menor.'],
    ['ã'.repeat(36) + 'a1', '38 caracteres e 74 bytes', 'A senha é longa demais. Use uma senha menor.'],
  ])('RS-02: o formulário bloqueia senha fora da política (%#: %s)', async (senha, _caso, mensagem) => {
    const user = userEvent.setup();
    renderizar();

    await preencherEEnviar(user, { senha });

    await waitFor(() => expect(campo.senha()).toHaveAccessibleDescription(contem(mensagem)));
    expect(usuarioService.cadastrarCidadao).not.toHaveBeenCalled();
  });

  it('RS-30: o cadastro só pede nome, e-mail, senha, data de nascimento e o aceite', () => {
    const { container } = renderizar();

    expect(campo.nome()).toBeInTheDocument();
    expect(campo.email()).toBeInTheDocument();
    expect(campo.senha()).toBeInTheDocument();
    expect(campo.dataNascimento()).toBeInTheDocument();
    expect(campo.aceite()).toBeInTheDocument();
    expect(container.querySelectorAll('input, select, textarea')).toHaveLength(5);
  });

  it('carregando: o botão de envio fica desabilitado enquanto espera a resposta', async () => {
    usuarioService.cadastrarCidadao.mockReturnValue(new Promise(() => {}));
    const user = userEvent.setup();
    renderizar();

    await preencherEEnviar(user, {});

    await waitFor(() => expect(campo.enviar()).toBeDisabled());
  });

  it('erro inesperado: mostra a mensagem devolvida pela API', async () => {
    usuarioService.cadastrarCidadao.mockRejectedValue(erroApi(500, 'Ocorreu um erro inesperado. Tente de novo mais tarde.'));
    const user = userEvent.setup();
    renderizar();

    await preencherEEnviar(user, {});

    expect(await screen.findByText('Ocorreu um erro inesperado. Tente de novo mais tarde.')).toBeInTheDocument();
  });

  it('RNF-09 / CA-1: "Mostrar senha" deixa a senha legível sem enviar; "Ocultar senha" volta a ocultar', async () => {
    const user = userEvent.setup();
    renderizar();
    await user.type(campo.senha(), 'Tsugira#2026a');
    expect(campo.senha()).toHaveAttribute('type', 'password');

    await user.click(screen.getByRole('button', { name: 'Mostrar senha' }));

    expect(campo.senha()).toHaveAttribute('type', 'text');
    expect(campo.senha()).toHaveValue('Tsugira#2026a');

    await user.click(screen.getByRole('button', { name: 'Ocultar senha' }));

    expect(campo.senha()).toHaveAttribute('type', 'password');
    expect(screen.getByRole('button', { name: 'Mostrar senha' })).toBeInTheDocument();
    expect(usuarioService.cadastrarCidadao).not.toHaveBeenCalled();
  });

  it('RNF-09 / CA-2: "Criar conta" acionado duas vezes faz uma só chamada e fica desabilitado com aria-busy; com o erro 409, volta a ficar disponível', async () => {
    let rejeitar;
    usuarioService.cadastrarCidadao.mockReturnValue(new Promise((_, rej) => (rejeitar = rej)));
    const user = userEvent.setup();
    renderizar();
    await user.type(campo.nome(), MARIA.nome);
    await user.type(campo.email(), MARIA.email);
    await user.type(campo.senha(), MARIA.senha);
    await user.type(campo.dataNascimento(), MARIA.dataNascimento);
    await user.click(campo.aceite());

    await user.dblClick(campo.enviar());

    await waitFor(() => expect(campo.enviar()).toHaveAttribute('aria-busy', 'true'));
    expect(campo.enviar()).toBeDisabled();
    expect(usuarioService.cadastrarCidadao).toHaveBeenCalledOnce();

    rejeitar(erroApi(409, 'Este e-mail já está cadastrado.'));

    expect(await screen.findByText('Este e-mail já está cadastrado.')).toBeInTheDocument();
    expect(campo.enviar()).toBeEnabled();
    expect(campo.enviar()).not.toHaveAttribute('aria-busy');
    expect(usuarioService.cadastrarCidadao).toHaveBeenCalledOnce();
  });

  it('RNF-09 / CA-3: todos os campos são obrigatórios, com "(obrigatório)" no rótulo e aria-required', () => {
    renderizar();

    for (const obter of [campo.nome, campo.email, campo.senha, campo.dataNascimento, campo.aceite]) {
      expect(obter()).toHaveAttribute('aria-required', 'true');
      expect(obter().labels[0]).toHaveTextContent('(obrigatório)');
    }
  });

  describe('com a data de hoje fixada em 2026-12-01', () => {
    beforeEach(() => {
      vi.useFakeTimers({ toFake: ['Date'] });
      vi.setSystemTime(new Date(2026, 11, 1, 12, 0, 0));
    });

    afterEach(() => vi.useRealTimers());

    it('RF-02 / CA-6: data de nascimento 2008-12-02 mostra a mensagem de idade e não chama a API', async () => {
      const user = userEvent.setup();
      renderizar();

      await preencherEEnviar(user, { dataNascimento: '2008-12-02' });

      expect(await screen.findByText(MSG_IDADE)).toBeInTheDocument();
      expect(campo.dataNascimento()).toHaveAccessibleDescription(contem(MSG_IDADE));
      expect(usuarioService.cadastrarCidadao).not.toHaveBeenCalled();
    });

    it('RF-02 / CA-6: quem completa 18 anos hoje (2008-12-01) consegue enviar', async () => {
      usuarioService.cadastrarCidadao.mockResolvedValue({ id: 2, nome: 'Maria Souza', email: 'maria@exemplo.com', perfil: 'CIDADAO', ativo: true });
      const user = userEvent.setup();
      renderizar();

      await preencherEEnviar(user, { dataNascimento: '2008-12-01' });

      await waitFor(() => expect(usuarioService.cadastrarCidadao).toHaveBeenCalledOnce());
      expect(screen.queryByText(MSG_IDADE)).not.toBeInTheDocument();
    });
  });

  // o backend usa LocalDate.plusYears(18): 2008-02-29 + 18 anos = 2026-02-28 em ano não bissexto
  describe('com a data de hoje fixada em 2026-02-28', () => {
    beforeEach(() => {
      vi.useFakeTimers({ toFake: ['Date'] });
      vi.setSystemTime(new Date(2026, 1, 28, 12, 0, 0));
    });

    afterEach(() => vi.useRealTimers());

    it('RS-34: quem nasceu em 2008-02-29 completa 18 anos em 2026-02-28, como no backend, e consegue enviar', async () => {
      usuarioService.cadastrarCidadao.mockResolvedValue({ id: 4, nome: 'Maria Souza', email: 'maria@exemplo.com', perfil: 'CIDADAO', ativo: true });
      const user = userEvent.setup();
      renderizar();

      await preencherEEnviar(user, { dataNascimento: '2008-02-29' });

      await waitFor(() => expect(usuarioService.cadastrarCidadao).toHaveBeenCalledOnce());
      expect(screen.queryByText(MSG_IDADE)).not.toBeInTheDocument();
    });
  });
});
