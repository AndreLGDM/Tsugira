import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Outlet, RouterProvider, createMemoryRouter, useLocation } from 'react-router';

const usuarioService = vi.hoisted(() => ({ buscarEu: vi.fn(), cadastrarCidadao: vi.fn() }));
const authService = vi.hoisted(() => ({ entrar: vi.fn(), sair: vi.fn(), consultarVazamento: vi.fn() }));
const organizacaoService = vi.hoisted(() => ({ cadastrar: vi.fn() }));
vi.mock('../../services/usuarioService', () => ({ default: usuarioService, ...usuarioService }));
vi.mock('../../services/authService', () => ({ default: authService, ...authService }));
vi.mock('../../services/organizacaoService', () => ({ default: organizacaoService, ...organizacaoService }));
// o medidor de força é simulado como no cadastro de cidadão: nota 0 ("fraca"), salvo o que o teste puser em medidor.notas e
// medidor.avisos; a senha que contém um dos dados pessoais recebidos tem nota 1 e o aviso userInputs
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
import CadastroOrganizacaoPage from './CadastroOrganizacaoPage';

const TITULO = 'Cadastrar organização';
const ACEITE = 'Li o aviso de privacidade e concordo com o uso dos meus dados.';
const CADASTRO_RECEBIDO = 'Cadastro recebido. Sua organização será analisada antes de poder publicar.';
const MSG_IDADE = 'É preciso ter 18 anos ou mais para se cadastrar.';
const MSG_ACEITE = 'Para criar a conta, marque que você leu o aviso de privacidade.';
const MSG_HTTP = 'Endereços com http:// não são aceitos. Use um que comece com https://.';
const MSG_LINK_INVALIDO = 'Digite um endereço válido, como https://exemplo.org.';
const MINIMO = 'A senha deve ter pelo menos 8 caracteres.';
const MAXIMO = 'A senha pode ter até 72 caracteres.';
const COMPOSICAO = 'A senha deve ter pelo menos uma letra maiúscula, uma minúscula, um número e um símbolo.';
const ACENTOS = 'A senha não pode ter acentos.';
const AINDA_DIFERENTES = 'As senhas ainda não são iguais.';
const CONFIRME = 'Confirme a senha.';
const IGUAIS = 'As senhas são iguais.';
const AVISO_COLAR = 'Digite a senha de novo para confirmar.';
const AVISO_VAZADA = 'Esta senha já apareceu em vazamentos de dados. Recomendamos escolher outra.';
const INDISPONIVEL = 'A consulta de senha vazada está indisponível agora.';
const MSG_INESPERADO = 'Ocorreu um erro inesperado. Tente de novo mais tarde.';
const MSG_REDE = 'Não foi possível conectar. Verifique sua internet e tente de novo.';
const SENHA_73 = 'Aa1!' + 'b'.repeat(69);
const ITENS = ['Pelo menos 8 caracteres', 'Uma letra maiúscula', 'Uma letra minúscula', 'Um número', 'Um símbolo', 'Só letras sem acento, números e símbolos, sem espaços'];
const DESCRICAO = 'Oficinas gratuitas de documentação e renda.';

const erroApi = (status, mensagem, campos) => Object.assign(new Error(mensagem), { status, mensagem, campos });
const contem = (texto) => new RegExp(texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));

// Rótulos dos campos (decididos na fatia 2): os do responsável são os do cadastro de cidadão; os da organização seguem os
// nomes de OrganizacaoRequest (classes.md) e a tabela do RNF-10 / CA-9.
const campo = {
  nome: () => screen.getByLabelText(/^Nome completo/),
  email: () => screen.getByLabelText(/^E-mail/),
  senha: () => screen.getByLabelText(/^Senha/),
  confirmacao: () => screen.getByLabelText(/^Confirmar senha/),
  data: () => screen.getByRole('group', { name: /Data de nascimento/ }),
  dia: () => screen.getByLabelText('Dia'),
  mes: () => screen.getByLabelText('Mês'),
  ano: () => screen.getByLabelText('Ano'),
  nomeOrganizacao: () => screen.getByLabelText(/^Nome da organização/),
  descricao: () => screen.getByLabelText(/^Descrição/),
  cidade: () => screen.getByLabelText(/^Cidade/),
  uf: () => screen.getByLabelText(/^UF/),
  link: () => screen.getByLabelText(/^Link/),
  aceite: () => screen.getByRole('checkbox', { name: ACEITE }),
  enviar: () => screen.getByRole('button', { name: 'Enviar cadastro' }),
};

const botaoDoCampo = (elemento, nome) => within(elemento.parentElement).getByRole('button', { name: nome });

const estado = (texto) => {
  const item = screen.getAllByRole('listitem').find((li) => li.textContent.includes(texto));
  if (!item) throw new Error(`item "${texto}" não encontrado`);
  if (item.textContent.includes('Não atendido')) return 'Não atendido';
  if (item.textContent.includes('Atendido')) return 'Atendido';
  if (item.textContent.includes('Pendente')) return 'Pendente';
  return undefined;
};

const MARIA = {
  nome: 'Maria Souza',
  email: 'maria@exemplo.com',
  senha: 'Tsugira#2026a',
  dataNascimento: '1990-05-10',
  nomeOrganizacao: 'Coletivo Travessia',
  descricao: DESCRICAO,
  cidade: 'Recife',
  uf: 'PE',
  link: '',
  aceite: true,
};
const CRIADA = {
  id: 7,
  nome: 'Coletivo Travessia',
  descricao: DESCRICAO,
  cidade: 'Recife',
  uf: 'PE',
  link: null,
  status: 'PENDENTE',
  motivoRejeicao: null,
  criadoEm: '2026-12-01T10:00:00',
};
const ESTADO_DEPOIS_DO_CADASTRO = { mensagem: CADASTRO_RECEBIDO, email: 'maria@exemplo.com' };

function TelaDeLogin() {
  const { state } = useLocation();
  return (
    <>
      <h1>Tela de login</h1>
      <pre aria-label="Estado da navegação">{JSON.stringify(state ?? null)}</pre>
    </>
  );
}

// o AvisoDeSaida usa useBlocker, que só funciona com roteador de dados (classes.md, Modal)
let roteador;
function renderizar() {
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
          { path: '/cadastro/organizacao', element: <CadastroOrganizacaoPage /> },
          { path: '/entrar', element: <TelaDeLogin /> },
        ],
      },
    ],
    { initialEntries: ['/', '/cadastro/organizacao'], initialIndex: 1 },
  );
  return render(<RouterProvider router={roteador} />);
}

const estadoDaNavegacao = () => JSON.parse(screen.getByLabelText('Estado da navegação').textContent);

// a data aaaa-mm-dd é digitada em "Dia", "Mês" e "Ano", sem zero à esquerda; "Confirmar senha" recebe a mesma senha, salvo
// quando o teste passa confirmacao
async function preencher(user, dados = {}) {
  const v = { ...MARIA, ...dados };
  const confirmacao = 'confirmacao' in dados ? dados.confirmacao : v.senha;
  const [a, m, d] = v.dataNascimento ? v.dataNascimento.split('-') : ['', '', ''];
  const dia = 'dia' in dados ? dados.dia : d && String(Number(d));
  const mes = 'mes' in dados ? dados.mes : m && String(Number(m));
  const ano = 'ano' in dados ? dados.ano : a;
  if (v.nome) await user.type(campo.nome(), v.nome);
  if (v.email) await user.type(campo.email(), v.email);
  if (v.senha) await user.type(campo.senha(), v.senha);
  if (confirmacao) await user.type(campo.confirmacao(), confirmacao);
  if (dia) await user.type(campo.dia(), dia);
  if (mes) await user.type(campo.mes(), mes);
  if (ano) await user.type(campo.ano(), ano);
  if (v.nomeOrganizacao) await user.type(campo.nomeOrganizacao(), v.nomeOrganizacao);
  if (v.descricao) await user.type(campo.descricao(), v.descricao);
  if (v.cidade) await user.type(campo.cidade(), v.cidade);
  if (v.uf) await user.selectOptions(campo.uf(), v.uf);
  if (v.link) await user.type(campo.link(), v.link);
  if (v.aceite) await user.click(campo.aceite());
}

async function preencherEEnviar(user, dados) {
  await preencher(user, dados);
  await user.click(campo.enviar());
}

beforeEach(() => {
  vi.resetAllMocks();
  medidor.notas = {};
  medidor.avisos = {};
  medidor.chamadas = [];
  usuarioService.buscarEu.mockRejectedValue(erroApi(401, 'Sessão inválida.'));
  authService.consultarVazamento.mockResolvedValue({ vazada: false });
});

describe('CadastroOrganizacaoPage', () => {
  it('RF-03 / CA-1, CA-9, RS-12: cadastro válido envia responsavel e organizacao, sem a confirmação nem perfil, e vai ao login com a mensagem e o e-mail do responsável', async () => {
    organizacaoService.cadastrar.mockResolvedValue(CRIADA);
    const user = userEvent.setup();
    renderizar();

    await preencherEEnviar(user);

    expect(await screen.findByRole('heading', { name: 'Tela de login' })).toBeInTheDocument();
    expect(estadoDaNavegacao()).toEqual(ESTADO_DEPOIS_DO_CADASTRO);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(organizacaoService.cadastrar).toHaveBeenCalledOnce();
    const corpo = organizacaoService.cadastrar.mock.calls[0][0];
    expect(Object.keys(corpo).sort()).toEqual(['organizacao', 'responsavel']);
    expect(corpo.responsavel).toEqual({
      nome: 'Maria Souza',
      email: 'maria@exemplo.com',
      senha: 'Tsugira#2026a',
      dataNascimento: '1990-05-10',
      aceitePrivacidade: true,
    });
    expect(corpo.organizacao).toEqual(expect.objectContaining({ nome: 'Coletivo Travessia', descricao: DESCRICAO, cidade: 'Recife', uf: 'PE' }));
    expect(corpo.organizacao).not.toHaveProperty('status');
    // nenhuma sessão é aberta
    expect(authService.entrar).not.toHaveBeenCalled();
  });

  it('RNF-10 / CA-14: o título da aba é "Cadastrar organização · Tsugira", com um só <title>', async () => {
    renderizar();

    expect(screen.getByRole('heading', { level: 1, name: TITULO })).toBeInTheDocument();
    await waitFor(() => expect(document.title).toBe('Cadastrar organização · Tsugira'));
    expect(document.querySelectorAll('title')).toHaveLength(1);
  });

  it('RNF-10 / CA-14: o título ganha "Erro: " quando o envio é recusado e o perde quando o erro é corrigido', async () => {
    const user = userEvent.setup();
    renderizar();

    await preencherEEnviar(user, { nomeOrganizacao: '' });

    await waitFor(() => expect(document.title).toBe('Erro: Cadastrar organização · Tsugira'));
    expect(organizacaoService.cadastrar).not.toHaveBeenCalled();

    await user.type(campo.nomeOrganizacao(), 'Coletivo Travessia');

    await waitFor(() => expect(document.title).toBe('Cadastrar organização · Tsugira'));
  });

  describe('link completado (RF-03 / CA-3, RS-21, ADR-034)', () => {
    it.each([
      ['exemplo.org', 'https://exemplo.org'],
      ['www.exemplo.org', 'https://www.exemplo.org'],
    ])('RF-03 / CA-3, RS-21: o campo de link completa com https:// o endereço sem protocolo (ao sair do campo: %s)', async (digitado, completado) => {
      organizacaoService.cadastrar.mockResolvedValue({ ...CRIADA, link: completado });
      const user = userEvent.setup();
      renderizar();
      await preencher(user);

      await user.type(campo.link(), digitado);
      await user.tab();

      expect(campo.link()).toHaveValue(completado);
      expect(campo.link()).not.toHaveAttribute('aria-invalid', 'true');
      expect(screen.queryByText(MSG_LINK_INVALIDO)).not.toBeInTheDocument();

      await user.click(campo.enviar());

      expect(await screen.findByRole('heading', { name: 'Tela de login' })).toBeInTheDocument();
      expect(organizacaoService.cadastrar.mock.calls[0][0].organizacao.link).toBe(completado);
    });

    it('RF-03 / CA-3, RS-21: o campo de link completa com https:// o endereço sem protocolo (no envio, sem sair do campo: www.exemplo.org)', async () => {
      organizacaoService.cadastrar.mockResolvedValue({ ...CRIADA, link: 'https://www.exemplo.org' });
      const user = userEvent.setup();
      renderizar();
      await preencher(user, { aceite: false });
      await user.click(campo.aceite());

      // o link é o último campo digitado, e o envio é pelo Enter, ainda dentro dele
      await user.type(campo.link(), 'www.exemplo.org{Enter}');

      await waitFor(() => expect(organizacaoService.cadastrar).toHaveBeenCalledOnce());
      expect(organizacaoService.cadastrar.mock.calls[0][0].organizacao.link).toBe('https://www.exemplo.org');
    });

    it.each([
      ['http://exemplo.org', MSG_HTTP],
      ['javascript:alert(1)', MSG_LINK_INVALIDO],
      ['data:text/html,x', MSG_LINK_INVALIDO],
      ['meu site.org', MSG_LINK_INVALIDO],
      ['exemplo.org:8443', MSG_LINK_INVALIDO],
      ['maria@exemplo.org', MSG_LINK_INVALIDO],
      ['https://www.gov.br@site-falso.example', MSG_LINK_INVALIDO],
    ])('RF-03 / CA-3, RS-21: o campo de link não completa nem envia endereço recusado (%s)', async (digitado, mensagem) => {
      const user = userEvent.setup();
      renderizar();
      await preencher(user);

      await user.type(campo.link(), digitado);
      await user.tab();

      // o texto fica como foi digitado, sem https:// na frente, com a mensagem junto ao campo
      expect(campo.link()).toHaveValue(digitado);
      await waitFor(() => expect(campo.link()).toHaveAccessibleDescription(contem(mensagem)));

      await user.click(campo.enviar());

      await waitFor(() => expect(campo.link()).toHaveFocus());
      expect(campo.link()).toHaveValue(digitado);
      expect(campo.link()).toHaveAccessibleDescription(contem(mensagem));
      expect(organizacaoService.cadastrar).not.toHaveBeenCalled();
    });

    it('RF-03 / CA-3, RS-21, RNF-10 / CA-13: com a mensagem do link na tela, cada mudança a recalcula, sem mexer no texto digitado', async () => {
      const user = userEvent.setup();
      renderizar();

      await user.type(campo.link(), 'http://exemplo.org');
      await user.tab();
      await waitFor(() => expect(campo.link()).toHaveAccessibleDescription(contem(MSG_HTTP)));

      // apagando o "http://", o texto passa a "exemplo.org", que seria completado: a mensagem some, e o texto não muda
      await user.clear(campo.link());
      await user.type(campo.link(), 'exemplo.org');

      await waitFor(() => expect(campo.link()).not.toHaveAccessibleDescription(contem(MSG_HTTP)));
      expect(campo.link()).toHaveValue('exemplo.org');

      await user.type(campo.link(), ' x');

      await waitFor(() => expect(campo.link()).toHaveAccessibleDescription(contem(MSG_LINK_INVALIDO)));
      expect(campo.link()).toHaveValue('exemplo.org x');
    });

    it('RF-03 / CA-3, RNF-09 / CA-3: o link é opcional: sem "(obrigatório)", e vazio não mostra mensagem nem impede o cadastro', async () => {
      organizacaoService.cadastrar.mockResolvedValue(CRIADA);
      const user = userEvent.setup();
      renderizar();

      expect(campo.link()).not.toHaveAttribute('aria-required', 'true');
      expect(campo.link().labels[0]).not.toHaveTextContent('(obrigatório)');

      await user.click(campo.link());
      await user.tab();
      expect(campo.link()).not.toHaveAccessibleDescription(/.+/);

      await preencherEEnviar(user);

      expect(await screen.findByRole('heading', { name: 'Tela de login' })).toBeInTheDocument();
    });

    it('RF-03 / CA-3, RS-21: o 400 da API em organizacao.link aparece junto ao campo do link', async () => {
      organizacaoService.cadastrar.mockRejectedValue(erroApi(400, 'Um ou mais campos estão inválidos.', { 'organizacao.link': MSG_LINK_INVALIDO }));
      const user = userEvent.setup();
      renderizar();

      await preencherEEnviar(user, { link: 'https://exemplo.org' });

      await waitFor(() => expect(campo.link()).toHaveAccessibleDescription(contem(MSG_LINK_INVALIDO)));
    });
  });

  it('RS-17, RF-03 / CA-2: os erros de "campos" da API, com o caminho do corpo, aparecem ligados a cada campo', async () => {
    const campos = {
      'responsavel.email': 'Mensagem do servidor sobre o e-mail.',
      'responsavel.dataNascimento': MSG_IDADE,
      'organizacao.descricao': 'Mensagem do servidor sobre a descrição.',
      'organizacao.uf': 'Mensagem do servidor sobre a UF.',
    };
    organizacaoService.cadastrar.mockRejectedValue(erroApi(400, 'Um ou mais campos estão inválidos.', campos));
    const user = userEvent.setup();
    renderizar();

    await preencherEEnviar(user);

    await waitFor(() => expect(campo.descricao()).toHaveAccessibleDescription(contem(campos['organizacao.descricao'])));
    expect(campo.uf()).toHaveAccessibleDescription(contem(campos['organizacao.uf']));
    expect(campo.email()).toHaveAccessibleDescription(contem(campos['responsavel.email']));
    expect(campo.dia()).toHaveAccessibleDescription(contem(MSG_IDADE));
  });

  it('RS-17: campos da organização vazios ou fora das regras mostram o erro no campo e não chamam a API', async () => {
    const user = userEvent.setup();
    renderizar();

    await preencherEEnviar(user, { nomeOrganizacao: '', descricao: 'Curta demais', cidade: '', uf: '' });

    // as mensagens dos campos da organização não têm texto fixado nos requisitos
    await waitFor(() => expect(campo.nomeOrganizacao()).toHaveAccessibleDescription(/.+/));
    expect(campo.descricao()).toHaveAccessibleDescription(/.+/);
    expect(campo.cidade()).toHaveAccessibleDescription(/.+/);
    expect(campo.uf()).toHaveAccessibleDescription(/.+/);
    expect(organizacaoService.cadastrar).not.toHaveBeenCalled();
  });

  it('RS-17: dados do responsável fora das regras (nome vazio, e-mail "maria@", senha vazia) mostram o erro no campo e não chamam a API', async () => {
    const user = userEvent.setup();
    renderizar();

    await preencherEEnviar(user, { nome: '', email: 'maria@', senha: '', confirmacao: '' });

    // senha vazia continua com a mensagem do mínimo (decisão do usuário)
    await waitFor(() => expect(campo.senha()).toHaveAccessibleDescription(contem(MINIMO)));
    expect(campo.nome()).toHaveAccessibleDescription(/.+/);
    expect(campo.email()).toHaveAccessibleDescription(/.+/);
    expect(organizacaoService.cadastrar).not.toHaveBeenCalled();
  });

  it('erro: e-mail já cadastrado (409) mostra a mensagem da API e o botão volta a ficar disponível', async () => {
    organizacaoService.cadastrar.mockRejectedValue(erroApi(409, 'Este e-mail já está cadastrado.'));
    const user = userEvent.setup();
    renderizar();

    await preencherEEnviar(user);

    expect(await screen.findByText('Este e-mail já está cadastrado.')).toBeInTheDocument();
    expect(campo.enviar()).toBeEnabled();
  });

  it('erro inesperado: mostra a mensagem devolvida pela API', async () => {
    organizacaoService.cadastrar.mockRejectedValue(erroApi(500, MSG_INESPERADO));
    const user = userEvent.setup();
    renderizar();

    await preencherEEnviar(user);

    expect(await screen.findByText(MSG_INESPERADO)).toBeInTheDocument();
  });

  it('RF-03 / CA-7: tem o link "Já tem conta? Entrar", que leva ao login sem enviar nada', async () => {
    const user = userEvent.setup();
    renderizar();

    const link = screen.getByRole('link', { name: 'Entrar' });
    expect(link.closest('p')).toHaveTextContent(/Já tem conta\?\s*Entrar/);
    await user.click(link);

    expect(await screen.findByRole('heading', { name: 'Tela de login' })).toBeInTheDocument();
    expect(organizacaoService.cadastrar).not.toHaveBeenCalled();
  });

  it('RNF-10 / CA-7: com um campo alterado, "Já tem conta? Entrar" abre "Sair sem salvar?", e "Continuar preenchendo" mantém os valores', async () => {
    const user = userEvent.setup();
    renderizar();
    await user.type(campo.nomeOrganizacao(), 'Coletivo Travessia');

    await user.click(screen.getByRole('link', { name: 'Entrar' }));

    const janela = await screen.findByRole('dialog', { name: /Sair sem salvar\?/ });
    await user.click(within(janela).getByRole('button', { name: 'Continuar preenchendo' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(campo.nomeOrganizacao()).toHaveValue('Coletivo Travessia');
    expect(organizacaoService.cadastrar).not.toHaveBeenCalled();
  });

  describe('dados do responsável (RF-03 / CA-8)', () => {
    it('RF-03 / CA-8, RF-01 / CA-12, RS-17: enviando com as senhas diferentes, "As senhas ainda não são iguais." vira erro do campo e a API não é chamada', async () => {
      const user = userEvent.setup();
      renderizar();

      await preencherEEnviar(user, { confirmacao: 'Tsugira#2026b' });

      await waitFor(() => expect(campo.confirmacao()).toHaveAccessibleDescription(contem(AINDA_DIFERENTES)));
      expect(organizacaoService.cadastrar).not.toHaveBeenCalled();
    });

    it('RF-03 / CA-8, RF-01 / CA-12, RS-17: com "Confirmar senha" vazio, mostra "Confirme a senha." e a API não é chamada', async () => {
      const user = userEvent.setup();
      renderizar();

      await preencherEEnviar(user, { confirmacao: '' });

      await waitFor(() => expect(campo.confirmacao()).toHaveAccessibleDescription(contem(CONFIRME)));
      expect(organizacaoService.cadastrar).not.toHaveBeenCalled();
    });

    it('RF-03 / CA-8, RF-01 / CA-12: com o foco e menos caracteres, nada aparece; ao sair, "As senhas ainda não são iguais."; igualando, "As senhas são iguais."', async () => {
      const user = userEvent.setup();
      renderizar();
      await user.type(campo.senha(), 'Tsugira#2026a');

      await user.type(campo.confirmacao(), 'Tsu');
      expect(screen.queryByText(AINDA_DIFERENTES)).not.toBeInTheDocument();

      await user.tab();
      const aviso = await screen.findByText(AINDA_DIFERENTES);
      expect(aviso.closest('[aria-live="polite"]')).not.toBeNull();

      await user.type(campo.confirmacao(), 'gira#2026a');

      expect(await screen.findByText(IGUAIS)).toBeInTheDocument();
    });

    it('RF-01 / CA-15, RS-02: o formulário mostra a regra da senha: os seis itens pendentes desde o início, marcados ao digitar', async () => {
      const user = userEvent.setup();
      renderizar();

      ITENS.forEach((item) => expect(estado(item)).toBe('Pendente'));

      await user.type(campo.senha(), 'Tsugira#2026a');

      ITENS.forEach((item) => expect(estado(item)).toBe('Atendido'));
    });

    it('RS-02: o formulário bloqueia senha fora da política', async () => {
      const user = userEvent.setup();
      renderizar();

      await preencherEEnviar(user, { senha: 'abcdefg1' });

      await waitFor(() => expect(campo.senha()).toHaveAccessibleDescription(contem(COMPOSICAO)));
      expect(organizacaoService.cadastrar).not.toHaveBeenCalled();
    });

    it('RS-02: caractere fora do conjunto mostra o aviso ao digitar e ao colar, sem apagar o caractere', async () => {
      const user = userEvent.setup();
      renderizar();

      await user.type(campo.senha(), 'Tsugirá#2026a');

      expect(campo.senha()).toHaveValue('Tsugirá#2026a');
      expect(await screen.findByText(ACENTOS)).toBeInTheDocument();
      expect(screen.getByText(ACENTOS).closest('[aria-live="polite"]')).not.toBeNull();

      await user.clear(campo.senha());
      expect(screen.queryByText(ACENTOS)).not.toBeInTheDocument();
      await user.click(campo.senha());
      await user.paste('Tsugirá#2026a');

      expect(campo.senha()).toHaveValue('Tsugirá#2026a');
      expect(await screen.findByText(ACENTOS)).toBeInTheDocument();
    });

    it('RS-02: senha acima de 72 caracteres mostra o aviso na hora e bloqueia o envio, digitada ou colada, sem cortar o texto', async () => {
      const user = userEvent.setup();
      renderizar();

      await user.click(campo.senha());
      await user.paste(SENHA_73);

      expect(campo.senha()).toHaveValue(SENHA_73);
      expect(await screen.findByText(MAXIMO)).toBeInTheDocument();

      await preencherEEnviar(user, { senha: '', confirmacao: SENHA_73 });

      await waitFor(() => expect(campo.senha()).toHaveAccessibleDescription(contem(MAXIMO)));
      expect(organizacaoService.cadastrar).not.toHaveBeenCalled();
    });

    it('RF-01 / CA-18: o medidor recebe o nome e o e-mail do responsável como dados pessoais', async () => {
      const user = userEvent.setup();
      renderizar();

      await user.type(campo.nome(), 'Maria Silva');
      await user.type(campo.email(), 'maria@exemplo.com');
      await user.type(campo.senha(), 'Maria#2026');

      expect(await screen.findByText('Força da senha: fraca')).toBeInTheDocument();
      await waitFor(() =>
        expect(medidor.chamadas.at(-1)).toEqual(['Maria#2026', ['Maria Silva', 'Maria', 'Silva', 'maria@exemplo.com', 'maria']]),
      );
      // o nome da organização não é dado pessoal do responsável
      await user.type(campo.nomeOrganizacao(), 'Coletivo Travessia');
      await waitFor(() => expect(medidor.chamadas.at(-1)[1]).not.toContain('Coletivo Travessia'));
    });

    it('RF-03 / CA-8, RF-01 / CA-13: data inexistente e ano com 2 números mostram a mensagem e não chamam a API', async () => {
      const user = userEvent.setup();
      renderizar();

      await preencherEEnviar(user, { dia: '31', mes: '2', ano: '1990' });
      await waitFor(() => expect(campo.dia()).toHaveAccessibleDescription(contem('Informe uma data válida.')));

      await user.clear(campo.ano());
      await user.type(campo.ano(), '90');
      await user.click(campo.enviar());

      await waitFor(() => expect(campo.dia()).toHaveAccessibleDescription(contem('Informe o ano com 4 números, como 1990.')));
      expect(organizacaoService.cadastrar).not.toHaveBeenCalled();
    });

    it('RF-01 / CA-13, RNF-10 / CA-9: a data é pedida em "Dia", "Mês" e "Ano", com teclado numérico e sem calendário nativo', () => {
      const { container } = renderizar();

      expect(campo.data()).toBeInTheDocument();
      expect(campo.dia()).toHaveAttribute('inputmode', 'numeric');
      expect(campo.mes()).toHaveAttribute('inputmode', 'numeric');
      expect(campo.ano()).toHaveAttribute('inputmode', 'numeric');
      expect(container.querySelector('input[type="date"]')).toBeNull();
    });

    it('RS-46, RNF-09 / CA-5: no cadastro, colar funciona em Senha e não em Confirmar senha', async () => {
      const user = userEvent.setup();
      renderizar();

      await user.click(campo.senha());
      await user.paste('Tsugira#2026a');
      expect(campo.senha()).toHaveValue('Tsugira#2026a');

      await user.click(campo.confirmacao());
      await user.paste('Tsugira#2026a');

      expect(campo.confirmacao()).toHaveValue('');
      expect(await screen.findByText(AVISO_COLAR)).toBeInTheDocument();
      expect(fireEvent.paste(campo.confirmacao())).toBe(false);
      expect(fireEvent.paste(campo.senha())).toBe(true);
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

    it('RNF-09 / CA-1: "Mostrar senha" deixa a senha legível sem enviar; "Ocultar senha" volta a ocultar', async () => {
      const user = userEvent.setup();
      renderizar();
      await user.type(campo.senha(), 'Tsugira#2026a');

      await user.click(botaoDoCampo(campo.senha(), 'Mostrar senha'));
      expect(campo.senha()).toHaveAttribute('type', 'text');

      await user.click(botaoDoCampo(campo.senha(), 'Ocultar senha'));
      expect(campo.senha()).toHaveAttribute('type', 'password');
      expect(botaoDoCampo(campo.confirmacao(), 'Mostrar senha')).toBeInTheDocument();
      expect(organizacaoService.cadastrar).not.toHaveBeenCalled();
    });
  });

  // RS-47 (PS-16): os testes (a), (c), (g) e (h) de página, repetidos do cadastro de cidadão; o hook é o mesmo
  describe('senha vazada (RF-01 / CA-19, RS-46, RS-47), com o relógio simulado', () => {
    let user;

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

    const avancar = (ms) =>
      act(async () => {
        vi.advanceTimersByTime(ms);
      });
    async function digitarDevagar(texto, intervalo) {
      for (const [posicao, tecla] of [...texto].entries()) {
        if (posicao > 0) await avancar(intervalo);
        await user.type(campo.senha(), tecla);
      }
    }
    const consultas = () => authService.consultarVazamento.mock.calls.map(([dados]) => dados);
    const balao = () => screen.queryByText(AVISO_VAZADA);

    it('RS-47: 500 ms depois de parar de digitar, a senha dentro da regra é consultada; fora da regra, não', async () => {
      await montar();

      await user.type(campo.senha(), 'abcdefg1');
      await avancar(500);
      expect(authService.consultarVazamento).not.toHaveBeenCalled();

      await user.clear(campo.senha());
      await user.type(campo.senha(), 'Tsugira#2026a');
      await avancar(499);
      expect(authService.consultarVazamento).not.toHaveBeenCalled();

      await avancar(1);
      // só a senha no corpo: nada do nome, do e-mail nem da organização
      expect(consultas()).toEqual([{ senha: 'Tsugira#2026a' }]);
    });

    it('RS-47: sair do campo consulta a senha ainda não consultada, sem esperar a pausa', async () => {
      await montar();
      await user.type(campo.senha(), 'Senha123@x');
      await avancar(100);
      expect(authService.consultarVazamento).not.toHaveBeenCalled();

      await user.tab();
      expect(consultas()).toEqual([{ senha: 'Senha123@x' }]);

      await avancar(500);
      expect(consultas()).toEqual([{ senha: 'Senha123@x' }]);
    });

    it('RS-47: com o aviso de senha vazada, o cadastro continua com a mesma senha', async () => {
      authService.consultarVazamento.mockResolvedValue({ vazada: true });
      organizacaoService.cadastrar.mockResolvedValue(CRIADA);
      await montar();

      await preencher(user);
      await avancar(500);

      const regiao = screen.getByText(AVISO_VAZADA).closest('[aria-live="polite"]');
      expect(regiao).not.toBeNull();
      expect(campo.senha()).toHaveAccessibleDescription(contem(AVISO_VAZADA));
      expect(campo.senha()).not.toHaveAttribute('aria-invalid');

      await user.click(campo.enviar());
      await act(async () => {});

      expect(await screen.findByRole('heading', { name: 'Tela de login' })).toBeInTheDocument();
      expect(estadoDaNavegacao()).toEqual(ESTADO_DEPOIS_DO_CADASTRO);
      expect(organizacaoService.cadastrar.mock.calls[0][0].responsavel.senha).toBe('Tsugira#2026a');
    });

    it.each([
      ['serviço fora do ar, 503', () => Promise.reject(erroApi(503, INDISPONIVEL))],
      ['erro de rede', () => Promise.reject(erroApi(0, MSG_REDE))],
      ['sem resposta', () => new Promise(() => {})],
    ])('RS-47: sem resposta ou com erro da consulta, nenhum aviso aparece e o cadastro segue (%s)', async (_caso, resposta) => {
      authService.consultarVazamento.mockImplementation(resposta);
      organizacaoService.cadastrar.mockResolvedValue(CRIADA);
      await montar();

      await preencher(user);
      await avancar(500);

      expect(balao()).not.toBeInTheDocument();
      expect(campo.senha()).not.toHaveAttribute('aria-invalid');
      [INDISPONIVEL, MSG_REDE].forEach((mensagem) => expect(screen.queryByText(mensagem)).not.toBeInTheDocument());

      await user.click(campo.enviar());
      await act(async () => {});

      expect(await screen.findByRole('heading', { name: 'Tela de login' })).toBeInTheDocument();
      expect(organizacaoService.cadastrar).toHaveBeenCalledOnce();
    });

    it('RS-46: digitar a senha no cadastro só chama a consulta do RS-47, depois da pausa', async () => {
      const fetch = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('{}'));
      try {
        await montar();
        const chamadasDaSessao = usuarioService.buscarEu.mock.calls.length;

        await digitarDevagar('Tsugira#2026a', 300);
        expect(authService.consultarVazamento).not.toHaveBeenCalled();

        await avancar(500);
        expect(consultas()).toEqual([{ senha: 'Tsugira#2026a' }]);

        await user.type(campo.senha(), 'b');
        await user.tab();
        expect(consultas()).toEqual([{ senha: 'Tsugira#2026a' }, { senha: 'Tsugira#2026ab' }]);

        expect(fetch).not.toHaveBeenCalled();
        expect(organizacaoService.cadastrar).not.toHaveBeenCalled();
        expect(usuarioService.buscarEu).toHaveBeenCalledTimes(chamadasDaSessao);
        expect(authService.entrar).not.toHaveBeenCalled();
      } finally {
        fetch.mockRestore();
      }
    });
  });

  it('RS-30: o cadastro só pede nome, e-mail, senha, data de nascimento e o aceite, além dos dados da organização', () => {
    const { container } = renderizar();

    [campo.nome, campo.email, campo.senha, campo.confirmacao, campo.dia, campo.mes, campo.ano, campo.aceite].forEach((obter) =>
      expect(obter()).toBeInTheDocument(),
    );
    [campo.nomeOrganizacao, campo.descricao, campo.cidade, campo.uf, campo.link].forEach((obter) => expect(obter()).toBeInTheDocument());
    // 8 do responsável (a data em três) e 5 da organização: nada de CNPJ, telefone, endereço ou documento (P-4)
    expect(container.querySelectorAll('input, select, textarea')).toHaveLength(13);
  });

  it('RS-31: a caixa de aceite começa desmarcada, com o aviso de privacidade, e sem ela a API não é chamada', async () => {
    const user = userEvent.setup();
    renderizar();
    expect(campo.aceite()).not.toBeChecked();
    expect(screen.getByText(/Não pedimos documentos, endereço, telefone nem renda/)).toBeInTheDocument();

    await preencherEEnviar(user, { aceite: false });

    await waitFor(() => expect(campo.aceite()).toHaveAccessibleDescription(contem(MSG_ACEITE)));
    expect(organizacaoService.cadastrar).not.toHaveBeenCalled();
  });

  it('RNF-09 / CA-2: "Enviar cadastro" acionado duas vezes faz uma só chamada e fica desabilitado com aria-busy até a resposta', async () => {
    let rejeitar;
    organizacaoService.cadastrar.mockReturnValue(new Promise((_, rej) => (rejeitar = rej)));
    const user = userEvent.setup();
    renderizar();
    await preencher(user);

    await user.dblClick(campo.enviar());

    await waitFor(() => expect(campo.enviar()).toHaveAttribute('aria-busy', 'true'));
    expect(campo.enviar()).toBeDisabled();
    expect(organizacaoService.cadastrar).toHaveBeenCalledOnce();

    await act(async () => rejeitar(erroApi(409, 'Este e-mail já está cadastrado.')));

    expect(campo.enviar()).toBeEnabled();
    expect(campo.enviar()).not.toHaveAttribute('aria-busy');
  });

  it('RNF-09 / CA-3: todos os campos, menos o link, são obrigatórios, com "(obrigatório)" no rótulo e aria-required', () => {
    renderizar();

    for (const obter of [campo.nome, campo.email, campo.senha, campo.confirmacao, campo.nomeOrganizacao, campo.descricao, campo.cidade, campo.uf, campo.aceite]) {
      expect(obter()).toHaveAttribute('aria-required', 'true');
      expect(obter().labels[0]).toHaveTextContent('(obrigatório)');
    }
    expect(campo.data().querySelector('legend')).toHaveTextContent('(obrigatório)');
  });

  it('RNF-10 / CA-9: cada campo tem o autocomplete, o type e o inputmode da tabela', () => {
    renderizar();

    expect(campo.nome()).toHaveAttribute('autocomplete', 'name');
    expect(campo.email()).toHaveAttribute('type', 'email');
    expect(campo.email()).toHaveAttribute('autocomplete', 'email');
    expect(campo.email()).toHaveAttribute('inputmode', 'email');
    expect(campo.senha()).toHaveAttribute('autocomplete', 'new-password');
    expect(campo.confirmacao()).toHaveAttribute('autocomplete', 'new-password');
    expect(campo.nomeOrganizacao()).toHaveAttribute('autocomplete', 'organization');
    expect(campo.descricao()).toHaveAttribute('autocomplete', 'off');
    expect(campo.cidade()).toHaveAttribute('autocomplete', 'address-level2');
    expect(campo.uf()).toHaveAttribute('autocomplete', 'address-level1');
    expect(campo.link()).toHaveAttribute('type', 'url');
    expect(campo.link()).toHaveAttribute('inputmode', 'url');
    expect(campo.link()).toHaveAttribute('autocomplete', 'url');
  });

  describe('com a data de hoje fixada em 2026-12-01', () => {
    beforeEach(() => {
      vi.useFakeTimers({ toFake: ['Date'] });
      vi.setSystemTime(new Date(2026, 11, 1, 12, 0, 0));
    });

    afterEach(() => vi.useRealTimers());

    it('RF-02 / CA-6, RS-34: responsável nascido em 2008-12-02 vê a mensagem de idade e a API não é chamada', async () => {
      const user = userEvent.setup();
      renderizar();

      await preencherEEnviar(user, { dataNascimento: '2008-12-02' });

      await waitFor(() => expect(campo.dia()).toHaveAccessibleDescription(contem(MSG_IDADE)));
      expect(organizacaoService.cadastrar).not.toHaveBeenCalled();
    });
  });
});
