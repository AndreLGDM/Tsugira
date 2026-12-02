import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';

const usuarioService = vi.hoisted(() => ({ buscarEu: vi.fn(), cadastrarCidadao: vi.fn() }));
const authService = vi.hoisted(() => ({ entrar: vi.fn(), sair: vi.fn() }));
vi.mock('../../services/usuarioService', () => ({ default: usuarioService, ...usuarioService }));
vi.mock('../../services/authService', () => ({ default: authService, ...authService }));
// o medidor de força (zxcvbn-ts) é simulado: nota 0 ("fraca") salvo o que o teste puser em medidor.notas
const medidor = vi.hoisted(() => ({ notas: {} }));
vi.mock('@zxcvbn-ts/core', () => ({
  ZxcvbnFactory: class {
    check(senha) {
      return { score: medidor.notas[senha] ?? 0 };
    }
  },
}));
vi.mock('@zxcvbn-ts/language-common', () => ({ adjacencyGraphs: {}, dictionary: {} }));
vi.mock('@zxcvbn-ts/language-pt-br', () => ({ dictionary: {}, translations: {} }));

import SessaoProvider from '../../SessaoProvider';
import CadastroCidadaoPage from './CadastroCidadaoPage';

const ACEITE = 'Li o aviso de privacidade e concordo com o uso dos meus dados.';
const MSG_IDADE = 'É preciso ter 18 anos ou mais para se cadastrar.';
const MSG_ACEITE = 'Para criar a conta, marque que você leu o aviso de privacidade.';
const DICA = 'Mínimo de 8 caracteres, com letra maiúscula, letra minúscula, número e símbolo.';
const MINIMO = 'A senha deve ter pelo menos 8 caracteres.';
const MAXIMO = 'A senha pode ter até 72 caracteres.';
const COMPOSICAO = 'A senha deve ter pelo menos uma letra maiúscula, uma minúscula, um número e um símbolo.';
const ESPACOS = 'A senha não pode ter espaços.';
const ACENTOS = 'A senha não pode ter acentos.';
const ESPACOS_E_ACENTOS = 'A senha não pode ter espaços nem acentos.';
const OUTRO_CARACTERE = 'Use só letras sem acento, números e símbolos do teclado.';
const AINDA_DIFERENTES = 'As senhas ainda não são iguais.';
const IGUAIS = 'As senhas são iguais.';
const SIMBOLOS = '!"#$%&\'()*+,-./:;<=>?@[\\]^_`{|}~';
const ITENS = ['Pelo menos 8 caracteres', 'Uma letra maiúscula', 'Uma letra minúscula', 'Um número', 'Um símbolo', 'Sem espaços ou acentos'];

const erroApi = (status, mensagem, campos) => Object.assign(new Error(mensagem), { status, mensagem, campos });
const contem = (texto) => new RegExp(texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));

const campo = {
  nome: () => screen.getByLabelText(/nome/i),
  email: () => screen.getByLabelText(/e-mail/i),
  senha: () => screen.getByLabelText(/^Senha/),
  confirmacao: () => screen.getByLabelText(/^Confirmar senha/),
  dataNascimento: () => screen.getByLabelText(/data de nascimento/i),
  aceite: () => screen.getByRole('checkbox', { name: ACEITE }),
  enviar: () => screen.getByRole('button', { name: /criar conta/i }),
};

// o botão de mostrar e ocultar de um campo de senha, ao lado dele no Input
const botaoDoCampo = (elemento, nome) => within(elemento.parentElement).getByRole('button', { name: nome });

// estado de um item da lista de regras, pelo texto: "Atendido" ou "Pendente" (RF-01 / CA-15)
const estado = (texto) => {
  const item = screen.getAllByRole('listitem').find((li) => li.textContent.includes(texto));
  if (!item) throw new Error(`item "${texto}" não encontrado`);
  if (item.textContent.includes('Atendido')) return 'Atendido';
  if (item.textContent.includes('Pendente')) return 'Pendente';
  return undefined;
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

// "Confirmar senha" recebe a mesma senha, salvo quando o teste passa confirmacao
async function preencher(user, dados) {
  const { nome, email, senha, dataNascimento, aceite } = { ...MARIA, ...dados };
  const confirmacao = 'confirmacao' in dados ? dados.confirmacao : senha;
  if (nome) await user.type(campo.nome(), nome);
  if (email) await user.type(campo.email(), email);
  if (senha) await user.type(campo.senha(), senha);
  if (confirmacao) await user.type(campo.confirmacao(), confirmacao);
  if (dataNascimento) await user.type(campo.dataNascimento(), dataNascimento);
  if (aceite) await user.click(campo.aceite());
}

async function preencherEEnviar(user, dados) {
  await preencher(user, dados);
  await user.click(campo.enviar());
}

beforeEach(() => {
  vi.resetAllMocks();
  medidor.notas = {};
  usuarioService.buscarEu.mockRejectedValue(erroApi(401, 'Sessão inválida.'));
});

describe('CadastroCidadaoPage', () => {
  it('RF-01 / CA-1, CA-12: cadastro válido envia só os dados do formulário, sem a confirmação da senha, e mostra "Conta criada. Entre para continuar."', async () => {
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

  it('RF-01 / CA-15, RS-02: o formulário mostra a regra da senha: os seis itens pendentes desde o início, marcados ao digitar, com maiúscula e minúscula em separado', async () => {
    const user = userEvent.setup();
    renderizar();

    for (const texto of ITENS) expect(estado(texto)).toBe('Pendente');

    await user.type(campo.senha(), 'tsugira');

    expect(estado('Uma letra minúscula')).toBe('Atendido');
    expect(estado('Sem espaços ou acentos')).toBe('Atendido');
    expect(estado('Uma letra maiúscula')).toBe('Pendente');
    expect(estado('Pelo menos 8 caracteres')).toBe('Pendente');

    await user.clear(campo.senha());
    await user.type(campo.senha(), 'TSUGIRA#2026');

    expect(estado('Uma letra maiúscula')).toBe('Atendido');
    expect(estado('Uma letra minúscula')).toBe('Pendente');
    expect(estado('Pelo menos 8 caracteres')).toBe('Atendido');
    expect(estado('Um número')).toBe('Atendido');
    expect(estado('Um símbolo')).toBe('Atendido');
    expect(usuarioService.cadastrarCidadao).not.toHaveBeenCalled();
  });

  it('RF-01 / CA-9: a dica da senha é exatamente "Mínimo de 8 caracteres, com letra maiúscula, letra minúscula, número e símbolo." e nem ela nem a lista citam o limite de 72', () => {
    renderizar();

    expect(screen.getByText(DICA)).toBeInTheDocument();
    expect(campo.senha()).toHaveAccessibleDescription(contem(DICA));
    expect(campo.senha()).not.toHaveAccessibleDescription(/72/);
    expect(screen.queryByText(/72/)).not.toBeInTheDocument();
  });

  it('RF-01 / CA-9: senha de 73 caracteres não mostra aviso ao digitar nem é cortada; ao enviar, mostra "A senha pode ter até 72 caracteres." no campo e não chama a API', async () => {
    const senha73 = 'Aa1!' + 'b'.repeat(69);
    const user = userEvent.setup();
    renderizar();

    await preencher(user, { senha: senha73 });

    expect(campo.senha()).toHaveValue(senha73);
    expect(campo.senha()).not.toHaveAttribute('maxlength');
    expect(screen.queryByText(MAXIMO)).not.toBeInTheDocument();

    await user.click(campo.enviar());

    await waitFor(() => expect(campo.senha()).toHaveAccessibleDescription(contem(MAXIMO)));
    expect(usuarioService.cadastrarCidadao).not.toHaveBeenCalled();
  });

  it.each([
    ['Abc#123', '7 caracteres', MINIMO],
    ['Aa1!' + 'b'.repeat(69), '73 caracteres', MAXIMO],
    ['abcdefg1', 'sem maiúscula nem símbolo', COMPOSICAO],
    ['abcdef1!', 'sem maiúscula', COMPOSICAO],
    ['ABCDEF1!', 'sem minúscula', COMPOSICAO],
    ['Abcdefg!', 'sem número', COMPOSICAO],
    ['Abcdefg1', 'sem símbolo', COMPOSICAO],
    ['12345678', 'sem letra nem símbolo', COMPOSICAO],
    ['Abcd 123#', 'espaço', ESPACOS],
    ['Abcd 123#', 'espaço não separável', ESPACOS],
    ['Ação123#', 'acento', ACENTOS],
    ['Ação 123#', 'espaço e acento', ESPACOS_E_ACENTOS],
    ['Abcd123#º', 'outro caractere', OUTRO_CARACTERE],
  ])('RS-02, RS-17, RF-01 / CA-7, CA-15: o formulário bloqueia senha fora da política (%#: %s)', async (senha, _caso, mensagem) => {
    const user = userEvent.setup();
    renderizar();

    await preencherEEnviar(user, { senha });

    await waitFor(() => expect(campo.senha()).toHaveAccessibleDescription(contem(mensagem)));
    expect(campo.senha()).toHaveAttribute('aria-invalid', 'true');
    expect(usuarioService.cadastrarCidadao).not.toHaveBeenCalled();
  });

  it('RS-02: cada um dos 32 símbolos conta como símbolo', async () => {
    usuarioService.cadastrarCidadao.mockRejectedValue(erroApi(409, 'Este e-mail já está cadastrado.'));
    const user = userEvent.setup();
    renderizar();
    await preencher(user, { senha: '' });

    for (const [posicao, simbolo] of [...SIMBOLOS].entries()) {
      const senha = 'Abcdef1' + simbolo;
      await user.clear(campo.senha());
      await user.click(campo.senha());
      await user.paste(senha);
      await user.clear(campo.confirmacao());
      await user.click(campo.confirmacao());
      await user.paste(senha);
      await user.click(campo.enviar());

      await waitFor(() => expect(usuarioService.cadastrarCidadao).toHaveBeenCalledTimes(posicao + 1));
      expect(usuarioService.cadastrarCidadao.mock.calls[posicao][0].senha).toBe(senha);
    }
    expect(SIMBOLOS).toHaveLength(32);
  }, 30000);

  it.each([
    ['digitando', 'Tsugira 2026!', ESPACOS],
    ['digitando', 'Tsugirá#2026', ACENTOS],
    ['digitando', 'Coraçao#2026', ACENTOS],
    ['digitando', 'Tsugirá 2026!', ESPACOS_E_ACENTOS],
    ['digitando', 'Tsugira#2026€', OUTRO_CARACTERE],
    ['digitando', 'Tsugirá#2026€', OUTRO_CARACTERE],
    ['colando', 'Tsugira 2026!', ESPACOS],
    ['colando', 'Tsugirá#2026', ACENTOS],
    ['colando', 'Coraçao#2026', ACENTOS],
    ['colando', 'Tsugirá 2026!', ESPACOS_E_ACENTOS],
    ['colando', 'Tsugira#2026€', OUTRO_CARACTERE],
  ])('RF-01 / CA-16, RS-02: caractere fora do conjunto mostra o aviso ao digitar e ao colar, sem apagar o caractere (%s "%s")', async (modo, senha, mensagem) => {
    const user = userEvent.setup();
    renderizar();

    if (modo === 'digitando') {
      await user.type(campo.senha(), senha);
    } else {
      await user.click(campo.senha());
      await user.paste(senha);
    }

    expect(campo.senha()).toHaveAccessibleDescription(contem(mensagem));
    expect(screen.getByText(mensagem).closest('[aria-live="polite"]')).not.toBeNull();
    expect(campo.senha()).toHaveValue(senha);
    expect(campo.senha()).not.toHaveAttribute('aria-invalid');
    expect(usuarioService.cadastrarCidadao).not.toHaveBeenCalled();
  });

  it('RF-01 / CA-16: apagando o caractere não aceito, o aviso some', async () => {
    const user = userEvent.setup();
    renderizar();
    await user.type(campo.senha(), 'Tsugira ');
    expect(campo.senha()).toHaveAccessibleDescription(contem(ESPACOS));

    await user.keyboard('{Backspace}');

    expect(campo.senha()).toHaveValue('Tsugira');
    expect(campo.senha()).not.toHaveAccessibleDescription(contem(ESPACOS));
    expect(screen.queryByText(ESPACOS)).not.toBeInTheDocument();
  });

  it('RF-01 / CA-16, RS-17: enviando com o aviso, ele vira erro do campo e a API não é chamada; alterando o campo, o erro é limpo e o aviso volta a acompanhar a digitação', async () => {
    const user = userEvent.setup();
    renderizar();

    await preencherEEnviar(user, { senha: 'Tsugirá#2026' });

    await waitFor(() => expect(campo.senha()).toHaveAttribute('aria-invalid', 'true'));
    expect(campo.senha()).toHaveAccessibleDescription(contem(ACENTOS));
    expect(usuarioService.cadastrarCidadao).not.toHaveBeenCalled();

    await user.type(campo.senha(), 'a');

    expect(campo.senha()).not.toHaveAttribute('aria-invalid');
    expect(campo.senha()).toHaveAccessibleDescription(contem(ACENTOS));
    expect(campo.senha()).toHaveValue('Tsugirá#2026a');
  });

  it('RF-01 / CA-12, RNF-09 / CA-1, CA-3: "Confirmar senha" é obrigatório, oculto, com autocomplete new-password e o botão de mostrar e ocultar', async () => {
    const user = userEvent.setup();
    renderizar();

    expect(campo.confirmacao()).toHaveAttribute('type', 'password');
    expect(campo.confirmacao()).toHaveAttribute('autocomplete', 'new-password');
    expect(campo.confirmacao()).toHaveAttribute('aria-required', 'true');
    expect(campo.confirmacao().labels[0]).toHaveTextContent('(obrigatório)');

    await user.type(campo.confirmacao(), 'Tsugira#2026a');
    await user.click(botaoDoCampo(campo.confirmacao(), 'Mostrar senha'));

    expect(campo.confirmacao()).toHaveAttribute('type', 'text');
    expect(campo.confirmacao()).toHaveValue('Tsugira#2026a');

    await user.click(botaoDoCampo(campo.confirmacao(), 'Ocultar senha'));

    expect(campo.confirmacao()).toHaveAttribute('type', 'password');
    expect(usuarioService.cadastrarCidadao).not.toHaveBeenCalled();
  });

  it('RF-01 / CA-12: com o foco e menos caracteres que "Senha", nada aparece; ao sair, "As senhas ainda não são iguais."; depois a mensagem acompanha cada alteração', async () => {
    const user = userEvent.setup();
    renderizar();
    await user.type(campo.senha(), 'Tsugira#2026a');

    await user.type(campo.confirmacao(), 'Tsugira#2026');

    expect(screen.queryByText(AINDA_DIFERENTES)).not.toBeInTheDocument();
    expect(screen.queryByText(IGUAIS)).not.toBeInTheDocument();

    await user.tab();

    expect(await screen.findByText(AINDA_DIFERENTES)).toBeInTheDocument();
    expect(screen.getByText(AINDA_DIFERENTES).closest('[aria-live="polite"]')).not.toBeNull();
    expect(campo.confirmacao()).toHaveAccessibleDescription(contem(AINDA_DIFERENTES));

    await user.type(campo.confirmacao(), 'a');

    expect(await screen.findByText(IGUAIS)).toBeInTheDocument();
    expect(screen.queryByText(AINDA_DIFERENTES)).not.toBeInTheDocument();

    await user.type(campo.confirmacao(), 'x');

    expect(await screen.findByText(AINDA_DIFERENTES)).toBeInTheDocument();
    expect(usuarioService.cadastrarCidadao).not.toHaveBeenCalled();
  });

  it('RF-01 / CA-12: chegando ao tamanho da senha, ainda com o foco, mostra "As senhas ainda não são iguais."', async () => {
    const user = userEvent.setup();
    renderizar();
    await user.type(campo.senha(), 'Tsugira#2026a');

    await user.type(campo.confirmacao(), 'Tsugira#2026b');

    expect(campo.confirmacao()).toHaveFocus();
    expect(await screen.findByText(AINDA_DIFERENTES)).toBeInTheDocument();
  });

  it('RF-01 / CA-12, RS-17: enviando com as senhas diferentes, "As senhas ainda não são iguais." vira erro do campo e a API não é chamada', async () => {
    const user = userEvent.setup();
    renderizar();

    await preencherEEnviar(user, { confirmacao: 'Tsugira#2026b' });

    await waitFor(() => expect(campo.confirmacao()).toHaveAttribute('aria-invalid', 'true'));
    expect(campo.confirmacao()).toHaveAccessibleDescription(contem(AINDA_DIFERENTES));
    expect(usuarioService.cadastrarCidadao).not.toHaveBeenCalled();
  });

  it('RF-01 / CA-12: depois do erro do envio, alterar "Senha" até ficar igual à confirmação tira o erro e mostra "As senhas são iguais."', async () => {
    const user = userEvent.setup();
    renderizar();
    await preencherEEnviar(user, { senha: 'Tsugira#2026', confirmacao: 'Tsugira#2026a' });
    await waitFor(() => expect(campo.confirmacao()).toHaveAttribute('aria-invalid', 'true'));
    expect(campo.confirmacao()).toHaveAccessibleDescription(contem(AINDA_DIFERENTES));

    await user.type(campo.senha(), 'a');

    expect(campo.senha()).toHaveValue('Tsugira#2026a');
    expect(await screen.findByText(IGUAIS)).toBeInTheDocument();
    expect(campo.confirmacao()).not.toHaveAttribute('aria-invalid', 'true');
    expect(campo.confirmacao()).toHaveAccessibleDescription(contem(IGUAIS));
    expect(screen.queryByText(AINDA_DIFERENTES)).not.toBeInTheDocument();
    expect(usuarioService.cadastrarCidadao).not.toHaveBeenCalled();
  });

  it('RF-01 / CA-12, RS-17: com "Confirmar senha" vazio, mostra "Confirme a senha." e a API não é chamada', async () => {
    const user = userEvent.setup();
    renderizar();

    await preencherEEnviar(user, { confirmacao: '' });

    await waitFor(() => expect(campo.confirmacao()).toHaveAccessibleDescription(contem('Confirme a senha.')));
    expect(usuarioService.cadastrarCidadao).not.toHaveBeenCalled();
  });

  it('RF-01 / CA-18: o medidor só aparece com a senha digitada, e a senha de força "fraca" que cumpre a regra é enviada', async () => {
    usuarioService.cadastrarCidadao.mockResolvedValue({ id: 1, nome: 'Maria Souza', email: 'maria@exemplo.com', perfil: 'CIDADAO', ativo: true });
    medidor.notas = { 'Tsugira#2026a': 1 };
    const user = userEvent.setup();
    renderizar();
    expect(screen.queryByText(/Força da senha/)).not.toBeInTheDocument();

    await preencher(user, {});

    expect(await screen.findByText('Força da senha: fraca')).toBeInTheDocument();

    await user.click(campo.enviar());

    await waitFor(() => expect(usuarioService.cadastrarCidadao).toHaveBeenCalledOnce());
  });

  it('RS-46: digitar a senha no cadastro não faz requisição', async () => {
    const fetch = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('{}'));
    try {
      const user = userEvent.setup();
      renderizar();
      const chamadasDaSessao = usuarioService.buscarEu.mock.calls.length;

      await user.type(campo.senha(), 'Tsugirá 2026!');
      await user.clear(campo.senha());
      await user.type(campo.senha(), 'Tsugira#2026a');
      await user.type(campo.confirmacao(), 'Tsugira#2026a');
      await screen.findByText(/Força da senha/);

      expect(fetch).not.toHaveBeenCalled();
      expect(usuarioService.cadastrarCidadao).not.toHaveBeenCalled();
      expect(usuarioService.buscarEu).toHaveBeenCalledTimes(chamadasDaSessao);
      expect(authService.entrar).not.toHaveBeenCalled();
    } finally {
      fetch.mockRestore();
    }
  });

  it('RNF-09 / CA-5, RS-46: "Senha" e "Confirmar senha" não deixam copiar nem recortar, e deixam colar', async () => {
    const user = userEvent.setup();
    renderizar();
    await user.type(campo.senha(), 'Tsugira#2026a');
    await user.type(campo.confirmacao(), 'Tsugira#2026a');

    for (const elemento of [campo.senha(), campo.confirmacao()]) {
      expect(fireEvent.copy(elemento)).toBe(false);
      expect(fireEvent.cut(elemento)).toBe(false);
      expect(fireEvent.paste(elemento)).toBe(true);
      expect(elemento).toHaveValue('Tsugira#2026a');
    }
  });

  // "Confirmar senha" é conferência da tela: o valor não vai para a API (RF-01 / CA-12, P-17)
  it('RS-30: o cadastro só pede nome, e-mail, senha (com a confirmação), data de nascimento e o aceite', () => {
    const { container } = renderizar();

    expect(campo.nome()).toBeInTheDocument();
    expect(campo.email()).toBeInTheDocument();
    expect(campo.senha()).toBeInTheDocument();
    expect(campo.confirmacao()).toBeInTheDocument();
    expect(campo.dataNascimento()).toBeInTheDocument();
    expect(campo.aceite()).toBeInTheDocument();
    expect(container.querySelectorAll('input, select, textarea')).toHaveLength(6);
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

    await user.click(botaoDoCampo(campo.senha(), 'Mostrar senha'));

    expect(campo.senha()).toHaveAttribute('type', 'text');
    expect(campo.senha()).toHaveValue('Tsugira#2026a');

    await user.click(botaoDoCampo(campo.senha(), 'Ocultar senha'));

    expect(campo.senha()).toHaveAttribute('type', 'password');
    expect(botaoDoCampo(campo.senha(), 'Mostrar senha')).toBeInTheDocument();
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
    await user.type(campo.confirmacao(), MARIA.senha);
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

    for (const obter of [campo.nome, campo.email, campo.senha, campo.confirmacao, campo.dataNascimento, campo.aceite]) {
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
