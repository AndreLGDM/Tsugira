import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Outlet, RouterProvider, createMemoryRouter, useLocation } from 'react-router';

const usuarioService = vi.hoisted(() => ({ buscarEu: vi.fn(), cadastrarCidadao: vi.fn() }));
const authService = vi.hoisted(() => ({ entrar: vi.fn(), sair: vi.fn(), consultarVazamento: vi.fn() }));
vi.mock('../../services/usuarioService', () => ({ default: usuarioService, ...usuarioService }));
vi.mock('../../services/authService', () => ({ default: authService, ...authService }));
// o medidor de força (zxcvbn-ts) é simulado: nota 0 ("fraca") salvo o que o teste puser em medidor.notas, e o aviso de
// medidor.avisos (RF-01 / CA-20); a senha que contém um dos dados pessoais recebidos tem nota 1 e o aviso userInputs, como a
// biblioteca real faz
const medidor = vi.hoisted(() => ({ notas: {}, avisos: {}, chamadas: [] }));
vi.mock('@zxcvbn-ts/core', () => ({
  ZxcvbnFactory: class {
    check(senha, dadosPessoais = []) {
      medidor.chamadas.push([senha, dadosPessoais]);
      if (dadosPessoais.some((dado) => senha.toLowerCase().includes(dado.toLowerCase()))) {
        return { score: 1, feedback: { warning: 'userInputs', suggestions: [] } };
      }
      return { score: medidor.notas[senha] ?? 0, feedback: { warning: medidor.avisos[senha] ?? null, suggestions: [] }, sequence: [] };
    }
  },
}));
vi.mock('@zxcvbn-ts/language-common', () => ({ adjacencyGraphs: {}, dictionary: {} }));
vi.mock('@zxcvbn-ts/language-en', () => ({ dictionary: {}, translations: {} }));
vi.mock('@zxcvbn-ts/language-pt-br', () => ({ dictionary: {}, translations: {} }));

import SessaoProvider from '../../SessaoProvider';
import CadastroCidadaoPage from './CadastroCidadaoPage';

const ACEITE = 'Li o aviso de privacidade e concordo com o uso dos meus dados.';
const MSG_IDADE = 'É preciso ter 18 anos ou mais para se cadastrar.';
const MSG_ACEITE = 'Para criar a conta, marque que você leu o aviso de privacidade.';
const DICA_ANTIGA = 'Mínimo de 8 caracteres, com letra maiúscula, letra minúscula, número e símbolo.';
const MINIMO = 'A senha deve ter pelo menos 8 caracteres.';
const MAXIMO = 'A senha pode ter até 72 caracteres.';
const COMPOSICAO = 'A senha deve ter pelo menos uma letra maiúscula, uma minúscula, um número e um símbolo.';
const ESPACOS = 'A senha não pode ter espaços.';
const ACENTOS = 'A senha não pode ter acentos.';
const ESPACOS_E_ACENTOS = 'A senha não pode ter espaços nem acentos.';
const OUTRO_CARACTERE = 'Use só letras sem acento, números e símbolos do teclado.';
const AINDA_DIFERENTES = 'As senhas ainda não são iguais.';
const IGUAIS = 'As senhas são iguais.';
const AVISO_COLAR = 'Digite a senha de novo para confirmar.';
const AVISO_VAZADA = 'Esta senha já apareceu em vazamentos de dados. Recomendamos escolher outra.';
const INDISPONIVEL = 'A consulta de senha vazada está indisponível agora.';
const MSG_INESPERADO = 'Ocorreu um erro inesperado. Tente de novo mais tarde.';
const MSG_REDE = 'Não foi possível conectar. Verifique sua internet e tente de novo.';
// RS-31 (PS-18): o texto do aviso de privacidade, sem a senha e sem a consulta de vazamento.
// Fatia 6 (PL-7): a frase do e-mail logo depois da primeira; publicação de teste (PT-11): a dos servidores logo depois dela.
const FRASE_DO_EMAIL = 'Usamos seu e-mail para você entrar e, se você pedir, para enviar o link de criar uma nova senha.';
const FRASE_DOS_SERVIDORES =
  'No site publicado na internet, seus dados ficam guardados em servidores nos Estados Unidos, e o e-mail com o link de nova senha é enviado pelo Gmail, do Google.';
const AVISO_PRIVACIDADE =
  'Para criar sua conta, guardamos seu nome, seu e-mail e sua data de nascimento (só para confirmar que você tem 18 anos ou mais). ' +
  `${FRASE_DO_EMAIL} ` +
  `${FRASE_DOS_SERVIDORES} ` +
  'Quando você se inscreve em uma oportunidade, a organização responsável vê seu nome, seu e-mail e a mensagem que você escrever. ' +
  'Não pedimos documentos, endereço, telefone nem renda. ' +
  'Você pode corrigir seus dados e excluir sua conta quando quiser, em "Meus dados".';
const SENHA_73 = 'Aa1!' + 'b'.repeat(69);
const SIMBOLOS = '!"#$%&\'()*+,-./:;<=>?@[\\]^_`{|}~';
const ITENS = ['Pelo menos 8 caracteres', 'Uma letra maiúscula', 'Uma letra minúscula', 'Um número', 'Um símbolo', 'Só letras sem acento, números e símbolos, sem espaços'];

const erroApi = (status, mensagem, campos) => Object.assign(new Error(mensagem), { status, mensagem, campos });
const contem = (texto) => new RegExp(texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));

// Fase 6 (RNF-10 / CA-21): o resumo de erros no início do formulário, pelo nome acessível "Corrija N campos para continuar."
const resumo = () => screen.queryByRole('group', { name: /^Corrija \d+ campos? para continuar\.$/ });
const linksDoResumo = () => within(resumo()).getAllByRole('link').map((link) => link.textContent.trim());

const campo = {
  nome: () => screen.getByLabelText(/nome/i),
  email: () => screen.getByLabelText(/e-mail/i),
  senha: () => screen.getByLabelText(/^Senha/),
  confirmacao: () => screen.getByLabelText(/^Confirmar senha/),
  // RF-01 / CA-13: a data em três campos, sob a legenda "Data de nascimento"
  data: () => screen.getByRole('group', { name: 'Data de nascimento' }),
  dia: () => screen.getByLabelText('Dia'),
  mes: () => screen.getByLabelText('Mês'),
  ano: () => screen.getByLabelText('Ano'),
  aceite: () => screen.getByRole('checkbox', { name: ACEITE }),
  enviar: () => screen.getByRole('button', { name: /criar conta/i }),
};

// o botão de mostrar e ocultar de um campo de senha, ao lado dele no Input
const botaoDoCampo = (elemento, nome) => within(elemento.parentElement).getByRole('button', { name: nome });

// estado de um item da lista de regras, pelo texto: "Atendido", "Pendente" ou, no item de caracteres, "Não atendido" (RF-01 / CA-15)
const estado = (texto) => {
  const item = screen.getAllByRole('listitem').find((li) => li.textContent.includes(texto));
  if (!item) throw new Error(`item "${texto}" não encontrado`);
  if (item.textContent.includes('Não atendido')) return 'Não atendido';
  if (item.textContent.includes('Atendido')) return 'Atendido';
  if (item.textContent.includes('Pendente')) return 'Pendente';
  return undefined;
};

const MARIA = { nome: 'Maria Souza', email: 'maria@exemplo.com', senha: 'Tsugira#2026a', dataNascimento: '1990-05-10', aceite: true };

// a tela de login de mentira mostra o estado da navegação que o cadastro manda (RF-01 / CA-11)
function TelaDeLogin() {
  const { state } = useLocation();
  return (
    <>
      <h1>Tela de login</h1>
      <pre aria-label="Estado da navegação">{JSON.stringify(state ?? null)}</pre>
    </>
  );
}

// o AvisoDeSaida usa useBlocker, que só funciona com roteador de dados: createMemoryRouter + RouterProvider (classes.md, Modal).
// A tela anterior ("/") fica no histórico para o "Cancelar" (navigate(-1)); com `direto`, o cadastro é a primeira entrada
// (aberto em aba nova: location.key === 'default') e o "Cancelar" vai para "/".
let roteador;
function renderizar({ direto = false } = {}) {
  roteador = createMemoryRouter(
    [
      {
        element: (
          <SessaoProvider>
            <Outlet />
          </SessaoProvider>
        ),
        children: [
          { path: '/', element: <h1>Tela anterior</h1> },
          { path: '/cadastro', element: <CadastroCidadaoPage /> },
          { path: '/cadastro/organizacao', element: <h1>Tela do cadastro de organização</h1> },
          { path: '/entrar', element: <TelaDeLogin /> },
        ],
      },
    ],
    direto ? { initialEntries: ['/cadastro'] } : { initialEntries: ['/', '/cadastro'], initialIndex: 1 },
  );
  return render(<RouterProvider router={roteador} />);
}

const estadoDaNavegacao = () => JSON.parse(screen.getByLabelText('Estado da navegação').textContent);
const ESTADO_DEPOIS_DO_CADASTRO = { mensagem: 'Conta criada. Entre para continuar.', email: 'maria@exemplo.com' };

// "Confirmar senha" recebe a mesma senha, salvo quando o teste passa confirmacao
// a data aaaa-mm-dd é digitada em "Dia", "Mês" e "Ano", sem zero à esquerda (1990-05-10 vira 10, 5 e 1990); dia, mes e ano
// passados pelo teste valem no lugar dela
async function preencher(user, dados) {
  const { nome, email, senha, dataNascimento, aceite } = { ...MARIA, ...dados };
  const confirmacao = 'confirmacao' in dados ? dados.confirmacao : senha;
  const [a, m, d] = dataNascimento ? dataNascimento.split('-') : ['', '', ''];
  const dia = 'dia' in dados ? dados.dia : d && String(Number(d));
  const mes = 'mes' in dados ? dados.mes : m && String(Number(m));
  const ano = 'ano' in dados ? dados.ano : a;
  if (nome) await user.type(campo.nome(), nome);
  if (email) await user.type(campo.email(), email);
  if (senha) await user.type(campo.senha(), senha);
  if (confirmacao) await user.type(campo.confirmacao(), confirmacao);
  if (dia) await user.type(campo.dia(), dia);
  if (mes) await user.type(campo.mes(), mes);
  if (ano) await user.type(campo.ano(), ano);
  if (aceite) await user.click(campo.aceite());
}

async function preencherEEnviar(user, dados) {
  await preencher(user, dados);
  await user.click(campo.enviar());
}

// user.type trata { e [ como teclas especiais: dobrados, viram o próprio caractere
const literal = (texto) => texto.replace(/[{[]/g, '$&$&');

// `b` vem depois de `a` na ordem do documento (o que aparece abaixo, no fluxo da página)
const depois = (a, b) => Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);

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

beforeEach(() => {
  vi.resetAllMocks();
  medidor.notas = {};
  medidor.avisos = {};
  medidor.chamadas = [];
  usuarioService.buscarEu.mockRejectedValue(erroApi(401, 'Sessão inválida.'));
  authService.consultarVazamento.mockResolvedValue({ vazada: false });
});

describe('CadastroCidadaoPage', () => {
  it('RF-01 / CA-1, CA-11, CA-12, CA-13: cadastro válido envia só os dados do formulário, com a data montada e sem a confirmação, e vai ao login com a mensagem e o e-mail', async () => {
    usuarioService.cadastrarCidadao.mockResolvedValue({ id: 1, nome: 'Maria Souza', email: 'maria@exemplo.com', perfil: 'CIDADAO', ativo: true });
    const user = userEvent.setup();
    renderizar();

    await preencherEEnviar(user, {});

    expect(await screen.findByRole('heading', { name: 'Tela de login' })).toBeInTheDocument();
    expect(estadoDaNavegacao()).toEqual(ESTADO_DEPOIS_DO_CADASTRO);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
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

  // PR 4 (decisão (b)): o nome é conferido e enviado sem os espaços das pontas
  it('RF-01 / CA-21, RS-17: nome "  M  " (1 caractere depois de aparado) mostra "O nome deve ter de 2 a 120 caracteres." no campo e não chama a API', async () => {
    const user = userEvent.setup();
    renderizar();

    await preencherEEnviar(user, { nome: '  M  ' });

    await waitFor(() => expect(campo.nome()).toHaveAccessibleDescription(contem('O nome deve ter de 2 a 120 caracteres.')));
    expect(usuarioService.cadastrarCidadao).not.toHaveBeenCalled();
  });

  it('RF-01 / CA-21: nome "  Maria Souza  " é enviado aparado, como "Maria Souza"', async () => {
    usuarioService.cadastrarCidadao.mockResolvedValue({ id: 3, nome: 'Maria Souza', email: 'maria@exemplo.com', perfil: 'CIDADAO', ativo: true });
    const user = userEvent.setup();
    renderizar();

    await preencherEEnviar(user, { nome: '  Maria Souza  ' });

    await waitFor(() => expect(usuarioService.cadastrarCidadao).toHaveBeenCalledOnce());
    expect(usuarioService.cadastrarCidadao.mock.calls[0][0].nome).toBe('Maria Souza');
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

  it('RS-31: o aviso de privacidade lista só nome, e-mail e data de nascimento, sem a senha nem a consulta de vazamento (RF-01 / CA-6)', () => {
    renderizar();

    // o texto exato, com "Meus dados" entre aspas simples ou duplas
    const aviso = screen.getByText((_conteudo, elemento) => elemento.tagName === 'P' && elemento.textContent.includes('Para criar sua conta'));
    const texto = aviso.textContent.replace(/\s+/g, ' ').trim();
    expect(texto.replace(/'Meus dados'/, '"Meus dados"')).toBe(AVISO_PRIVACIDADE);
    expect(texto).not.toMatch(/sua senha/i);
    expect(texto).not.toMatch(/protegida/i);
    expect(texto).not.toMatch(/vazamento/i);
  });

  // o texto do aviso, em frases, na ordem da tela
  const frasesDoAviso = () => {
    const aviso = screen.getByText((_conteudo, elemento) => elemento.tagName === 'P' && elemento.textContent.includes('Para criar sua conta'));
    return aviso.textContent.replace(/\s+/g, ' ').trim().split(/(?<=\.) /);
  };

  it('RF-01 / CA-6, RS-31: o aviso de privacidade diz para que o e-mail é usado, logo depois da primeira frase', () => {
    renderizar();

    const frases = frasesDoAviso();
    expect(frases).toContain(FRASE_DO_EMAIL);
    expect(frases[frases.indexOf(FRASE_DO_EMAIL) - 1]).toMatch(/^Para criar sua conta/);
  });

  it('RF-01 / CA-22, RS-31: o aviso de privacidade diz, uma única vez e logo depois da frase do e-mail, onde os dados ficam e quem envia o e-mail', () => {
    renderizar();

    const frases = frasesDoAviso();
    expect(frases.filter((frase) => frase === FRASE_DOS_SERVIDORES)).toHaveLength(1);
    expect(frases[frases.indexOf(FRASE_DOS_SERVIDORES) - 1]).toBe(FRASE_DO_EMAIL);
    expect(document.body.textContent.split(FRASE_DOS_SERVIDORES)).toHaveLength(2);
    const texto = frases.join(' ');
    expect(texto).not.toMatch(/sua senha/i);
    expect(texto).not.toMatch(/protegida/i);
    expect(texto).not.toMatch(/vazamento/i);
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
    expect(estado('Só letras sem acento, números e símbolos, sem espaços')).toBe('Atendido');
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

  it('RF-01 / CA-9: o campo "Senha" não tem dica em texto (a lista de regras faz esse papel) e a tela não cita o limite de 72', () => {
    renderizar();

    expect(screen.queryByText(DICA_ANTIGA)).not.toBeInTheDocument();
    expect(campo.senha()).not.toHaveAccessibleDescription(/.+/);
    expect(screen.queryByText(/72/)).not.toBeInTheDocument();
  });

  it.each(['digitada', 'colada'])(
    'RS-02, RF-01 / CA-9: senha acima de 72 caracteres mostra o aviso na hora e bloqueia o envio, digitada ou colada, sem cortar o texto (%s)',
    async (modo) => {
      const user = userEvent.setup();
      renderizar();
      await preencher(user, { senha: '', confirmacao: '' });

      if (modo === 'digitada') {
        await user.type(campo.senha(), SENHA_73);
      } else {
        await user.click(campo.senha());
        await user.paste(SENHA_73);
      }

      expect(campo.senha()).toHaveValue(SENHA_73);
      expect(campo.senha()).not.toHaveAttribute('maxlength');
      expect(campo.senha()).toHaveAccessibleDescription(contem(MAXIMO));
      expect(screen.getByText(MAXIMO).closest('[aria-live="polite"]')).not.toBeNull();
      expect(campo.senha()).not.toHaveAttribute('aria-invalid');

      await user.type(campo.confirmacao(), SENHA_73);
      await user.click(campo.enviar());

      await waitFor(() => expect(campo.senha()).toHaveAttribute('aria-invalid', 'true'));
      expect(campo.senha()).toHaveAccessibleDescription(contem(MAXIMO));
      expect(campo.senha()).toHaveValue(SENHA_73);
      expect(usuarioService.cadastrarCidadao).not.toHaveBeenCalled();
    },
  );

  it('RF-01 / CA-9: com 72 caracteres, o aviso não aparece; apagando de 73 para 72, o aviso some', async () => {
    const user = userEvent.setup();
    renderizar();

    await user.type(campo.senha(), SENHA_73.slice(0, 72));
    expect(screen.queryByText(MAXIMO)).not.toBeInTheDocument();

    await user.type(campo.senha(), 'b');
    expect(campo.senha()).toHaveAccessibleDescription(contem(MAXIMO));

    await user.keyboard('{Backspace}');

    expect(campo.senha()).toHaveValue(SENHA_73.slice(0, 72));
    expect(screen.queryByText(MAXIMO)).not.toBeInTheDocument();
  });

  it('RF-01 / CA-9, CA-16: com caractere não aceito e mais de 72 caracteres, vale a mensagem do caractere', async () => {
    const user = userEvent.setup();
    renderizar();

    await user.click(campo.senha());
    await user.paste(SENHA_73 + 'á');

    expect(campo.senha()).toHaveAccessibleDescription(contem(ACENTOS));
    expect(screen.queryByText(MAXIMO)).not.toBeInTheDocument();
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
      // colar em "Confirmar senha" é bloqueado (RNF-09 / CA-5): a confirmação é digitada
      await user.clear(campo.confirmacao());
      await user.type(campo.confirmacao(), literal(senha));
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

  // 4ª rodada do portão (RNF-10 / CA-13): passar por "Confirmar senha" sem digitar não liga a conferência
  it('RF-01 / CA-12: focar "Confirmar senha" e sair sem digitar, depois digitar a senha e voltar à confirmação digitando "T", não mostra mensagem', async () => {
    const user = userEvent.setup();
    renderizar();

    await user.click(campo.confirmacao());
    await user.click(campo.nome());
    await user.type(campo.senha(), 'Tsugira#2026a');
    await user.type(campo.confirmacao(), 'T');

    expect(screen.queryByText(AINDA_DIFERENTES)).not.toBeInTheDocument();
    expect(screen.queryByText(IGUAIS)).not.toBeInTheDocument();
    expect(campo.confirmacao()).not.toHaveAccessibleDescription(/.+/);

    // saindo agora, com valor, a conferência liga
    await user.click(campo.nome());

    expect(await screen.findByText(AINDA_DIFERENTES)).toBeInTheDocument();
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

  it('RS-46, RNF-09 / CA-5: no cadastro, colar funciona em Senha e não em Confirmar senha', async () => {
    const user = userEvent.setup();
    renderizar();

    await user.click(campo.senha());
    await user.paste('Tsugira#2026a');

    expect(campo.senha()).toHaveValue('Tsugira#2026a');
    expect(screen.queryByText(AVISO_COLAR)).not.toBeInTheDocument();

    await user.click(campo.confirmacao());
    await user.paste('Tsugira#2026a');

    expect(campo.confirmacao()).toHaveValue('');
    expect(await screen.findByText(AVISO_COLAR)).toBeInTheDocument();
    expect(screen.getByText(AVISO_COLAR).closest('[aria-live="polite"]')).not.toBeNull();
    expect(fireEvent.paste(campo.confirmacao())).toBe(false);
    expect(fireEvent.paste(campo.senha())).toBe(true);

    // digitando, o aviso de colar sai e a conferência segue
    await user.type(campo.confirmacao(), 'Tsugira#2026a');

    expect(screen.queryByText(AVISO_COLAR)).not.toBeInTheDocument();
    expect(await screen.findByText(IGUAIS)).toBeInTheDocument();
  });

  it('RNF-09 / CA-5, RS-46: "Senha" e "Confirmar senha" não deixam copiar nem recortar', async () => {
    const user = userEvent.setup();
    renderizar();
    await user.type(campo.senha(), 'Tsugira#2026a');
    await user.type(campo.confirmacao(), 'Tsugira#2026a');

    for (const elemento of [campo.senha(), campo.confirmacao()]) {
      expect(fireEvent.copy(elemento)).toBe(false);
      expect(fireEvent.cut(elemento)).toBe(false);
      expect(elemento).toHaveValue('Tsugira#2026a');
    }
  });

  it('RF-01 / CA-12: "As senhas são iguais." aparece como sucesso, com aparência diferente de "As senhas ainda não são iguais."', async () => {
    const user = userEvent.setup();
    renderizar();
    await user.type(campo.senha(), 'Tsugira#2026a');
    await user.type(campo.confirmacao(), 'Tsugira#2026b');
    const regiao = screen.getByText(AINDA_DIFERENTES).closest('[aria-live="polite"]');
    const classeDoAlerta = regiao.className;

    await user.keyboard('{Backspace}a');

    expect(await screen.findByText(IGUAIS)).toBeInTheDocument();
    expect(screen.getByText(IGUAIS).closest('[aria-live="polite"]')).toBe(regiao);
    expect(regiao.className).not.toBe(classeDoAlerta);
  });

  it('RF-01 / CA-18: o medidor recebe o nome e o e-mail do formulário como dados pessoais e recalcula quando eles mudam', async () => {
    medidor.notas = { 'Maria#2026': 4 };
    const user = userEvent.setup();
    renderizar();

    await user.type(campo.senha(), 'Maria#2026');
    expect(await screen.findByText('Força da senha: forte')).toBeInTheDocument();

    await user.type(campo.nome(), 'Maria Silva');

    expect(await screen.findByText('Força da senha: fraca')).toBeInTheDocument();
    expect(screen.getByText('Essa senha usa seu nome ou seu e-mail, que outras pessoas podem saber.')).toBeInTheDocument();
    expect(medidor.chamadas.at(-1)).toEqual(['Maria#2026', ['Maria Silva', 'Maria', 'Silva']]);

    await user.type(campo.email(), 'maria@exemplo.com');

    await waitFor(() =>
      expect(medidor.chamadas.at(-1)).toEqual(['Maria#2026', ['Maria Silva', 'Maria', 'Silva', 'maria@exemplo.com', 'maria']]),
    );
  });

  // RF-01 / CA-19, RS-46, RS-47 (PS-16): a consulta de senha vazada sai 500 ms depois da última alteração de "Senha" ou ao sair
  // dele, uma vez por senha. O useConsultaDeVazamento é comprovado por esta tela, sem teste próprio (testes (a) a (i) do RS-47).
  describe('senha vazada (RF-01 / CA-19, CA-20, RS-46, RS-47), com o relógio simulado', () => {
    const SENHA_73_NA_REGRA = 'Tsugira#2026a' + 'b'.repeat(60);
    const MOTIVO_COMUM = 'Essa senha está entre as mais usadas e é fácil de adivinhar.';
    const CRIADA = { id: 1, nome: 'Maria Souza', email: 'maria@exemplo.com', perfil: 'CIDADAO', ativo: true };
    let user;

    // O medidor é carregado com o relógio de verdade (o import() dos pacotes simulados) e só então o relógio passa a ser
    // simulado. A Testing Library só reconhece o relógio simulado pelo global `jest`: sem ele, cada ação do user-event espera
    // para sempre um setTimeout(0) que ninguém avança. Com o atraso padrão (0), digitar não faz o relógio andar.
    async function montar() {
      const tela = renderizar();
      await act(() => vi.dynamicImportSettled());
      vi.useFakeTimers({ shouldClearNativeTimers: true });
      globalThis.jest = { advanceTimersByTime: (ms) => vi.advanceTimersByTime(ms) };
      user = userEvent.setup({ advanceTimers: (ms) => vi.advanceTimersByTime(ms) });
      return tela;
    }

    afterEach(() => {
      delete globalThis.jest;
      vi.useRealTimers();
    });

    // passa o tempo e deixa as respostas já resolvidas chegarem à tela
    const avancar = (ms) =>
      act(async () => {
        vi.advanceTimersByTime(ms);
      });
    const responder = (pendente, resposta) => act(async () => pendente.resolve(resposta));
    // digita tecla a tecla, com `intervalo` ms entre uma e outra e nenhum depois da última
    async function digitarDevagar(texto, intervalo) {
      for (const [posicao, tecla] of [...texto].entries()) {
        if (posicao > 0) await avancar(intervalo);
        await user.type(campo.senha(), tecla);
      }
    }
    const consultas = () => authService.consultarVazamento.mock.calls.map(([dados]) => dados);
    const balao = () => screen.queryByText(AVISO_VAZADA);

    it.each([
      ['Tsugira#2026a', 'dentro da regra'],
      ['Senha123@x', 'dentro da regra, digitada e parada'],
    ])('RS-47: 500 ms depois de parar de digitar, a senha dentro da regra é consultada; fora da regra, não (RF-01 / CA-19: %s, %s)', async (senha) => {
      await montar();

      await user.type(campo.senha(), senha);
      await avancar(499);
      expect(authService.consultarVazamento).not.toHaveBeenCalled();

      await avancar(1);
      // só a senha no corpo: nada de nome nem e-mail
      expect(consultas()).toEqual([{ senha }]);
    });

    it.each([
      ['abcdefg1', 'item pendente'],
      [SENHA_73_NA_REGRA, 'Tsugira#2026a seguida de 60 b, 73 caracteres'],
      ['Tsugirá#2026a', 'caractere fora do conjunto'],
    ])('RS-47: 500 ms depois de parar de digitar, a senha dentro da regra é consultada; fora da regra, não (RF-01 / CA-19: fora da regra, %#: %s)', async (senha) => {
      await montar();

      await user.click(campo.senha());
      await user.paste(senha);
      await avancar(500);
      await user.tab();
      await avancar(500);

      expect(authService.consultarVazamento).not.toHaveBeenCalled();
      expect(balao()).not.toBeInTheDocument();
    });

    it.each([
      ['Tsugira#2026abc', 300],
      ['Senha123@x', 200],
    ])('RS-47: enquanto a pessoa digita sem pausa, nada é consultado (RF-01 / CA-19: %s com %i ms entre as teclas)', async (senha, intervalo) => {
      await montar();

      // passa por senhas que já cumprem a regra (Tsugira#2026a, Tsugira#2026ab; Senha123@) sem consultar nenhuma
      await digitarDevagar(senha, intervalo);
      expect(authService.consultarVazamento).not.toHaveBeenCalled();
      await avancar(499);
      expect(authService.consultarVazamento).not.toHaveBeenCalled();

      await avancar(1);
      expect(consultas()).toEqual([{ senha }]);
    });

    it.each([
      ['Tsugira#2026a', 200],
      ['Senha123@x', 100],
    ])('RS-47: sair do campo consulta a senha ainda não consultada, sem esperar a pausa (RF-01 / CA-19: %s, saindo %i ms depois da última tecla)', async (senha, espera) => {
      await montar();
      await user.type(campo.senha(), senha);
      await avancar(espera);
      expect(authService.consultarVazamento).not.toHaveBeenCalled();

      await user.tab();
      expect(consultas()).toEqual([{ senha }]);

      // o fim da contagem não consulta de novo
      await avancar(500);
      expect(consultas()).toEqual([{ senha }]);

      // voltar ao campo e sair de novo sem mudar a senha também não
      await user.click(campo.senha());
      await user.tab();
      await avancar(500);
      expect(consultas()).toEqual([{ senha }]);
    });

    it('RS-47: a mesma senha não é consultada duas vezes enquanto a tela está aberta (RF-01 / CA-19: Senha123@x e Senha123@)', async () => {
      const respostaDeA = adiada();
      authService.consultarVazamento.mockReturnValueOnce(respostaDeA.promise);
      await montar();

      // A, consultada na pausa
      await user.type(campo.senha(), 'Senha123@x');
      await avancar(500);
      expect(consultas()).toEqual([{ senha: 'Senha123@x' }]);

      // com a consulta de A ainda sem resposta, sair do campo não consulta
      await user.tab();
      await avancar(500);
      expect(authService.consultarVazamento).toHaveBeenCalledOnce();

      // A é vazada; com a resposta, voltar e sair do campo também não consulta
      await responder(respostaDeA, { vazada: true });
      expect(balao()).toBeInTheDocument();
      await user.click(campo.senha());
      await user.tab();
      await avancar(500);
      expect(authService.consultarVazamento).toHaveBeenCalledOnce();

      // apagar o x e digitá-lo de novo em menos de 500 ms: nenhuma consulta, e o balão volta assim que o campo tem A
      await user.type(campo.senha(), '{Backspace}');
      expect(balao()).not.toBeInTheDocument();
      await avancar(200);
      await user.type(campo.senha(), 'x');
      expect(balao()).toBeInTheDocument();
      await avancar(500);
      expect(authService.consultarVazamento).toHaveBeenCalledOnce();

      // B (Senha123@), com a pausa, é consultada uma vez
      await user.type(campo.senha(), '{Backspace}');
      await avancar(500);
      expect(consultas()).toEqual([{ senha: 'Senha123@x' }, { senha: 'Senha123@' }]);
      expect(balao()).not.toBeInTheDocument();

      // de volta a A, com pausa e saída do campo: nenhuma consulta, e o balão de A volta do resultado guardado
      await user.type(campo.senha(), 'x');
      expect(balao()).toBeInTheDocument();
      await avancar(500);
      await user.tab();
      await avancar(500);
      expect(authService.consultarVazamento).toHaveBeenCalledTimes(2);
      expect(balao()).toBeInTheDocument();
    });

    describe('RS-47: depois de falha, a mesma senha é consultada de novo uma única vez (RF-01 / CA-19, PS-17)', () => {
      const A = 'Tsugira#2026a';
      const foraDoAr = () => erroApi(503, INDISPONIVEL);
      const semRede = () => erroApi(0, MSG_REDE);
      // nova pausa com A: apaga e redigita o último caractere em menos de 500 ms e para
      async function novaPausaComA() {
        await user.type(campo.senha(), '{Backspace}a');
        await avancar(500);
      }
      async function novaSaidaComA() {
        await user.click(campo.senha());
        await user.tab();
        await avancar(500);
      }
      const nenhumaMensagem = () => {
        expect(balao()).not.toBeInTheDocument();
        expect(screen.queryByText(INDISPONIVEL)).not.toBeInTheDocument();
        expect(screen.queryByText(MSG_REDE)).not.toBeInTheDocument();
        expect(screen.queryByRole('alert')).not.toBeInTheDocument();
      };

      it.each([
        ['1ª na pausa com 503, 2ª ao sair do campo, também com 503', foraDoAr, 'saida'],
        ['1ª na pausa com 503, 2ª na nova pausa, também com 503', foraDoAr, 'pausa'],
        ['1ª na pausa com erro de rede, 2ª ao sair do campo, com 503', semRede, 'saida'],
      ])('RS-47: depois de falha, a mesma senha é consultada de novo uma única vez (RF-01 / CA-19: %s)', async (_caso, primeiraFalha, via) => {
        authService.consultarVazamento.mockRejectedValueOnce(primeiraFalha()).mockRejectedValueOnce(foraDoAr());
        await montar();

        // 1ª consulta de A, na pausa, falha: nenhum aviso
        await user.type(campo.senha(), A);
        await avancar(500);
        expect(consultas()).toEqual([{ senha: A }]);
        nenhumaMensagem();

        // a nova tentativa: na hora, ao sair do campo, ou na próxima pausa
        if (via === 'saida') {
          await user.tab();
        } else {
          await novaPausaComA();
        }
        expect(consultas()).toEqual([{ senha: A }, { senha: A }]);
        await avancar(0);
        nenhumaMensagem();

        // depois da 2ª falha, nem nova pausa nem nova saída do campo geram a 3ª
        await novaPausaComA();
        await novaSaidaComA();
        expect(authService.consultarVazamento).toHaveBeenCalledTimes(2);
        nenhumaMensagem();

        // outra senha (B) é consultada
        await user.type(campo.senha(), 'b');
        await avancar(500);
        expect(consultas()).toEqual([{ senha: A }, { senha: A }, { senha: `${A}b` }]);
      });

      it('RS-47: depois de falha, a mesma senha é consultada de novo uma única vez (RF-01 / CA-19: 1ª com 503, 2ª responde vazada)', async () => {
        authService.consultarVazamento.mockRejectedValueOnce(foraDoAr()).mockResolvedValueOnce({ vazada: true });
        await montar();

        await user.type(campo.senha(), A);
        await avancar(500);
        expect(consultas()).toEqual([{ senha: A }]);
        nenhumaMensagem();

        // a 2ª, ao sair do campo, responde vazada: o balão de A aparece
        await user.tab();
        await avancar(0);
        expect(consultas()).toEqual([{ senha: A }, { senha: A }]);
        expect(balao()).toBeInTheDocument();
        expect(screen.queryByText(INDISPONIVEL)).not.toBeInTheDocument();

        // com o resultado guardado, nova pausa ou nova saída do campo com A não chamam, e o balão continua
        await novaPausaComA();
        await novaSaidaComA();
        expect(authService.consultarVazamento).toHaveBeenCalledTimes(2);
        expect(balao()).toBeInTheDocument();
      });
    });

    it('RS-47: mudar a senha tira o aviso, e a resposta de uma senha anterior não muda a tela (RF-01 / CA-19)', async () => {
      const [respostaDeB, respostaDeC, respostaDeD, respostaDeE] = [adiada(), adiada(), adiada(), adiada()];
      authService.consultarVazamento
        .mockResolvedValueOnce({ vazada: true })
        .mockReturnValueOnce(respostaDeB.promise)
        .mockReturnValueOnce(respostaDeC.promise)
        .mockReturnValueOnce(respostaDeD.promise)
        .mockReturnValueOnce(respostaDeE.promise);
      const tela = await montar();

      // A é vazada: o balão aparece; digitar o tira na hora
      await user.type(campo.senha(), 'Tsugira#2026a');
      await avancar(500);
      expect(balao()).toBeInTheDocument();
      await user.type(campo.senha(), 'b');
      expect(balao()).not.toBeInTheDocument();

      // a resposta "vazada" de B chega com C no campo: nada aparece para C
      await avancar(500);
      await user.type(campo.senha(), 'c');
      await responder(respostaDeB, { vazada: true });
      expect(campo.senha()).toHaveValue('Tsugira#2026abc');
      expect(balao()).not.toBeInTheDocument();

      // respostas fora de ordem: a de D chega antes da de C, e o balão vale para D, que está no campo
      await avancar(500);
      await user.type(campo.senha(), 'd');
      await avancar(500);
      expect(consultas()).toEqual([{ senha: 'Tsugira#2026a' }, { senha: 'Tsugira#2026ab' }, { senha: 'Tsugira#2026abc' }, { senha: 'Tsugira#2026abcd' }]);
      await responder(respostaDeD, { vazada: true });
      expect(balao()).toBeInTheDocument();
      await responder(respostaDeC, { vazada: true });
      expect(campo.senha()).toHaveValue('Tsugira#2026abcd');
      expect(balao()).toBeInTheDocument();

      // voltando a C e a B, cujas respostas chegaram depois, o balão aparece sem nova consulta
      await user.type(campo.senha(), '{Backspace}');
      expect(balao()).toBeInTheDocument();
      await user.type(campo.senha(), '{Backspace}');
      expect(balao()).toBeInTheDocument();
      await avancar(500);
      await user.tab();
      expect(authService.consultarVazamento).toHaveBeenCalledTimes(4);

      // desmontar a tela com a consulta de E pendente e a contagem de F correndo: nada é consultado nem dá erro
      await user.type(campo.senha(), 'e');
      await avancar(500);
      expect(authService.consultarVazamento).toHaveBeenCalledTimes(5);
      await user.type(campo.senha(), 'f');
      const erroNoConsole = vi.spyOn(console, 'error');
      tela.unmount();
      await avancar(1000);
      await responder(respostaDeE, { vazada: true });

      expect(authService.consultarVazamento).toHaveBeenCalledTimes(5);
      expect(erroNoConsole).not.toHaveBeenCalled();
      expect(tela.container).toBeEmptyDOMElement();
      erroNoConsole.mockRestore();
    });

    it('RS-47: com o aviso de senha vazada, o cadastro continua com a mesma senha (RF-01 / CA-19, CA-20)', async () => {
      const resposta = adiada();
      authService.consultarVazamento.mockReturnValueOnce(resposta.promise);
      usuarioService.cadastrarCidadao.mockResolvedValue(CRIADA);
      medidor.avisos = { 'Tsugira#2026a': 'topTen' };
      await montar();

      // saindo de "Senha" para "Confirmar senha", a consulta sai na hora; antes da resposta, o motivo do medidor aparece
      await preencher(user, {});
      expect(consultas()).toEqual([{ senha: 'Tsugira#2026a' }]);
      expect(screen.getByText(MOTIVO_COMUM)).toBeInTheDocument();

      await responder(resposta, { vazada: true });

      // o balão, com o texto exato e o ícone, na região {id}-balao com aria-live="polite", ligada ao campo por aria-describedby
      const regiao = screen.getByText(AVISO_VAZADA).closest('[aria-live="polite"]');
      expect(regiao).toHaveAttribute('id', 'senha-balao');
      expect(regiao).toHaveTextContent(AVISO_VAZADA);
      expect(regiao.querySelector('svg[aria-hidden="true"]')).not.toBeNull();
      expect(campo.senha().getAttribute('aria-describedby').split(' ')).toContain('senha-balao');
      expect(campo.senha()).toHaveAccessibleDescription(contem(AVISO_VAZADA));
      expect(campo.senha()).not.toHaveAttribute('aria-invalid');
      // com o balão, o motivo do medidor some; a força continua
      expect(screen.queryByText(MOTIVO_COMUM)).not.toBeInTheDocument();
      expect(screen.getByText('Força da senha: fraca')).toBeInTheDocument();

      await user.click(campo.enviar());
      await act(async () => {});

      expect(await screen.findByRole('heading', { name: 'Tela de login' })).toBeInTheDocument();
      expect(estadoDaNavegacao()).toEqual(ESTADO_DEPOIS_DO_CADASTRO);
      expect(usuarioService.cadastrarCidadao).toHaveBeenCalledOnce();
      expect(usuarioService.cadastrarCidadao.mock.calls[0][0].senha).toBe('Tsugira#2026a');
    });

    it('RF-01 / CA-19, CA-20: o balão fica logo abaixo do campo "Senha", antes da lista de regras e do medidor, e o motivo não aparece', async () => {
      authService.consultarVazamento.mockResolvedValue({ vazada: true });
      medidor.avisos = { 'Tsugira#2026a': 'topTen' };
      await montar();

      await user.type(campo.senha(), 'Tsugira#2026a');
      await avancar(500);

      const balaoNaTela = screen.getByText(AVISO_VAZADA);
      expect(depois(campo.senha(), balaoNaTela)).toBe(true);
      expect(depois(balaoNaTela, screen.getAllByRole('listitem')[0])).toBe(true);
      expect(depois(balaoNaTela, screen.getByText('Força da senha: fraca'))).toBe(true);
      expect(depois(balaoNaTela, campo.confirmacao())).toBe(true);
      expect(screen.queryByText(MOTIVO_COMUM)).not.toBeInTheDocument();
    });

    it('RF-01 / CA-19: com a senha não encontrada pelo serviço (Tsugira#2026a), nenhum balão aparece', async () => {
      await montar();

      await user.type(campo.senha(), 'Tsugira#2026a');
      await avancar(500);

      expect(authService.consultarVazamento).toHaveBeenCalledOnce();
      expect(balao()).not.toBeInTheDocument();
      expect(document.querySelector('#senha-balao')).toBeEmptyDOMElement();
      expect(campo.senha()).not.toHaveAccessibleDescription(/.+/);
    });

    // com erro, a 1ª sai ao deixar "Senha" e a nova tentativa única (PS-17) na pausa: 2; sem resposta, a pendente não se repete: 1
    it.each([
      ['serviço fora do ar, 503', () => Promise.reject(erroApi(503, INDISPONIVEL)), 2],
      ['erro da API, 500', () => Promise.reject(erroApi(500, MSG_INESPERADO)), 2],
      ['erro de rede', () => Promise.reject(erroApi(0, MSG_REDE)), 2],
      ['sem resposta', () => new Promise(() => {}), 1],
    ])('RS-47: sem resposta ou com erro da consulta, nenhum aviso aparece e o cadastro segue (RF-01 / CA-19: %s)', async (_caso, resposta, chamadas) => {
      authService.consultarVazamento.mockImplementation(resposta);
      usuarioService.cadastrarCidadao.mockResolvedValue(CRIADA);
      await montar();

      await preencher(user, {});
      await avancar(500);

      expect(authService.consultarVazamento).toHaveBeenCalledTimes(chamadas);
      consultas().forEach((dados) => expect(dados).toEqual({ senha: 'Tsugira#2026a' }));

      // nenhum aviso nem mensagem de erro junto ao campo
      expect(balao()).not.toBeInTheDocument();
      expect(campo.senha()).not.toHaveAccessibleDescription(/.+/);
      expect(campo.senha()).not.toHaveAttribute('aria-invalid');
      [INDISPONIVEL, MSG_INESPERADO, MSG_REDE].forEach((mensagem) => expect(screen.queryByText(mensagem)).not.toBeInTheDocument());
      expect(screen.queryByRole('alert')).not.toBeInTheDocument();

      await user.click(campo.enviar());
      await act(async () => {});

      expect(await screen.findByRole('heading', { name: 'Tela de login' })).toBeInTheDocument();
      expect(estadoDaNavegacao()).toEqual(ESTADO_DEPOIS_DO_CADASTRO);
      expect(usuarioService.cadastrarCidadao).toHaveBeenCalledOnce();
    });

    it('RS-47: as senhas consultadas ficam só na memória da tela (RS-46)', async () => {
      const setItem = vi.spyOn(Storage.prototype, 'setItem');
      const tela = await montar();
      const metodos = ['log', 'info', 'warn', 'error', 'debug'];
      const consoleEspiado = metodos.map((metodo) => vi.spyOn(console, metodo));

      await user.type(campo.senha(), 'Tsugira#2026a');
      await avancar(500);
      await user.type(campo.senha(), 'b');
      await avancar(500);
      expect(consultas()).toEqual([{ senha: 'Tsugira#2026a' }, { senha: 'Tsugira#2026ab' }]);

      expect(setItem).not.toHaveBeenCalled();
      expect(localStorage.length).toBe(0);
      expect(sessionStorage.length).toBe(0);
      expect(window.location.href).not.toContain('Tsugira');
      consoleEspiado.forEach((espiao, posicao) => expect(espiao, `console.${metodos[posicao]}`).not.toHaveBeenCalled());
      consoleEspiado.forEach((espiao) => espiao.mockRestore());
      setItem.mockRestore();

      // o mapa morre com a tela: montada de novo, a mesma senha é consultada outra vez
      tela.unmount();
      await act(async () => {
        renderizar();
      });
      await user.type(campo.senha(), 'Tsugira#2026a');
      await avancar(500);
      expect(consultas()).toEqual([{ senha: 'Tsugira#2026a' }, { senha: 'Tsugira#2026ab' }, { senha: 'Tsugira#2026a' }]);
    });

    it('RS-46: digitar a senha no cadastro só chama a consulta do RS-47, depois da pausa', async () => {
      const fetch = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('{}'));
      try {
        await montar();
        const chamadasDaSessao = usuarioService.buscarEu.mock.calls.length;

        await user.type(campo.senha(), 'Tsugirá 2026!');
        await user.clear(campo.senha());
        await digitarDevagar('Tsugira#2026a', 300);

        // digitando com menos de 500 ms entre as teclas, nenhuma chamada
        expect(authService.consultarVazamento).not.toHaveBeenCalled();

        // depois da pausa, só a consulta do RS-47, à própria API
        await avancar(500);
        expect(consultas()).toEqual([{ senha: 'Tsugira#2026a' }]);

        // ao sair de "Senha" com outra senha dentro da regra, também só a consulta
        await user.type(campo.senha(), 'b');
        await user.tab();
        expect(consultas()).toEqual([{ senha: 'Tsugira#2026a' }, { senha: 'Tsugira#2026ab' }]);

        expect(fetch).not.toHaveBeenCalled();
        expect(usuarioService.cadastrarCidadao).not.toHaveBeenCalled();
        expect(usuarioService.buscarEu).toHaveBeenCalledTimes(chamadasDaSessao);
        expect(authService.entrar).not.toHaveBeenCalled();
        expect(authService.sair).not.toHaveBeenCalled();
      } finally {
        fetch.mockRestore();
      }
    });
  });

  // "Confirmar senha" é conferência da tela: o valor não vai para a API (RF-01 / CA-12, P-17)
  it('RS-30: o cadastro só pede nome, e-mail, senha (com a confirmação), data de nascimento e o aceite', () => {
    const { container } = renderizar();

    expect(campo.nome()).toBeInTheDocument();
    expect(campo.email()).toBeInTheDocument();
    expect(campo.senha()).toBeInTheDocument();
    expect(campo.confirmacao()).toBeInTheDocument();
    expect(campo.dia()).toBeInTheDocument();
    expect(campo.mes()).toBeInTheDocument();
    expect(campo.ano()).toBeInTheDocument();
    expect(campo.aceite()).toBeInTheDocument();
    // a data de nascimento ocupa três campos (RF-01 / CA-13)
    expect(container.querySelectorAll('input, select, textarea')).toHaveLength(8);
  });

  // Fase 7 (RNF-09, F7-17): no carregando o botão continua focável: aria-disabled="true" no lugar do atributo disabled
  it('RNF-09: carregando, o botão de envio fica com aria-disabled="true", sem o atributo disabled, enquanto espera a resposta', async () => {
    usuarioService.cadastrarCidadao.mockReturnValue(new Promise(() => {}));
    const user = userEvent.setup();
    renderizar();

    await preencherEEnviar(user, {});

    await waitFor(() => expect(campo.enviar()).toHaveAttribute('aria-disabled', 'true'));
    expect(campo.enviar()).not.toHaveAttribute('disabled');
  });

  // Fase 7 (RF-01 / CA-24): o 500 deixou de mostrar a mensagem da API; o aviso "Não sabemos se a conta foi criada." está no describe da Fase 7.
  // Um erro sem campo que não é 5xx continua com a mensagem devolvida pela API.
  it('erro inesperado: mostra a mensagem devolvida pela API', async () => {
    usuarioService.cadastrarCidadao.mockRejectedValue(erroApi(404, 'Recurso não encontrado.'));
    const user = userEvent.setup();
    renderizar();

    await preencherEEnviar(user, {});

    expect(await screen.findByText('Recurso não encontrado.')).toBeInTheDocument();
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
    await user.type(campo.dia(), '10');
    await user.type(campo.mes(), '5');
    await user.type(campo.ano(), '1990');
    await user.click(campo.aceite());

    await user.dblClick(campo.enviar());

    await waitFor(() => expect(campo.enviar()).toHaveAttribute('aria-busy', 'true'));
    // Fase 7 (RNF-09, F7-17): focável no carregando; o clique repetido continua recusado
    expect(campo.enviar()).toHaveAttribute('aria-disabled', 'true');
    expect(campo.enviar()).not.toHaveAttribute('disabled');
    await user.click(campo.enviar());
    expect(usuarioService.cadastrarCidadao).toHaveBeenCalledOnce();

    rejeitar(erroApi(409, 'Este e-mail já está cadastrado.'));

    expect(await screen.findByText('Este e-mail já está cadastrado.')).toBeInTheDocument();
    expect(campo.enviar()).toBeEnabled();
    expect(campo.enviar()).not.toHaveAttribute('aria-busy');
    expect(usuarioService.cadastrarCidadao).toHaveBeenCalledOnce();
  });

  it('RNF-09 / CA-3: todos os campos são obrigatórios, com "(obrigatório)" no rótulo e aria-required', () => {
    renderizar();

    for (const obter of [campo.nome, campo.email, campo.senha, campo.confirmacao, campo.aceite]) {
      expect(obter()).toHaveAttribute('aria-required', 'true');
      expect(obter().labels[0]).toHaveTextContent('(obrigatório)');
    }
    // a data: a legenda leva "(obrigatório)" e cada um dos três campos, aria-required
    expect(campo.data().querySelector('legend')).toHaveTextContent('(obrigatório)');
    for (const obter of [campo.dia, campo.mes, campo.ano]) expect(obter()).toHaveAttribute('aria-required', 'true');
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
      expect(campo.dia()).toHaveAccessibleDescription(contem(MSG_IDADE));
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

  // Fase 7 (RF-02 / CA-9, F7-23; Lei 810/1949, art. 3º): quem nasceu em 29/02 completa 18 anos em 1º/03 nos anos não bissextos.
  // Antes, este teste afirmava o aceite em 2026-02-28 (a soma de anos da plataforma); o contrato mudou a regra.
  describe('quem nasceu em 2008-02-29 (RF-02 / CA-9)', () => {
    afterEach(() => vi.useRealTimers());
    const hoje = (mes, dia) => {
      vi.useFakeTimers({ toFake: ['Date'] });
      vi.setSystemTime(new Date(2026, mes - 1, dia, 12, 0, 0));
    };

    it('RF-02 / CA-9, RS-34: com o relógio em 2026-02-28, mostra a mensagem dos 18 anos e não chama a API', async () => {
      hoje(2, 28);
      const user = userEvent.setup();
      renderizar();

      usuarioService.cadastrarCidadao.mockReturnValue(new Promise(() => {}));
      await preencherEEnviar(user, { dataNascimento: '2008-02-29' });

      expect(usuarioService.cadastrarCidadao).not.toHaveBeenCalled();
      await waitFor(() => expect(campo.dia()).toHaveAccessibleDescription(contem(MSG_IDADE)));
    });

    it('RF-02 / CA-9, RS-34: com o relógio em 2026-03-01, nenhuma mensagem, e o cadastro é enviado', async () => {
      hoje(3, 1);
      usuarioService.cadastrarCidadao.mockResolvedValue({ id: 4, nome: 'Maria Souza', email: 'maria@exemplo.com', perfil: 'CIDADAO', ativo: true });
      const user = userEvent.setup();
      renderizar();

      await preencherEEnviar(user, { dataNascimento: '2008-02-29' });

      await waitFor(() => expect(usuarioService.cadastrarCidadao).toHaveBeenCalledOnce());
      expect(screen.queryByText(MSG_IDADE)).not.toBeInTheDocument();
    });
  });
});

// PR 4, base de usabilidade (UC-01, tabela "Na tela"; classes.md, "O que o PR 4 acrescentou")
describe('CadastroCidadaoPage, PR 4', () => {
  const DICA_DATA = 'Só para confirmar que você tem 18 anos ou mais.';
  const CRIADA = { id: 1, nome: 'Maria Souza', email: 'maria@exemplo.com', perfil: 'CIDADAO', ativo: true };
  const JANELA = /Sair sem salvar\?\s*O que você preencheu será perdido\./;

  // ajuste do usuário do PR 4 (RF-01 / CA-13; UC-01, diagrama 1): a mensagem da data aparece ao sair do grupo, pela mesma
  // validarData do envio; não a cada tecla; com ela na tela, some assim que a data fica válida
  describe('data validada ao sair do grupo (RF-01 / CA-13, ajuste do usuário)', () => {
    const MSG_SEM_DATA = 'Informe a data de nascimento.';
    const MSG_ANO = 'Informe o ano com 4 números, como 1990.';
    const MSG_DATA_INVALIDA = 'Informe uma data válida.';
    const MSG_DIA = 'Informe o dia.';
    const MSG_MES = 'Informe o mês.';
    const MSG_SO_ANO = 'Informe o ano.';
    const MENSAGENS_DA_DATA = [MSG_DIA, MSG_MES, MSG_SO_ANO, MSG_SEM_DATA, MSG_ANO, MSG_DATA_INVALIDA, MSG_IDADE];
    const semMensagemDaData = () => MENSAGENS_DA_DATA.forEach((mensagem) => expect(screen.queryByText(mensagem)).not.toBeInTheDocument());
    // sair do grupo: o foco vai para "Nome completo", fora dele
    const sairDoGrupo = (user) => user.click(campo.nome());

    it('RF-01 / CA-13: o grupo nunca tocado não mostra mensagem, mesmo passando pelos outros campos', async () => {
      const user = userEvent.setup();
      renderizar();

      await user.type(campo.nome(), 'Maria Souza');
      await user.type(campo.email(), 'maria@exemplo.com');
      await user.click(campo.aceite());

      semMensagemDaData();
    });

    // revisão de experiência: uma mensagem por parte vazia, com o destaque só nos campos vazios
    it('RF-01 / CA-13: ao sair do grupo com só "Mês" vazio, mostra "Informe o mês." junto à data, só "Mês" destacado, sem chamar a API', async () => {
      const user = userEvent.setup();
      renderizar();

      await user.type(campo.dia(), '10');
      await user.type(campo.ano(), '1990');
      await sairDoGrupo(user);

      await waitFor(() => expect(campo.dia()).toHaveAccessibleDescription(contem(MSG_MES)));
      expect(screen.getAllByText(MSG_MES)).toHaveLength(1);
      expect(campo.mes()).toHaveAttribute('aria-invalid', 'true');
      expect(campo.dia()).not.toHaveAttribute('aria-invalid');
      expect(campo.ano()).not.toHaveAttribute('aria-invalid');
      expect(usuarioService.cadastrarCidadao).not.toHaveBeenCalled();
    });

    it('RF-01 / CA-13: focar o grupo e sair sem digitar nada não mostra mensagem', async () => {
      const user = userEvent.setup();
      renderizar();

      await user.click(campo.dia());
      await user.tab();
      await sairDoGrupo(user);

      semMensagemDaData();
      for (const obter of [campo.dia, campo.mes, campo.ano]) expect(obter()).not.toHaveAttribute('aria-invalid');
    });

    it('RF-01 / CA-13: com só "Mês" e "Ano" vazios, sair mostra "Informe o mês e o ano."; digitando o mês 5, passa a "Informe o ano.", sem sair de novo', async () => {
      const user = userEvent.setup();
      renderizar();
      await user.type(campo.dia(), '10');
      await sairDoGrupo(user);
      await waitFor(() => expect(campo.dia()).toHaveAccessibleDescription(contem('Informe o mês e o ano.')));
      expect(campo.mes()).toHaveAttribute('aria-invalid', 'true');
      expect(campo.ano()).toHaveAttribute('aria-invalid', 'true');
      expect(campo.dia()).not.toHaveAttribute('aria-invalid');

      await user.type(campo.mes(), '5');

      await waitFor(() => expect(campo.dia()).toHaveAccessibleDescription(contem(MSG_SO_ANO)));
      expect(campo.dia()).not.toHaveAccessibleDescription(contem('Informe o mês e o ano.'));
      expect(campo.ano()).toHaveAttribute('aria-invalid', 'true');
      expect(campo.mes()).not.toHaveAttribute('aria-invalid');
    });

    it('RF-01 / CA-13: ano "90" e sair mostra a mensagem do ano; trocando para "1990" com a data ainda inválida, passa a "Informe uma data válida."; com a data válida, some', async () => {
      const user = userEvent.setup();
      renderizar();
      await user.type(campo.dia(), '31');
      await user.type(campo.mes(), '2');
      await user.type(campo.ano(), '90');
      await sairDoGrupo(user);
      await waitFor(() => expect(campo.dia()).toHaveAccessibleDescription(contem(MSG_ANO)));

      await user.type(campo.ano(), '{Backspace}{Backspace}1990');

      await waitFor(() => expect(campo.dia()).toHaveAccessibleDescription(contem(MSG_DATA_INVALIDA)));
      expect(screen.queryByText(MSG_ANO)).not.toBeInTheDocument();

      await user.clear(campo.dia());
      await user.type(campo.dia(), '28');

      semMensagemDaData();
      for (const obter of [campo.dia, campo.mes, campo.ano]) expect(obter()).not.toHaveAttribute('aria-invalid');
    });

    it('RF-01 / CA-13: não valida a cada tecla nem ao passar de um campo do grupo para outro; só ao sair do grupo', async () => {
      const user = userEvent.setup();
      renderizar();

      await user.type(campo.dia(), '31');
      await user.type(campo.mes(), '2');
      await user.click(campo.dia());
      await user.type(campo.ano(), '1990');

      semMensagemDaData();

      await sairDoGrupo(user);

      await waitFor(() => expect(campo.dia()).toHaveAccessibleDescription(contem(MSG_DATA_INVALIDA)));
    });

    it.each([
      ['ano "90"', MSG_ANO, { dia: '10', mes: '5', ano: '90' }],
      ['dia 31 e mês 2', MSG_DATA_INVALIDA, { dia: '31', mes: '2', ano: '1990' }],
      ['menor de 18 anos (2020)', MSG_IDADE, { dia: '10', mes: '5', ano: '2020' }],
    ])('RF-01 / CA-13, RF-02 / CA-6: ao sair do grupo com %s, mostra "%s"', async (_caso, mensagem, data) => {
      const user = userEvent.setup();
      renderizar();

      await user.type(campo.dia(), data.dia);
      await user.type(campo.mes(), data.mes);
      await user.type(campo.ano(), data.ano);
      await sairDoGrupo(user);

      await waitFor(() => expect(campo.dia()).toHaveAccessibleDescription(contem(mensagem)));
      expect(usuarioService.cadastrarCidadao).not.toHaveBeenCalled();
    });

    it('RF-01 / CA-13: ao sair do grupo com a data válida, nenhuma mensagem aparece', async () => {
      const user = userEvent.setup();
      renderizar();

      await user.type(campo.dia(), '10');
      await user.type(campo.mes(), '5');
      await user.type(campo.ano(), '1990');
      await sairDoGrupo(user);

      semMensagemDaData();
      expect(campo.dia()).not.toHaveAttribute('aria-invalid');
    });

    it('RF-01 / CA-13: com a mensagem na tela, ela some assim que a data fica válida, ainda dentro do grupo', async () => {
      const user = userEvent.setup();
      renderizar();
      await user.type(campo.dia(), '31');
      await user.type(campo.mes(), '2');
      await user.type(campo.ano(), '1990');
      await sairDoGrupo(user);
      await screen.findByText(MSG_DATA_INVALIDA);

      await user.clear(campo.dia());
      // recalculada a cada mudança: com o dia vazio, passa a "Informe o dia."
      expect(await screen.findByText(MSG_DIA)).toBeInTheDocument();
      expect(screen.queryByText(MSG_DATA_INVALIDA)).not.toBeInTheDocument();
      await user.type(campo.dia(), '28');

      semMensagemDaData();
      expect(campo.dia()).not.toHaveAttribute('aria-invalid');
      expect(campo.data()).toContainElement(document.activeElement);
    });

    it('RF-01 / CA-13: o envio com só o mês vazio mostra "Informe o mês.", com o foco em "Dia", e não chama a API', async () => {
      const user = userEvent.setup();
      renderizar();

      await preencherEEnviar(user, { dia: '10', mes: '', ano: '1990' });

      await waitFor(() => expect(campo.dia()).toHaveAccessibleDescription(contem(MSG_MES)));
      expect(campo.dia()).toHaveFocus();
      expect(usuarioService.cadastrarCidadao).not.toHaveBeenCalled();
    });

    it('RF-01 / CA-13: colar 07/12/2000 em "Dia" preenche os três campos e a API recebe 2000-12-07', async () => {
      usuarioService.cadastrarCidadao.mockResolvedValue({ id: 1, nome: 'Maria Souza', email: 'maria@exemplo.com', perfil: 'CIDADAO', ativo: true });
      const user = userEvent.setup();
      renderizar();
      await preencher(user, { dia: '', mes: '', ano: '' });

      await user.click(campo.dia());
      await user.paste('07/12/2000');

      expect(campo.dia()).toHaveValue('07');
      expect(campo.mes()).toHaveValue('12');
      expect(campo.ano()).toHaveValue('2000');

      await user.click(campo.enviar());

      await waitFor(() => expect(usuarioService.cadastrarCidadao).toHaveBeenCalledOnce());
      expect(usuarioService.cadastrarCidadao.mock.calls[0][0].dataNascimento).toBe('2000-12-07');
    });
  });

  // RNF-10 / CA-13 (revisão de experiência do PR 4): "Nome" e "E-mail" validados ao sair do campo com algo digitado, pela
  // mesma validarCadastro do envio; com a mensagem na tela, recalculada a cada mudança
  describe('validação ao sair do campo (RNF-10 / CA-13)', () => {
    const MSG_TAMANHO = 'O nome deve ter de 2 a 120 caracteres.';
    const MSG_EMAIL_INVALIDO = 'Informe um e-mail válido, só com letras sem acento, números e símbolos comuns.';

    it('RNF-10 / CA-13: com "A" em "Nome", ao sair do campo mostra "O nome deve ter de 2 a 120 caracteres."; digitando até "Ana", a mensagem some', async () => {
      const user = userEvent.setup();
      renderizar();
      await user.type(campo.nome(), 'A');

      await user.click(campo.email());

      await waitFor(() => expect(campo.nome()).toHaveAccessibleDescription(contem(MSG_TAMANHO)));
      // RNF-02: o leitor de tela lê "Erro:" antes da mensagem
      expect(campo.nome()).toHaveAccessibleDescription(contem(`Erro: ${MSG_TAMANHO}`));
      expect(campo.nome()).toHaveAttribute('aria-invalid', 'true');
      expect(campo.nome().closest('div').querySelector('#nome-erro svg[aria-hidden="true"]')).not.toBeNull();

      await user.type(campo.nome(), 'n');
      // "An" já é válido: a mensagem some na hora, sem sair de novo
      await waitFor(() => expect(screen.queryByText(MSG_TAMANHO)).not.toBeInTheDocument());
      await user.type(campo.nome(), 'a');

      expect(campo.nome()).toHaveValue('Ana');
      expect(campo.nome()).not.toHaveAttribute('aria-invalid');
      expect(usuarioService.cadastrarCidadao).not.toHaveBeenCalled();
    });

    it('RNF-10 / CA-13: com a mensagem de "Nome" na tela, apagar tudo a troca por "Informe o nome." (recalculada, não apagada)', async () => {
      const user = userEvent.setup();
      renderizar();
      await user.type(campo.nome(), 'A');
      await user.click(campo.email());
      await screen.findByText(MSG_TAMANHO);

      await user.clear(campo.nome());

      await waitFor(() => expect(campo.nome()).toHaveAccessibleDescription(contem('Informe o nome.')));
      expect(screen.queryByText(MSG_TAMANHO)).not.toBeInTheDocument();
    });

    it('RNF-10 / CA-13: e-mail "maria@" e sair mostra a mensagem do e-mail; completando "maria@exemplo.com", some', async () => {
      const user = userEvent.setup();
      renderizar();
      await user.type(campo.email(), 'maria@');

      await user.click(campo.nome());

      await waitFor(() => expect(campo.email()).toHaveAccessibleDescription(contem(MSG_EMAIL_INVALIDO)));

      await user.type(campo.email(), 'exemplo.com');

      await waitFor(() => expect(screen.queryByText(MSG_EMAIL_INVALIDO)).not.toBeInTheDocument());
      expect(campo.email()).not.toHaveAttribute('aria-invalid');
    });

    it('RNF-10 / CA-13: focar "E-mail" e "Nome" e sair sem digitar não mostra mensagem', async () => {
      const user = userEvent.setup();
      renderizar();

      await user.click(campo.email());
      await user.click(campo.nome());
      await user.click(campo.senha());

      expect(screen.queryByText('Informe o e-mail.')).not.toBeInTheDocument();
      expect(screen.queryByText('Informe o nome.')).not.toBeInTheDocument();
      expect(campo.nome()).not.toHaveAttribute('aria-invalid');
      expect(campo.email()).not.toHaveAttribute('aria-invalid');
    });

    it('RNF-10 / CA-13: sair de um campo com mensagem e sem mexer nele não muda a mensagem dos outros campos', async () => {
      const user = userEvent.setup();
      renderizar();
      await user.type(campo.nome(), 'A');
      await user.click(campo.email());
      await screen.findByText(MSG_TAMANHO);

      await user.click(campo.senha());

      expect(screen.getByText(MSG_TAMANHO)).toBeInTheDocument();
      expect(screen.queryByText('Informe o e-mail.')).not.toBeInTheDocument();
    });

    it('RNF-10 / CA-13: "Senha" não ganha mensagem ao sair do campo (continua com a lista de regras)', async () => {
      const user = userEvent.setup();
      renderizar();
      await user.type(campo.senha(), 'abc');

      await user.click(campo.nome());

      expect(campo.senha()).not.toHaveAttribute('aria-invalid');
      expect(document.querySelector('#senha-erro')).toBeEmptyDOMElement();
    });
  });

  describe('data de nascimento (RF-01 / CA-13)', () => {
    it('RF-01 / CA-13, RNF-10 / CA-9: a data é pedida em "Dia", "Mês" e "Ano", com teclado numérico e sem calendário nativo', () => {
      const { container } = renderizar();

      expect(campo.data()).toBeInTheDocument();
      expect(container.querySelector('input[type="date"]')).toBeNull();
      expect(campo.dia()).toHaveAttribute('inputmode', 'numeric');
      expect(campo.mes()).toHaveAttribute('inputmode', 'numeric');
      expect(campo.ano()).toHaveAttribute('inputmode', 'numeric');
      expect(campo.dia()).toHaveAttribute('autocomplete', 'bday-day');
      expect(campo.mes()).toHaveAttribute('autocomplete', 'bday-month');
      expect(campo.ano()).toHaveAttribute('autocomplete', 'bday-year');
    });

    it('RNF-10 / CA-10: a dica da data termina com ponto final: "Só para confirmar que você tem 18 anos ou mais."', () => {
      renderizar();

      expect(screen.getByText(DICA_DATA)).toBeInTheDocument();
      expect(campo.dia()).toHaveAccessibleDescription(contem(DICA_DATA));
    });

    it('RF-01 / CA-13: com dia 10, mês 5 e ano 1990, a API recebe dataNascimento 1990-05-10, sem dia, mes nem ano', async () => {
      usuarioService.cadastrarCidadao.mockResolvedValue(CRIADA);
      const user = userEvent.setup();
      renderizar();

      await preencherEEnviar(user, { dia: '10', mes: '5', ano: '1990' });

      await waitFor(() => expect(usuarioService.cadastrarCidadao).toHaveBeenCalledOnce());
      const corpo = usuarioService.cadastrarCidadao.mock.calls[0][0];
      expect(corpo.dataNascimento).toBe('1990-05-10');
      expect(corpo).not.toHaveProperty('dia');
      expect(corpo).not.toHaveProperty('mes');
      expect(corpo).not.toHaveProperty('ano');
      expect(corpo).not.toHaveProperty('confirmacao');
    });

    it.each([
      ['dia 31, mês 2 e ano 1990', { dia: '31', mes: '2', ano: '1990' }, 'Informe uma data válida.'],
      ['29 de fevereiro de 2023, ano não bissexto', { dia: '29', mes: '2', ano: '2023' }, 'Informe uma data válida.'],
      ['dia 31 em abril, mês de 30 dias', { dia: '31', mes: '4', ano: '1990' }, 'Informe uma data válida.'],
      ['ano "90", com 2 números', { dia: '10', mes: '5', ano: '90' }, 'Informe o ano com 4 números, como 1990.'],
      ['ano "990", com 3 números', { dia: '10', mes: '5', ano: '990' }, 'Informe o ano com 4 números, como 1990.'],
      ['os três campos vazios', { dia: '', mes: '', ano: '' }, 'Informe a data de nascimento.'],
    ])('RF-01 / CA-13, RNF-10 / CA-4: %s mostra "%s" junto à data, com o foco em "Dia", e não chama a API', async (_caso, data, mensagem) => {
      const user = userEvent.setup();
      renderizar();

      await preencherEEnviar(user, data);

      await waitFor(() => expect(campo.dia()).toHaveAccessibleDescription(contem(mensagem)));
      expect(screen.getAllByText(mensagem)).toHaveLength(1);
      expect(campo.dia()).toHaveFocus();
      expect(usuarioService.cadastrarCidadao).not.toHaveBeenCalled();
    });

    it('RF-01 / CA-13: 29 de fevereiro de 2000, ano bissexto, é aceito e vai como 2000-02-29', async () => {
      usuarioService.cadastrarCidadao.mockResolvedValue(CRIADA);
      const user = userEvent.setup();
      renderizar();

      await preencherEEnviar(user, { dia: '29', mes: '2', ano: '2000' });

      await waitFor(() => expect(usuarioService.cadastrarCidadao).toHaveBeenCalledOnce());
      expect(usuarioService.cadastrarCidadao.mock.calls[0][0].dataNascimento).toBe('2000-02-29');
    });

    it('RNF-10 / CA-4: o erro da API em campos.dataNascimento leva o foco a "Dia"', async () => {
      usuarioService.cadastrarCidadao.mockRejectedValue(
        erroApi(400, 'Um ou mais campos estão inválidos.', { dataNascimento: 'É preciso ter 18 anos ou mais para se cadastrar.' }),
      );
      const user = userEvent.setup();
      renderizar();

      await preencherEEnviar(user, {});

      await waitFor(() => expect(campo.dia()).toHaveAccessibleDescription(contem(MSG_IDADE)));
      expect(campo.dia()).toHaveFocus();
    });
  });

  describe('foco (RNF-10 / CA-4)', () => {
    // Fase 6 (RNF-10 / CA-4 alterado, CA-21): com dois ou mais campos com erro, o foco vai para o resumo; com um só, para o campo
    it('RNF-10 / CA-4, CA-21: com nome vazio e e-mail "maria@", a validação da tela leva o foco ao resumo de erros, e não a "Nome"', async () => {
      const user = userEvent.setup();
      renderizar();

      await preencherEEnviar(user, { nome: '', email: 'maria@' });

      await waitFor(() => expect(resumo()).toHaveFocus());
      expect(campo.nome()).not.toHaveFocus();
      expect(usuarioService.cadastrarCidadao).not.toHaveBeenCalled();
    });

    it('RNF-10 / CA-4: só com nome vazio, a validação da tela leva o foco a "Nome", sem resumo', async () => {
      const user = userEvent.setup();
      renderizar();

      await preencherEEnviar(user, { nome: '' });

      await waitFor(() => expect(campo.nome()).toHaveFocus());
      expect(resumo()).not.toBeInTheDocument();
      expect(usuarioService.cadastrarCidadao).not.toHaveBeenCalled();
    });

    it('RNF-10 / CA-4: o 400 da API com um só campo leva o foco a ele', async () => {
      usuarioService.cadastrarCidadao.mockRejectedValue(erroApi(400, 'Um ou mais campos estão inválidos.', { email: 'Mensagem do servidor sobre o e-mail.' }));
      const user = userEvent.setup();
      renderizar();

      await preencherEEnviar(user, {});

      await waitFor(() => expect(campo.email()).toHaveAccessibleDescription(contem('Mensagem do servidor sobre o e-mail.')));
      expect(campo.email()).toHaveFocus();
      expect(resumo()).not.toBeInTheDocument();
    });

    // Fase 7 (RF-01 / CA-24): o 500 e a falha de rede saíram desta lista; o foco no aviso "Não sabemos se a conta foi criada." está no
    // describe da Fase 7
    it.each([
      ['409', erroApi(409, 'Este e-mail já está cadastrado.')],
      ['404', erroApi(404, 'Recurso não encontrado.')],
    ])('RNF-10 / CA-4: o erro sem campo (%s) leva o foco à mensagem', async (_caso, erro) => {
      usuarioService.cadastrarCidadao.mockRejectedValue(erro);
      const user = userEvent.setup();
      renderizar();

      await preencherEEnviar(user, {});

      const mensagem = await screen.findByRole('alert');
      expect(mensagem).toHaveTextContent(erro.message);
      await waitFor(() => expect(mensagem).toHaveFocus());
    });
  });

  describe('login e cadastro ligados (RF-01 / CA-10, CA-11)', () => {
    it('RF-01 / CA-10: tem o link "Já tem conta? Entrar", que leva ao login sem enviar nada', async () => {
      const user = userEvent.setup();
      renderizar();

      const link = screen.getByRole('link', { name: /Entrar$/ });
      expect(link).toHaveAttribute('href', '/entrar');
      expect(link.parentElement).toHaveTextContent(/Já tem conta\?\s*Entrar/);

      await user.click(link);

      expect(await screen.findByRole('heading', { name: 'Tela de login' })).toBeInTheDocument();
      expect(usuarioService.cadastrarCidadao).not.toHaveBeenCalled();
    });

    it('RF-01 / CA-11: depois do 201, não mostra mais a tela intermediária de "Ir para a tela de entrada"', async () => {
      usuarioService.cadastrarCidadao.mockResolvedValue(CRIADA);
      const user = userEvent.setup();
      renderizar();

      await preencherEEnviar(user, {});

      expect(await screen.findByRole('heading', { name: 'Tela de login' })).toBeInTheDocument();
      expect(screen.queryByRole('link', { name: 'Ir para a tela de entrada' })).not.toBeInTheDocument();
      expect(roteador.state.location.pathname).toBe('/entrar');
    });
  });

  describe('sair sem salvar (RNF-10 / CA-7)', () => {
    it('RNF-10 / CA-7: sem alteração, "Cancelar" volta à tela anterior direto', async () => {
      const user = userEvent.setup();
      renderizar();

      await user.click(screen.getByRole('button', { name: 'Cancelar' }));

      expect(await screen.findByRole('heading', { name: 'Tela anterior' })).toBeInTheDocument();
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it('RNF-10 / CA-7: com um campo alterado, "Cancelar" abre "Sair sem salvar?"; "Continuar preenchendo" fecha e mantém os valores', async () => {
      const user = userEvent.setup();
      renderizar();
      await user.type(campo.nome(), 'Maria Souza');

      await user.click(screen.getByRole('button', { name: 'Cancelar' }));

      const dialogo = await screen.findByRole('dialog');
      expect(dialogo).toHaveTextContent(JANELA);

      await user.click(within(dialogo).getByRole('button', { name: 'Continuar preenchendo' }));

      await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
      expect(campo.nome()).toHaveValue('Maria Souza');
      expect(roteador.state.location.pathname).toBe('/cadastro');
    });

    it('RNF-10 / CA-7: com um campo alterado, "Sair sem salvar" volta à tela anterior sem chamar a API', async () => {
      const user = userEvent.setup();
      renderizar();
      await user.type(campo.email(), 'maria@exemplo.com');

      await user.click(screen.getByRole('button', { name: 'Cancelar' }));
      await user.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Sair sem salvar' }));

      expect(await screen.findByRole('heading', { name: 'Tela anterior' })).toBeInTheDocument();
      expect(usuarioService.cadastrarCidadao).not.toHaveBeenCalled();
    });

    // portão de qualidade do PR 4: sem tela anterior no app, navigate(-1) sairia do site
    it('RNF-10 / CA-7: aberto direto (sem tela anterior no app), "Cancelar" vai para a página inicial', async () => {
      const user = userEvent.setup();
      renderizar({ direto: true });
      expect(roteador.state.location.key).toBe('default');

      await user.click(screen.getByRole('button', { name: 'Cancelar' }));

      await waitFor(() => expect(roteador.state.location.pathname).toBe('/'));
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it('RNF-10 / CA-7: aberto direto e com um campo alterado, "Sair sem salvar" vai para a página inicial sem chamar a API', async () => {
      const user = userEvent.setup();
      renderizar({ direto: true });
      await user.type(campo.nome(), 'Maria Souza');

      await user.click(screen.getByRole('button', { name: 'Cancelar' }));
      await user.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Sair sem salvar' }));

      await waitFor(() => expect(roteador.state.location.pathname).toBe('/'));
      expect(usuarioService.cadastrarCidadao).not.toHaveBeenCalled();
    });

    it('RNF-10 / CA-7: com tela anterior no app, "Cancelar" volta a ela (navigate(-1)) em vez de ir para a página inicial', async () => {
      const user = userEvent.setup();
      renderizar();
      expect(roteador.state.location.key).not.toBe('default');

      await user.click(screen.getByRole('button', { name: 'Cancelar' }));

      await waitFor(() => expect(roteador.state.location.pathname).toBe('/'));
      expect(roteador.state.historyAction).toBe('POP');
    });

    it('RNF-10 / CA-7: com um campo alterado, o link "Já tem conta? Entrar" também abre a janela', async () => {
      const user = userEvent.setup();
      renderizar();
      await user.click(campo.aceite());

      await user.click(screen.getByRole('link', { name: /Entrar$/ }));

      expect(await screen.findByRole('dialog')).toHaveTextContent(JANELA);
      expect(roteador.state.location.pathname).toBe('/cadastro');
    });

    it('RNF-10 / CA-7: com um campo alterado, fechar ou recarregar a aba dispara o aviso do navegador', async () => {
      const user = userEvent.setup();
      renderizar();
      await user.type(campo.nome(), 'M');

      const evento = new Event('beforeunload', { cancelable: true });
      window.dispatchEvent(evento);

      expect(evento.defaultPrevented).toBe(true);
    });

    it('RNF-10 / CA-7: depois do 201, a ida para /entrar não abre a janela', async () => {
      usuarioService.cadastrarCidadao.mockResolvedValue(CRIADA);
      const user = userEvent.setup();
      renderizar();

      await preencherEEnviar(user, {});

      expect(await screen.findByRole('heading', { name: 'Tela de login' })).toBeInTheDocument();
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
  });

  describe('lista de regras e atributos', () => {
    it.each(['Tsugirá#2026a', 'TSUGIRá#2026', 'Tsugira 2026!'])(
      'RF-01 / CA-15: com "%s", o item de caracteres mostra "Não atendido", no lugar de "Pendente"',
      async (senha) => {
        const user = userEvent.setup();
        renderizar();

        await user.type(campo.senha(), senha);

        expect(estado('Só letras sem acento, números e símbolos, sem espaços')).toBe('Não atendido');
      },
    );

    it('RF-01 / CA-15: com "TSUGIRá#2026", "Uma letra minúscula" fica pendente e o item de caracteres, "Não atendido"', async () => {
      const user = userEvent.setup();
      renderizar();

      await user.type(campo.senha(), 'TSUGIRá#2026');

      expect(estado('Uma letra minúscula')).toBe('Pendente');
      expect(estado('Só letras sem acento, números e símbolos, sem espaços')).toBe('Não atendido');
    });

    it('RF-01 / CA-15: apagando a senha, o item de caracteres volta a "Pendente"', async () => {
      const user = userEvent.setup();
      renderizar();
      await user.type(campo.senha(), 'á');

      await user.clear(campo.senha());

      expect(estado('Só letras sem acento, números e símbolos, sem espaços')).toBe('Pendente');
    });

    it('RNF-10 / CA-9: "Nome completo" com autocomplete name; "E-mail" com type, autocomplete e inputmode de e-mail; as senhas com new-password', () => {
      renderizar();

      expect(campo.nome()).toHaveAttribute('autocomplete', 'name');
      expect(campo.email()).toHaveAttribute('type', 'email');
      expect(campo.email()).toHaveAttribute('autocomplete', 'email');
      expect(campo.email()).toHaveAttribute('inputmode', 'email');
      expect(campo.senha()).toHaveAttribute('autocomplete', 'new-password');
      expect(campo.confirmacao()).toHaveAttribute('autocomplete', 'new-password');
    });
  });
});

// Fatia 2: o link do cadastro de organização (RF-03 / CA-7) e o título da aba (RNF-10 / CA-14)
describe('CadastroCidadaoPage, fatia 2', () => {
  // ajustes de interface, item 15 (2026-12-05): o caminho para o cadastro de organização passa a ser a aba "Para uma organização"
  it('RF-03 / CA-7: a aba "Para uma organização" leva ao cadastro de organização, sem pedir login nem enviar nada', () => {
    renderizar();

    const abas = screen.getByRole('navigation', { name: 'Tipo de conta' });
    expect(within(abas).getByRole('link', { name: /^Para uma organização/ })).toHaveAttribute('href', '/cadastro/organizacao');
    expect(usuarioService.cadastrarCidadao).not.toHaveBeenCalled();
  });

  it('RNF-10 / CA-14: o título da aba é "Criar conta · Tsugira", com um só <title>', async () => {
    renderizar();

    await waitFor(() => expect(document.title).toBe('Criar conta · Tsugira'));
    expect(document.querySelectorAll('title')).toHaveLength(1);
  });

  it('RNF-10 / CA-14: envio recusado (na tela: nome vazio) mostra o erro no campo e o título fica sem o prefixo Erro:, também depois de corrigido', async () => {
    const user = userEvent.setup();
    renderizar();

    await preencherEEnviar(user, { nome: '' });

    await waitFor(() => expect(campo.nome()).toHaveAccessibleDescription(/Erro:/));
    expect(document.title).toBe('Criar conta · Tsugira');
    expect(usuarioService.cadastrarCidadao).not.toHaveBeenCalled();

    await user.type(campo.nome(), 'Ana');

    await waitFor(() => expect(document.title).toBe('Criar conta · Tsugira'));
  });

  it('RNF-10 / CA-14: envio recusado (400 da API em campos) mostra o erro no campo e o título fica sem o prefixo Erro:, também depois de corrigido', async () => {
    usuarioService.cadastrarCidadao.mockRejectedValue(erroApi(400, 'Um ou mais campos estão inválidos.', { email: 'Mensagem do servidor sobre o e-mail.' }));
    const user = userEvent.setup();
    renderizar();

    await preencherEEnviar(user, {});

    await waitFor(() => expect(campo.email()).toHaveAccessibleDescription(contem('Mensagem do servidor sobre o e-mail.')));
    expect(document.title).toBe('Criar conta · Tsugira');

    await user.type(campo.email(), 'r');

    await waitFor(() => expect(document.title).toBe('Criar conta · Tsugira'));
  });

  it('RNF-10 / CA-14: erro ao sair do campo não põe Erro: no título', async () => {
    const user = userEvent.setup();
    renderizar();

    await user.type(campo.nome(), 'A');
    await user.tab();

    await waitFor(() => expect(campo.nome()).toHaveAccessibleDescription(contem('O nome deve ter de 2 a 120 caracteres.')));
    expect(document.title).toBe('Criar conta · Tsugira');
  });

  it('RNF-10 / CA-14: depois de um envio recusado e corrigido, um erro mostrado ao sair do campo também deixa o título sem o prefixo Erro:', async () => {
    const user = userEvent.setup();
    renderizar();
    await preencherEEnviar(user, { nome: '' });
    await waitFor(() => expect(campo.nome()).toHaveAccessibleDescription(/Erro:/));
    expect(document.title).toBe('Criar conta · Tsugira');
    await user.type(campo.nome(), 'Ana');
    await waitFor(() => expect(document.title).toBe('Criar conta · Tsugira'));

    await user.clear(campo.email());
    await user.type(campo.email(), 'maria@');
    await user.tab();

    await waitFor(() => expect(campo.email()).toHaveAccessibleDescription(/.+/));
    expect(document.title).toBe('Criar conta · Tsugira');
  });
});

// Ajustes de interface, item 15 (pedido do usuário, 2026-12-05): no topo do cartão de "Criar conta", a navegação "Tipo de
// conta" com dois links para páginas próprias (não abas ARIA): "Para mim" (/cadastro) e "Para uma organização"
// (/cadastro/organizacao), cada um com a sua linha explicativa e um ícone decorativo; a atual tem aria-current="page".
// O rodapé do cartão fica só com "Já tem conta? Entrar".
describe('CadastroCidadaoPage, ajustes de interface: abas do tipo de conta (RF-03 / CA-7, RNF-10 / CA-7, CA-17)', () => {
  const JANELA = /Sair sem salvar\?\s*O que você preencheu será perdido\./;
  const abas = () => screen.getByRole('navigation', { name: 'Tipo de conta' });
  const paraMim = () => within(abas()).getByRole('link', { name: /^Para mim/ });
  const paraOrganizacao = () => within(abas()).getByRole('link', { name: /^Para uma organização/ });

  it('RNF-10 / CA-18: tem a navegação "Tipo de conta" com exatamente os links "Para mim" (/cadastro) e "Para uma organização" (/cadastro/organizacao)', () => {
    renderizar();

    const links = within(abas()).getAllByRole('link');
    expect(links).toHaveLength(2);
    expect(paraMim()).toHaveAttribute('href', '/cadastro');
    expect(paraOrganizacao()).toHaveAttribute('href', '/cadastro/organizacao');
    // são links para páginas próprias, não abas ARIA
    expect(within(abas()).queryByRole('tab')).not.toBeInTheDocument();
    expect(within(abas()).queryByRole('tablist')).not.toBeInTheDocument();
  });

  it('RNF-10 / CA-18: cada aba tem a sua linha explicativa', () => {
    renderizar();

    expect(paraMim()).toHaveTextContent('Para buscar e se inscrever em oportunidades.');
    expect(paraOrganizacao()).toHaveTextContent('Para publicar oportunidades gratuitas.');
  });

  it('RNF-10 / CA-18: o ícone de cada aba é decorativo (aria-hidden) e não entra no nome do link', () => {
    renderizar();

    for (const link of [paraMim(), paraOrganizacao()]) {
      expect(link.querySelector('[aria-hidden="true"]')).not.toBeNull();
      expect(within(link).queryByRole('img')).not.toBeInTheDocument();
    }
    expect(paraMim()).toHaveAccessibleName(/^Para mim\s*(Para buscar e se inscrever em oportunidades\.)?$/);
    expect(paraOrganizacao()).toHaveAccessibleName(/^Para uma organização\s*(Para publicar oportunidades gratuitas\.)?$/);
  });

  it('RNF-10 / CA-18: em /cadastro, "Para mim" tem aria-current="page" e "Para uma organização" não', () => {
    renderizar();

    expect(paraMim()).toHaveAttribute('aria-current', 'page');
    expect(paraOrganizacao()).not.toHaveAttribute('aria-current');
  });

  it('RNF-10 / CA-18: as abas ficam no topo, antes do primeiro campo do formulário', () => {
    renderizar();

    expect(abas().compareDocumentPosition(campo.nome()) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('RNF-10 / CA-18: o rodapé fica só com "Já tem conta? Entrar", sem "Representa uma organização? Cadastrar uma organização"', () => {
    renderizar();

    expect(screen.queryByRole('link', { name: 'Cadastrar uma organização' })).not.toBeInTheDocument();
    expect(screen.queryByText(/Representa uma organização\?/)).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Entrar$/ }).parentElement).toHaveTextContent(/Já tem conta\?\s*Entrar/);
  });

  it('RF-03 / CA-7: sem nada digitado, "Para uma organização" vai direto ao cadastro de organização, sem "Sair sem salvar?"', async () => {
    const user = userEvent.setup();
    renderizar();

    await user.click(paraOrganizacao());

    expect(await screen.findByRole('heading', { name: 'Tela do cadastro de organização' })).toBeInTheDocument();
    expect(roteador.state.location.pathname).toBe('/cadastro/organizacao');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('RNF-10 / CA-7: com o nome digitado, "Para uma organização" abre "Sair sem salvar?"; "Continuar preenchendo" fica no cadastro com o nome', async () => {
    const user = userEvent.setup();
    renderizar();
    await user.type(campo.nome(), 'Maria Souza');

    await user.click(paraOrganizacao());

    const dialogo = await screen.findByRole('dialog', { name: 'Sair sem salvar?' });
    expect(dialogo).toHaveTextContent(JANELA);
    expect(roteador.state.location.pathname).toBe('/cadastro');

    await user.click(within(dialogo).getByRole('button', { name: 'Continuar preenchendo' }));

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(roteador.state.location.pathname).toBe('/cadastro');
    expect(campo.nome()).toHaveValue('Maria Souza');
    expect(paraMim()).toHaveAttribute('aria-current', 'page');
  });

  it('RNF-10 / CA-7: com o nome digitado, "Para uma organização" e depois "Sair sem salvar" vai ao cadastro de organização sem chamar a API', async () => {
    const user = userEvent.setup();
    renderizar();
    await user.type(campo.nome(), 'Maria Souza');

    await user.click(paraOrganizacao());
    await user.click(within(await screen.findByRole('dialog', { name: 'Sair sem salvar?' })).getByRole('button', { name: 'Sair sem salvar' }));

    expect(await screen.findByRole('heading', { name: 'Tela do cadastro de organização' })).toBeInTheDocument();
    expect(roteador.state.location.pathname).toBe('/cadastro/organizacao');
    expect(usuarioService.cadastrarCidadao).not.toHaveBeenCalled();
  });
});

// Fase 6 (item 5 de cenarios/fase-6.md): resumo de erros no envio (RNF-10 / CA-21, CA-4; RS-17, RS-46, RS-23; UC-01)
describe('CadastroCidadaoPage, resumo de erros (Fase 6; RNF-10 / CA-21)', () => {
  const MSG_NOME = 'Informe o nome.';
  const MSG_EMAIL = 'Informe um e-mail válido, só com letras sem acento, números e símbolos comuns.';
  const MSG_DATA = 'Informe a data de nascimento.';
  const DADOS_INVALIDOS = 'Um ou mais campos estão inválidos.';

  it('RNF-10 / CA-21: nome vazio, "maria@" e data vazia não chamam a API e mostram "Corrija 3 campos para continuar." com os links na ordem da tela e o foco no aviso', async () => {
    const user = userEvent.setup();
    renderizar();

    await preencherEEnviar(user, { nome: '', email: 'maria@', dataNascimento: '' });

    await waitFor(() => expect(resumo()).toHaveFocus());
    expect(resumo()).toHaveAccessibleName('Corrija 3 campos para continuar.');
    expect(linksDoResumo()).toEqual(['Nome completo', 'E-mail', 'Data de nascimento']);
    expect(usuarioService.cadastrarCidadao).not.toHaveBeenCalled();
    // no início do próprio formulário, antes do primeiro campo
    expect(campo.enviar().closest('form')).toContainElement(resumo());
    expect(depois(resumo(), campo.nome())).toBe(true);
    // as mensagens continuam junto de cada campo, e o resumo não as repete nem mostra o valor digitado
    expect(campo.nome()).toHaveAccessibleDescription(contem(MSG_NOME));
    expect(campo.email()).toHaveAccessibleDescription(contem(MSG_EMAIL));
    expect(campo.dia()).toHaveAccessibleDescription(contem(MSG_DATA));
    const texto = resumo().textContent;
    for (const proibido of ['maria@', MSG_NOME, MSG_EMAIL, MSG_DATA]) expect(texto).not.toContain(proibido);
  });

  it('RNF-10 / CA-21: escolher "Data de nascimento" no resumo leva o foco ao "Dia", sem mudar o endereço e sem "Sair sem salvar?"', async () => {
    const user = userEvent.setup();
    renderizar();
    await preencherEEnviar(user, { nome: '', email: 'maria@', dataNascimento: '' });
    await waitFor(() => expect(resumo()).toHaveFocus());

    await user.click(within(resumo()).getByRole('link', { name: 'Data de nascimento' }));

    expect(campo.dia()).toHaveFocus();
    expect(roteador.state.location.pathname).toBe('/cadastro');
    expect(roteador.state.location.hash).toBe('');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('RNF-10 / CA-21: ao corrigir, o link do campo sai, a contagem cai sem mover o foco e, sem erros, o aviso some', async () => {
    const user = userEvent.setup();
    renderizar();
    await preencherEEnviar(user, { nome: '', email: 'maria@', dataNascimento: '' });
    await waitFor(() => expect(resumo()).toHaveFocus());

    await user.type(campo.nome(), 'Ana');

    await waitFor(() => expect(resumo()).toHaveAccessibleName('Corrija 2 campos para continuar.'));
    expect(linksDoResumo()).toEqual(['E-mail', 'Data de nascimento']);
    expect(campo.nome()).toHaveFocus();

    await user.clear(campo.email());
    await user.type(campo.email(), 'maria@exemplo.com');

    await waitFor(() => expect(resumo()).toHaveAccessibleName('Corrija 1 campo para continuar.'));
    expect(linksDoResumo()).toEqual(['Data de nascimento']);
    expect(campo.email()).toHaveFocus();

    await user.type(campo.dia(), '10');
    await user.type(campo.mes(), '5');
    await user.type(campo.ano(), '1990');

    await waitFor(() => expect(resumo()).not.toBeInTheDocument());
    expect(campo.ano()).toHaveFocus();
  });

  it('RNF-10 / CA-21: um novo envio com um só erro tira o resumo e leva o foco ao campo', async () => {
    const user = userEvent.setup();
    renderizar();
    await preencherEEnviar(user, { nome: '', email: 'maria@', dataNascimento: '' });
    await waitFor(() => expect(resumo()).toHaveFocus());
    await user.type(campo.nome(), 'Ana');
    await user.clear(campo.email());
    await user.type(campo.email(), 'maria@exemplo.com');

    await user.click(campo.enviar());

    await waitFor(() => expect(campo.dia()).toHaveFocus());
    expect(resumo()).not.toBeInTheDocument();
    expect(usuarioService.cadastrarCidadao).not.toHaveBeenCalled();
  });

  it('RNF-10 / CA-21: um novo envio com dois ou mais erros refaz o resumo, com o N novo e o foco nele', async () => {
    const user = userEvent.setup();
    renderizar();
    await preencherEEnviar(user, { nome: '', email: 'maria@', dataNascimento: '' });
    await waitFor(() => expect(resumo()).toHaveFocus());
    await user.type(campo.nome(), 'Ana');
    await waitFor(() => expect(resumo()).toHaveAccessibleName('Corrija 2 campos para continuar.'));

    await user.click(campo.enviar());

    await waitFor(() => expect(resumo()).toHaveFocus());
    expect(resumo()).toHaveAccessibleName('Corrija 2 campos para continuar.');
    expect(linksDoResumo()).toEqual(['E-mail', 'Data de nascimento']);
  });

  it('RNF-10 / CA-21, CA-13: sair de campos com erro nunca cria o resumo', async () => {
    const user = userEvent.setup();
    renderizar();

    await user.type(campo.nome(), 'M');
    await user.type(campo.email(), 'maria@');
    await user.tab();

    await waitFor(() => expect(campo.email()).toHaveAccessibleDescription(contem(MSG_EMAIL)));
    expect(campo.nome()).toHaveAccessibleDescription(/.+/);
    expect(resumo()).not.toBeInTheDocument();
  });

  it('RS-17, RS-46: o resumo de erros leva só a contagem e o nome dos campos', async () => {
    const nome = 'Maria'.repeat(25); // 125 caracteres: acima do máximo de 120
    const user = userEvent.setup();
    renderizar();

    await preencherEEnviar(user, { nome, email: 'maria@', senha: 'abc12' });

    await waitFor(() => expect(resumo()).toHaveFocus());
    expect(resumo()).toHaveAccessibleName('Corrija 3 campos para continuar.');
    expect(linksDoResumo()).toEqual(['Nome completo', 'E-mail', 'Senha']);
    const texto = resumo().textContent;
    for (const valor of [nome, 'maria@', 'abc12']) expect(texto).not.toContain(valor);
    for (const elemento of [campo.nome(), campo.email(), campo.senha()]) {
      const mensagem = document.getElementById(`${elemento.id}-erro`).textContent.replace(/^\s*Erro:\s*/, '').trim();
      expect(mensagem).not.toBe('');
      expect(texto).not.toContain(mensagem);
    }
    expect(usuarioService.cadastrarCidadao).not.toHaveBeenCalled();
  });

  it('RNF-10 / CA-21: com o cadastro válido na tela e um 400 da API com campos em nome e email, o aviso mostra "Corrija 2 campos para continuar." com o foco', async () => {
    usuarioService.cadastrarCidadao.mockRejectedValue(
      erroApi(400, DADOS_INVALIDOS, { nome: 'Mensagem do servidor sobre o nome.', email: 'Mensagem do servidor sobre o e-mail.' }),
    );
    const user = userEvent.setup();
    renderizar();

    await preencherEEnviar(user, {});

    await waitFor(() => expect(resumo()).toHaveFocus());
    expect(resumo()).toHaveAccessibleName('Corrija 2 campos para continuar.');
    expect(linksDoResumo()).toEqual(['Nome completo', 'E-mail']);
    expect(campo.nome()).toHaveAccessibleDescription(contem('Mensagem do servidor sobre o nome.'));
    expect(campo.email()).toHaveAccessibleDescription(contem('Mensagem do servidor sobre o e-mail.'));
  });

  it('RS-17, RS-23: o resumo não esconde a recusa do servidor (409 sem campos)', async () => {
    usuarioService.cadastrarCidadao.mockRejectedValue(erroApi(409, 'Este e-mail já está cadastrado.'));
    const user = userEvent.setup();
    renderizar();

    await preencherEEnviar(user, {});

    const aviso = await screen.findByRole('alert');
    expect(aviso).toHaveTextContent('Este e-mail já está cadastrado.');
    expect(campo.enviar().closest('form')).toContainElement(aviso);
    expect(resumo()).not.toBeInTheDocument();
  });

  it('RS-17, RS-23: o resumo não esconde a recusa do servidor (400 com campos da tela e uma chave que não é campo dela, com marcação HTML)', async () => {
    const campos = {
      email: '<b>E-mail</b> recusado pelo servidor.',
      senha: '<img src=x onerror=alert(1)> Senha recusada pelo servidor.',
      perfil: '<a href="https://site-falso.example">Perfil</a> inválido.',
    };
    usuarioService.cadastrarCidadao.mockRejectedValue(erroApi(400, DADOS_INVALIDOS, campos));
    const user = userEvent.setup();
    const { container } = renderizar();

    await preencherEEnviar(user, {});

    await waitFor(() => expect(resumo()).toHaveFocus());
    // cada mensagem fica junto do seu campo, como texto
    expect(campo.email()).toHaveAccessibleDescription(contem(campos.email));
    expect(campo.senha()).toHaveAccessibleDescription(contem(campos.senha));
    expect(container.querySelector('img, b, a[href^="https://site-falso"]')).toBeNull();
    // o resumo lista os dois pelo nome da tela; a chave sem campo não vira link nem nome
    expect(resumo()).toHaveAccessibleName('Corrija 2 campos para continuar.');
    expect(linksDoResumo()).toEqual(['E-mail', 'Senha']);
    const texto = resumo().textContent;
    for (const proibido of ['perfil', 'Perfil', 'site-falso', campos.email, campos.senha]) expect(texto).not.toContain(proibido);
    expect(within(resumo()).getAllByRole('link').map((link) => link.getAttribute('href'))).toEqual(['#email', '#senha']);
  });

  it('RS-17, RS-23: num 400 só com chave que não é campo da tela, vale a mensagem geral da resposta, sem resumo', async () => {
    usuarioService.cadastrarCidadao.mockRejectedValue(erroApi(400, DADOS_INVALIDOS, { perfil: 'Perfil inválido.' }));
    const user = userEvent.setup();
    renderizar();

    await preencherEEnviar(user, {});

    const aviso = await screen.findByRole('alert');
    expect(aviso).toHaveTextContent(DADOS_INVALIDOS);
    expect(resumo()).not.toBeInTheDocument();
  });

  // correções do /gate da Fase 6 (RNF-10 / CA-21, CA-13): o resumo, enquanto está na tela, acompanha os erros que aparecem ao sair de um
  // campo e os campos que a validação do envio ainda recusa; depois que some, só um novo envio o traz de volta
  it('RNF-10 / CA-21, CA-13: com o resumo na tela, um erro novo mostrado ao sair de um campo entra no resumo, na ordem da tela, e a contagem sobe sem mover o foco', async () => {
    const user = userEvent.setup();
    renderizar();
    await preencherEEnviar(user, { nome: '', dataNascimento: '' });
    await waitFor(() => expect(resumo()).toHaveFocus());
    expect(linksDoResumo()).toEqual(['Nome completo', 'Data de nascimento']);

    await user.clear(campo.email());
    await user.type(campo.email(), 'maria@');
    await user.click(campo.senha());

    await waitFor(() => expect(campo.email()).toHaveAccessibleDescription(contem(MSG_EMAIL)));
    expect(resumo(), 'o resumo continua na tela').not.toBeNull();
    expect(resumo()).toHaveAccessibleName('Corrija 3 campos para continuar.');
    expect(linksDoResumo()).toEqual(['Nome completo', 'E-mail', 'Data de nascimento']);
    expect(campo.senha()).toHaveFocus();
  });

  it('RNF-10 / CA-21: senha de 7 caracteres e confirmação diferente continuam contadas enquanto a validação do envio falha', async () => {
    const user = userEvent.setup();
    renderizar();
    await preencherEEnviar(user, { senha: 'Abc12#x', confirmacao: 'Outra#2026' });
    await waitFor(() => expect(resumo()).toHaveFocus());
    expect(resumo()).toHaveAccessibleName('Corrija 2 campos para continuar.');
    expect(linksDoResumo()).toEqual(['Senha', 'Confirmar senha']);

    // 6 caracteres: a senha continua curta, e a confirmação continua diferente
    await user.type(campo.senha(), '{Backspace}');

    expect(resumo(), 'o resumo continua na tela').not.toBeNull();
    expect(resumo()).toHaveAccessibleName('Corrija 2 campos para continuar.');
    expect(linksDoResumo()).toEqual(['Senha', 'Confirmar senha']);
    expect(campo.senha()).toHaveFocus();

    await user.type(campo.confirmacao(), 'z');

    expect(resumo(), 'o resumo continua na tela').not.toBeNull();
    expect(resumo()).toHaveAccessibleName('Corrija 2 campos para continuar.');
    expect(linksDoResumo()).toEqual(['Senha', 'Confirmar senha']);
    expect(campo.confirmacao()).toHaveFocus();

    // a senha passa a valer; a confirmação continua diferente
    await user.clear(campo.senha());
    await user.type(campo.senha(), 'Tsugira#2026a');

    await waitFor(() => expect(resumo()).toHaveAccessibleName('Corrija 1 campo para continuar.'));
    expect(linksDoResumo()).toEqual(['Confirmar senha']);

    await user.clear(campo.confirmacao());
    await user.type(campo.confirmacao(), 'Tsugira#2026a');

    await waitFor(() => expect(resumo()).not.toBeInTheDocument());
    expect(campo.confirmacao()).toHaveFocus();
  });

  it('RNF-10 / CA-21, CA-13: depois que o resumo chega a 0 e some, sair de um campo com valor inválido não o traz de volta', async () => {
    const user = userEvent.setup();
    renderizar();
    await preencherEEnviar(user, { nome: '', email: 'maria@' });
    await waitFor(() => expect(resumo()).toHaveFocus());
    await user.type(campo.nome(), 'Ana');
    await user.clear(campo.email());
    await user.type(campo.email(), 'maria@exemplo.com');
    await waitFor(() => expect(resumo()).not.toBeInTheDocument());

    await user.clear(campo.email());
    await user.type(campo.email(), 'ana@');
    await user.click(campo.senha());

    await waitFor(() => expect(campo.email()).toHaveAccessibleDescription(contem(MSG_EMAIL)));
    expect(resumo()).not.toBeInTheDocument();
    expect(campo.senha()).toHaveFocus();
  });

  it('RNF-10 / CA-21: num 400 com campos fora da ordem da tela ({ email, nome }), os links do resumo seguem a ordem da tela', async () => {
    usuarioService.cadastrarCidadao.mockRejectedValue(
      erroApi(400, DADOS_INVALIDOS, { email: 'Mensagem do servidor sobre o e-mail.', nome: 'Mensagem do servidor sobre o nome.' }),
    );
    const user = userEvent.setup();
    renderizar();

    await preencherEEnviar(user, {});

    await waitFor(() => expect(resumo()).toHaveFocus());
    expect(resumo()).toHaveAccessibleName('Corrija 2 campos para continuar.');
    expect(linksDoResumo()).toEqual(['Nome completo', 'E-mail']);
  });
});

// Fase 7 (classes.md, "O que a Fase 7 (verificação) acrescentou"; UC-01, tabela "Na tela"): os 120 anos e a comparação numérica na tela
// (RF-02 / CA-10), a colagem com ano fora de 1900 a 2100 conferida na hora (RF-01 / CA-13) e o envio sem confirmação (RF-01 / CA-24), no
// Alert de tipo alerta (RNF-10 / CA-23), reconhecido pelo ícone: o svg do IconeDoAviso leva data-icone com o tipo (classes.md, IconeDoAviso)
describe('CadastroCidadaoPage, Fase 7', () => {
  const MSG_120_ANOS = 'A data indica mais de 120 anos. Confira o ano de nascimento.';
  const SEM_CONFIRMACAO = 'Não sabemos se a conta foi criada. Tente entrar com este e-mail antes de enviar de novo.';
  const MSG_SERVICO = 'O serviço não respondeu. Aguarde um minuto e tente de novo.';
  const sairDoGrupo = (user) => user.click(campo.nome());

  describe('com a data de hoje fixada em 2026-12-01', () => {
    beforeEach(() => {
      vi.useFakeTimers({ toFake: ['Date'] });
      vi.setSystemTime(new Date(2026, 11, 1, 12, 0, 0));
    });

    afterEach(() => vi.useRealTimers());

    it.each([
      ['1/12/1905', { dia: '1', mes: '12', ano: '1905' }, MSG_120_ANOS],
      ['10/5/1890', { dia: '10', mes: '5', ano: '1890' }, MSG_120_ANOS],
      ['10/5/0001', { dia: '10', mes: '5', ano: '0001' }, MSG_120_ANOS],
      ['10/5/9999 (comparação numérica)', { dia: '10', mes: '5', ano: '9999' }, MSG_IDADE],
    ])('RF-02 / CA-10: ano de nascimento com mais de 120 anos mostra a mensagem junto da data e não chama a API (%s)', async (_caso, data, mensagem) => {
      const user = userEvent.setup();
      renderizar();

      await user.type(campo.dia(), data.dia);
      await user.type(campo.mes(), data.mes);
      await user.type(campo.ano(), data.ano);
      await sairDoGrupo(user);

      await waitFor(() => expect(campo.dia()).toHaveAccessibleDescription(contem(mensagem)));
      expect(within(campo.data()).getAllByText(mensagem)).toHaveLength(1);
      for (const parte of [campo.dia(), campo.mes(), campo.ano()]) expect(parte).toHaveAttribute('aria-invalid', 'true');

      await preencherEEnviar(user, { dataNascimento: '' });

      expect(usuarioService.cadastrarCidadao).not.toHaveBeenCalled();
    });

    it('RF-02 / CA-10: com 2/12/1905 (120 anos), nenhuma mensagem da data ao sair do grupo', async () => {
      const user = userEvent.setup();
      renderizar();

      await user.type(campo.dia(), '2');
      await user.type(campo.mes(), '12');
      await user.type(campo.ano(), '1905');
      await sairDoGrupo(user);

      expect(screen.queryByText(MSG_120_ANOS)).not.toBeInTheDocument();
      expect(screen.queryByText(MSG_IDADE)).not.toBeInTheDocument();
    });

    it.each([
      ['01/01/1890', MSG_120_ANOS, { dia: '01', mes: '01', ano: '1890' }],
      ['20081202', MSG_120_ANOS, { dia: '20', mes: '08', ano: '1202' }],
      ['01/01/2200', MSG_IDADE, { dia: '01', mes: '01', ano: '2200' }],
    ])('RF-01 / CA-13, RF-02 / CA-10: colar 01/01/1890 mostra na hora a frase dos 120 anos, e 01/01/2200, a dos 18 (colado: %s)', async (colado, mensagem, esperado) => {
      const user = userEvent.setup();
      renderizar();

      await user.click(campo.dia());
      await user.paste(colado);

      // na hora: sem sair do grupo, com o foco ainda em "Dia"
      await waitFor(() => expect(campo.dia()).toHaveAccessibleDescription(contem(mensagem)));
      expect(campo.dia()).toHaveFocus();
      expect(campo.dia()).toHaveValue(esperado.dia);
      expect(campo.mes()).toHaveValue(esperado.mes);
      expect(campo.ano()).toHaveValue(esperado.ano);
      expect(screen.queryByText('Não entendemos a data colada. Digite o dia, o mês e o ano.')).not.toBeInTheDocument();
      expect(usuarioService.cadastrarCidadao).not.toHaveBeenCalled();
    });

    // 1ª rodada do /gate da Fase 7: colar uma data que muda só uma parte (o ano) também é colagem, conferida na hora
    it('RF-01 / CA-13, RF-02 / CA-10: com 15/05/1990 digitada, colar 15/05/1890 (só o ano muda) mostra na hora a frase dos 120 anos, sem sair do grupo', async () => {
      const user = userEvent.setup();
      renderizar();
      await user.type(campo.dia(), '15');
      await user.type(campo.mes(), '05');
      await user.type(campo.ano(), '1990');
      expect(screen.queryByText(MSG_120_ANOS)).not.toBeInTheDocument();

      await user.click(campo.dia());
      await user.paste('15/05/1890');

      await waitFor(() => expect(campo.dia()).toHaveAccessibleDescription(contem(MSG_120_ANOS)));
      expect(campo.dia()).toHaveFocus();
      expect(campo.dia()).toHaveValue('15');
      expect(campo.mes()).toHaveValue('05');
      expect(campo.ano()).toHaveValue('1890');
      expect(usuarioService.cadastrarCidadao).not.toHaveBeenCalled();
    });
  });

  it.each([
    ['sem resposta aos 20 s ou sem rede (status 0)', erroApi(0, MSG_REDE)],
    ['500', erroApi(500, MSG_INESPERADO)],
    ['503 em text/html', erroApi(503, MSG_SERVICO)],
  ])(
    'RF-01 / CA-24: sem resposta aos 20 s, com 500 ou com 503 em text/html, o aviso de alerta Não sabemos se a conta foi criada, com o link Entrar e o foco, no lugar das mensagens de rede (%s)',
    async (_caso, erro) => {
      usuarioService.cadastrarCidadao.mockRejectedValue(erro);
      const user = userEvent.setup();
      renderizar();

      await preencherEEnviar(user, {});

      const aviso = await screen.findByText(contem(SEM_CONFIRMACAO));
      const caixa = aviso.closest('[role="alert"]');
      expect(caixa).not.toBeNull();
      expect(caixa).toHaveTextContent(SEM_CONFIRMACAO);
      expect(within(caixa).getByRole('link', { name: 'Entrar' })).toHaveAttribute('href', '/entrar');
      // RNF-10 / CA-23: o tipo alerta, com o triângulo (IconeDoAviso tipo="alerta")
      expect(caixa.querySelector('svg[aria-hidden="true"]')).toHaveAttribute('data-icone', 'alerta');
      await waitFor(() => expect(caixa).toHaveFocus());
      // junto do botão de envio, no mesmo formulário
      expect(caixa.closest('form')).toContainElement(campo.enviar());
      for (const mensagem of [MSG_REDE, MSG_INESPERADO, MSG_SERVICO]) expect(screen.queryByText(contem(mensagem))).not.toBeInTheDocument();
      // o que foi preenchido continua, e o botão volta a ficar disponível
      expect(campo.nome()).toHaveValue(MARIA.nome);
      expect(campo.email()).toHaveValue(MARIA.email);
      expect(campo.ano()).toHaveValue('1990');
      expect(campo.enviar()).toBeEnabled();
    },
  );

  // 1ª rodada do /gate da Fase 7: o aviso fica junto do botão de envio, logo antes dele ou da área que o contém, como no FormularioDaSenha
  it('RF-01 / CA-24: o aviso Não sabemos se a conta foi criada vem no DOM imediatamente antes do botão de envio (ou da área do botão)', async () => {
    usuarioService.cadastrarCidadao.mockRejectedValue(erroApi(500, MSG_INESPERADO));
    const user = userEvent.setup();
    renderizar();

    await preencherEEnviar(user, {});

    const caixa = (await screen.findByText(contem(SEM_CONFIRMACAO))).closest('[role="alert"]');
    expect(caixa.nextElementSibling?.contains(campo.enviar()), 'o elemento logo depois do aviso não é o botão de envio nem a área dele').toBe(true);
  });

  it('RF-01 / CA-24: o link Entrar do aviso leva a /entrar sem abrir "Sair sem salvar?"', async () => {
    usuarioService.cadastrarCidadao.mockRejectedValue(erroApi(0, MSG_REDE));
    const user = userEvent.setup();
    renderizar();
    await preencherEEnviar(user, {});
    const caixa = (await screen.findByText(contem(SEM_CONFIRMACAO))).closest('[role="alert"]');

    await user.click(within(caixa).getByRole('link', { name: 'Entrar' }));

    expect(await screen.findByRole('heading', { name: 'Tela de login' })).toBeInTheDocument();
    expect(roteador.state.location.pathname).toBe('/entrar');
    expect(screen.queryByRole('dialog', { name: 'Sair sem salvar?' })).not.toBeInTheDocument();
  });

  it('RF-01 / CA-24: com 409, a mensagem de sempre, sem o aviso de alerta', async () => {
    usuarioService.cadastrarCidadao.mockRejectedValue(erroApi(409, 'Este e-mail já está cadastrado.'));
    const user = userEvent.setup();
    renderizar();

    await preencherEEnviar(user, {});

    expect(await screen.findByText('Este e-mail já está cadastrado.')).toBeInTheDocument();
    expect(screen.queryByText(contem(SEM_CONFIRMACAO))).not.toBeInTheDocument();
  });
});
