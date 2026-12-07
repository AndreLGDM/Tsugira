import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Outlet, RouterProvider, createMemoryRouter, useLocation } from 'react-router';

const usuarioService = vi.hoisted(() => ({ buscarEu: vi.fn(), cadastrarCidadao: vi.fn() }));
const authService = vi.hoisted(() => ({ entrar: vi.fn(), sair: vi.fn(), consultarVazamento: vi.fn() }));
const organizacaoService = vi.hoisted(() => ({ cadastrar: vi.fn() }));
vi.mock('../../services/usuarioService', () => ({ default: usuarioService, ...usuarioService }));
vi.mock('../../services/authService', () => ({ default: authService, ...authService }));
vi.mock('../../services/organizacaoService', () => ({ default: organizacaoService, ...organizacaoService }));
// cidade pela lista do IBGE (UC-02): o CampoDeCidade pede a lista da UF a municipioService.listarPorUf; aqui, recortes das listas
const municipioService = vi.hoisted(() => ({ listarPorUf: vi.fn() }));
vi.mock('../../services/municipioService', () => ({ default: municipioService, ...municipioService }));
const MUNICIPIOS = {
  PE: [
    { codigo: 2611606, nome: 'Recife' },
    { codigo: 2609600, nome: 'Olinda' },
    { codigo: 2602308, nome: 'Bonito' },
  ],
  SP: [{ codigo: 3550308, nome: 'São Paulo' }],
  MS: [{ codigo: 5002209, nome: 'Bonito' }],
};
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
// cenários da fatia 2 (RF-03 / CA-1): a mensagem diz onde acompanhar o resultado
const CADASTRO_RECEBIDO =
  'Cadastro recebido. Sua organização será analisada antes de poder publicar. Acompanhe o resultado em Minha organização, depois de entrar.';
const DICA_EMAIL = 'Use um e-mail diferente do da sua conta de cidadão.';
const DICA_LINK = 'Pode ser o site ou a página da organização numa rede social, como instagram.com/suaorganizacao. Se não tiver, deixe em branco.';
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
  // cidade pela lista do IBGE (RF-03 / CA-17): a cidade é um combobox, e a UF, o select "Estado (UF)", que vem antes dela
  cidade: () => screen.getByRole('combobox', { name: /^Cidade/ }),
  uf: () => screen.getByRole('combobox', { name: /^Estado \(UF\)/ }),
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
// RF-03 / CA-9 (cenários da fatia 2): quem entra depois do cadastro vai para "Minha organização"
const ESTADO_DEPOIS_DO_CADASTRO = { mensagem: CADASTRO_RECEBIDO, email: 'maria@exemplo.com', destino: '/minha-organizacao' };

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
          { path: '/cadastro', element: <h1>Tela do cadastro de cidadão</h1> },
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
  if (v.uf) await user.selectOptions(campo.uf(), v.uf);
  if (v.cidade) await user.type(campo.cidade(), v.cidade);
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
  municipioService.listarPorUf.mockImplementation(async (uf) => {
    if (!MUNICIPIOS[uf]) throw erroApi(404, 'Ocorreu um erro inesperado. Tente de novo mais tarde.');
    return MUNICIPIOS[uf];
  });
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

  it('RNF-10 / CA-14: envio recusado mostra o erro no campo e o título fica sem o prefixo Erro:, também depois de corrigido', async () => {
    const user = userEvent.setup();
    renderizar();

    await preencherEEnviar(user, { nomeOrganizacao: '' });

    await waitFor(() => expect(campo.nomeOrganizacao()).toHaveAccessibleDescription(/Erro:/));
    expect(document.title).toBe('Cadastrar organização · Tsugira');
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

      // toBeRequired cobre o atributo required e o aria-required
      expect(campo.link()).not.toBeRequired();
      expect(campo.link().labels[0]).not.toHaveTextContent('(obrigatório)');

      await user.click(campo.link());
      await user.tab();
      // RF-03 / CA-12: a descrição é só a dica, sem mensagem de erro
      expect(campo.link()).toHaveAccessibleDescription(DICA_LINK);
      expect(campo.link()).toBeValid();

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

  // Fase 7 (RF-01 / CA-24, vale para RF-03): o 500 deixou de mostrar a mensagem da API (ver o describe da Fase 7); o erro sem campo que
  // não é 5xx continua com ela
  it('erro inesperado: mostra a mensagem devolvida pela API', async () => {
    organizacaoService.cadastrar.mockRejectedValue(erroApi(404, 'Recurso não encontrado.'));
    const user = userEvent.setup();
    renderizar();

    await preencherEEnviar(user);

    expect(await screen.findByText('Recurso não encontrado.')).toBeInTheDocument();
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
    expect(screen.getByLabelText(/^CNPJ \(opcional\)/)).not.toBeRequired();
    // 8 do responsável (a data em três) e 6 da organização, com o CNPJ opcional (ADR-039 reverteu a P-4): nada de telefone,
    // endereço ou documento
    expect(container.querySelectorAll('input, select, textarea')).toHaveLength(14);
  });

  it('RS-31: a caixa de aceite começa desmarcada, com o aviso de privacidade, e sem ela a API não é chamada', async () => {
    const user = userEvent.setup();
    renderizar();
    expect(campo.aceite()).not.toBeChecked();
    expect(screen.getByText(/Para criar a conta da organização/)).toBeInTheDocument();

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
    // Fase 7 (RNF-09, F7-17): focável no carregando; o clique repetido continua recusado
    expect(campo.enviar()).toHaveAttribute('aria-disabled', 'true');
    expect(campo.enviar()).not.toHaveAttribute('disabled');
    await user.click(campo.enviar());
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

// Correções do portão de qualidade da fatia 2
describe('CadastroOrganizacaoPage, portão da fatia 2', () => {
  const ESPACOS = 'A senha não pode ter espaços.';
  const ESPACOS_E_ACENTOS = 'A senha não pode ter espaços nem acentos.';
  const OUTRO_CARACTERE = 'Use só letras sem acento, números e símbolos do teclado.';
  const SIMBOLOS = '!"#$%&\'()*+,-./:;<=>?@[\\]^_`{|}~';
  const JANELA = /Sair sem salvar\?\s*O que você preencheu será perdido\./;
  // decisão do usuário (2026-12-03, PR #23): o aviso fala dos dados da organização e do responsável, para análise e publicação
  const AVISO_PRIVACIDADE =
    'Para criar a conta da organização, guardamos o nome, o e-mail e a data de nascimento da pessoa responsável ' +
    '(a data só para confirmar que ela tem 18 anos ou mais) e o nome, a descrição, a cidade, a UF e o link da organização. ' +
    'A equipe do Tsugira usa esses dados para analisar o cadastro e pode escrever para o e-mail da pessoa responsável para confirmar o contato. ' +
    'Depois da aprovação, o nome e a descrição da organização aparecem para o público junto das oportunidades que ela publicar. ' +
    'Os dados da pessoa responsável não são publicados. ' +
    'Não pedimos documentos, endereço, telefone nem renda. ' +
    'Você pode corrigir os dados da organização em "Minha organização" e os seus em "Meus dados".';
  // user.type trata { e [ como teclas especiais: dobrados, viram o próprio caractere
  const literal = (texto) => texto.replace(/[{[]/g, '$&$&');

  // os mesmos casos do cadastro de cidadão (RS-02): a senha do responsável segue a mesma política
  it.each([
    ['Abc#123', '7 caracteres', MINIMO],
    [SENHA_73, '73 caracteres', MAXIMO],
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
  ])('RS-02, RS-17, RF-03 / CA-8: o formulário bloqueia senha do responsável fora da política (%#: %s)', async (senha, _caso, mensagem) => {
    const user = userEvent.setup();
    renderizar();

    await preencherEEnviar(user, { senha });

    await waitFor(() => expect(campo.senha()).toHaveAccessibleDescription(contem(mensagem)));
    expect(campo.senha()).toHaveAttribute('aria-invalid', 'true');
    expect(organizacaoService.cadastrar).not.toHaveBeenCalled();
  });

  it('RS-02: cada um dos 32 símbolos conta como símbolo na senha do responsável', async () => {
    organizacaoService.cadastrar.mockRejectedValue(erroApi(409, 'Este e-mail já está cadastrado.'));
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

      await waitFor(() => expect(organizacaoService.cadastrar).toHaveBeenCalledTimes(posicao + 1));
      expect(organizacaoService.cadastrar.mock.calls[posicao][0].responsavel.senha).toBe(senha);
    }
    expect(SIMBOLOS).toHaveLength(32);
  }, 30000);

  it('RS-31: o aviso de privacidade fala dos dados da organização e do responsável, para análise e publicação, sem inscrição em oportunidade, senha nem consulta de vazamento (PS-18)', () => {
    renderizar();

    // o texto exato, com "Minha organização" e "Meus dados" entre aspas simples ou duplas
    const aviso = screen.getByText((_conteudo, elemento) => elemento.tagName === 'P' && elemento.textContent.includes('Para criar a conta da organização'));
    const texto = aviso.textContent.replace(/\s+/g, ' ').trim();
    // as frases do PR #23 continuam; a lista dos dados guardados e a dos documentos mudam na fatia 6, com o CNPJ (teste "RS-52, RS-31")
    const semAspas = texto.replace(/'(Minha organização|Meus dados)'/g, '"$1"');
    AVISO_PRIVACIDADE.split(/(?<=\.) /)
      .filter((frase) => !frase.startsWith('Não pedimos documentos') && !frase.startsWith('Para criar a conta da organização'))
      .forEach((frase) => expect(semAspas).toContain(frase));
    expect(texto).not.toMatch(/inscreve/i);
    expect(texto).not.toMatch(/sua senha/i);
    expect(texto).not.toMatch(/protegida/i);
    expect(texto).not.toMatch(/vazamento/i);
  });

  // correção do /gate da publicação de teste (texto exato decidido): entre a frase do contato e a dos Estados Unidos, o uso do e-mail para entrar e para a nova senha
  it('RF-03 / CA-15, RS-31: o aviso de privacidade diz, uma única vez, depois da frase do contato, para que serve o e-mail da pessoa responsável e, em seguida, onde os dados ficam e quem envia o e-mail', () => {
    const FRASE_DO_EMAIL = 'A equipe do Tsugira usa esses dados para analisar o cadastro e pode escrever para o e-mail da pessoa responsável para confirmar o contato.';
    const FRASE_DO_ACESSO = 'Usamos o e-mail da pessoa responsável para ela entrar e, se ela pedir, para enviar o link de criar uma nova senha.';
    const FRASE_DOS_SERVIDORES =
      'No site publicado na internet, seus dados ficam guardados em servidores nos Estados Unidos, e o e-mail com o link de nova senha é enviado pelo Gmail, do Google.';
    renderizar();

    const aviso = screen.getByText((_conteudo, elemento) => elemento.tagName === 'P' && elemento.textContent.includes('Para criar a conta da organização'));
    const frases = aviso.textContent.replace(/\s+/g, ' ').trim().split(/(?<=\.) /);
    expect(frases.filter((frase) => frase === FRASE_DOS_SERVIDORES)).toHaveLength(1);
    expect(frases.filter((frase) => frase === FRASE_DO_ACESSO)).toHaveLength(1);
    expect(frases[frases.indexOf(FRASE_DO_EMAIL) + 1]).toBe(FRASE_DO_ACESSO);
    expect(frases[frases.indexOf(FRASE_DO_ACESSO) + 1]).toBe(FRASE_DOS_SERVIDORES);
    expect(document.body.textContent.split(FRASE_DO_ACESSO)).toHaveLength(2);
    expect(document.body.textContent.split(FRASE_DOS_SERVIDORES)).toHaveLength(2);
  });

  describe('validação ao sair do campo nos dados da organização (RNF-10 / CA-13)', () => {
    it.each([
      ['nomeOrganizacao', 'Nome da organização', 'X', 'a'],
      ['descricao', 'Descrição', 'curta', ' demais para a análise.'],
    ])('RNF-10 / CA-13: "%s" (%s) com "%s" mostra a mensagem ao sair do campo; ficando válido enquanto digita, ela some', async (chave, _rotulo, invalido, complemento) => {
      const user = userEvent.setup();
      renderizar();
      await user.type(campo[chave](), invalido);

      await user.tab();

      await waitFor(() => expect(campo[chave]()).toHaveAttribute('aria-invalid', 'true'));
      expect(campo[chave]()).toHaveAccessibleDescription(/Erro:/);

      await user.type(campo[chave](), complemento);

      await waitFor(() => expect(campo[chave]()).not.toHaveAttribute('aria-invalid'));
      expect(campo[chave]()).not.toHaveAccessibleDescription(/Erro:/);
      expect(organizacaoService.cadastrar).not.toHaveBeenCalled();
    });

    // cidade pela lista do IBGE: a cidade sai da tabela acima, porque agora é conferida com a lista da UF escolhida (RF-03 / CA-18)
    it('RNF-10 / CA-13, RF-03 / CA-18: "Cidade" com "Reci", fora da lista de PE, mostra "Escolha uma cidade da lista." ao sair do campo; completando "Recife", ela some', async () => {
      const user = userEvent.setup();
      renderizar();
      await user.selectOptions(campo.uf(), 'PE');
      await user.type(campo.cidade(), 'Reci');

      await user.tab();

      await waitFor(() => expect(campo.cidade()).toHaveAttribute('aria-invalid', 'true'));
      expect(campo.cidade()).toHaveAccessibleDescription(contem('Escolha uma cidade da lista.'));

      await user.type(campo.cidade(), 'fe');

      await waitFor(() => expect(campo.cidade()).not.toHaveAttribute('aria-invalid'));
      expect(campo.cidade()).not.toHaveAccessibleDescription(contem('Escolha uma cidade da lista.'));
      expect(organizacaoService.cadastrar).not.toHaveBeenCalled();
    });

    it('RNF-10 / CA-13: UF escolhida e depois deixada vazia mostra a mensagem ao sair do campo; escolhendo um estado, ela some', async () => {
      const user = userEvent.setup();
      renderizar();
      await user.selectOptions(campo.uf(), 'PE');
      await user.selectOptions(campo.uf(), '');

      await user.tab();

      await waitFor(() => expect(campo.uf()).toHaveAttribute('aria-invalid', 'true'));
      expect(campo.uf()).toHaveAccessibleDescription(/Erro:/);

      await user.selectOptions(campo.uf(), 'PE');

      await waitFor(() => expect(campo.uf()).not.toHaveAttribute('aria-invalid'));
      expect(campo.uf()).not.toHaveAccessibleDescription(/Erro:/);
    });

    it('RNF-10 / CA-13: focar os campos da organização e sair sem digitar não mostra mensagem', async () => {
      const user = userEvent.setup();
      renderizar();

      for (const obter of [campo.nomeOrganizacao, campo.descricao, campo.cidade, campo.uf]) {
        await user.click(obter());
      }
      await user.click(campo.link());

      for (const obter of [campo.nomeOrganizacao, campo.descricao, campo.cidade, campo.uf]) {
        expect(obter()).not.toHaveAttribute('aria-invalid');
      }
    });
  });

  describe('Cancelar (RNF-10 / CA-7)', () => {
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
      await user.type(campo.nomeOrganizacao(), 'Coletivo Travessia');

      await user.click(screen.getByRole('button', { name: 'Cancelar' }));

      const dialogo = await screen.findByRole('dialog');
      expect(dialogo).toHaveTextContent(JANELA);
      await user.click(within(dialogo).getByRole('button', { name: 'Continuar preenchendo' }));

      await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
      expect(campo.nomeOrganizacao()).toHaveValue('Coletivo Travessia');
      expect(roteador.state.location.pathname).toBe('/cadastro/organizacao');
    });

    it('RNF-10 / CA-7: com um campo alterado, "Sair sem salvar" volta à tela anterior sem chamar a API', async () => {
      const user = userEvent.setup();
      renderizar();
      await user.type(campo.email(), 'maria@exemplo.com');

      await user.click(screen.getByRole('button', { name: 'Cancelar' }));
      await user.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Sair sem salvar' }));

      expect(await screen.findByRole('heading', { name: 'Tela anterior' })).toBeInTheDocument();
      expect(organizacaoService.cadastrar).not.toHaveBeenCalled();
    });
  });

  // Nielsen 2: os campos agrupados em duas seções com título; fieldset com legend (papel "group")
  it('RNF-10: os campos ficam em duas seções com título, "Seus dados" (responsável) e "Dados da organização"', () => {
    renderizar();

    const seusDados = screen.getByRole('group', { name: 'Seus dados' });
    const daOrganizacao = screen.getByRole('group', { name: 'Dados da organização' });
    for (const rotulo of [/^Nome completo/, /^E-mail/, /^Senha/, /^Confirmar senha/, 'Dia', 'Mês', 'Ano']) {
      expect(within(seusDados).getByLabelText(rotulo)).toBeInTheDocument();
      expect(within(daOrganizacao).queryByLabelText(rotulo)).not.toBeInTheDocument();
    }
    for (const rotulo of [/^Nome da organização/, /^Descrição/, /^Estado \(UF\)/, /^Link/]) {
      expect(within(daOrganizacao).getByLabelText(rotulo)).toBeInTheDocument();
      expect(within(seusDados).queryByLabelText(rotulo)).not.toBeInTheDocument();
    }
    expect(within(daOrganizacao).getByRole('combobox', { name: /^Cidade/ })).toBeInTheDocument();
    expect(within(seusDados).queryByRole('combobox', { name: /^Cidade/ })).not.toBeInTheDocument();
    expect(depoisNoDocumento(seusDados, daOrganizacao)).toBe(true);
  });
});

// `b` vem depois de `a` na ordem do documento
function depoisNoDocumento(a, b) {
  return Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
}

// Cenários da fatia 2 (decisões do usuário em 2026-12-03): mensagem e destino depois do 201, contador da descrição, dica do
// link e a dica do e-mail do responsável (acréscimo do usuário, só texto de tela)
describe('CadastroOrganizacaoPage, cenários da fatia 2', () => {
  it('RF-03 / CA-1, CA-9: depois do 201, abre o login com a mensagem Cadastro recebido, o e-mail do responsável e o destino Minha organização', async () => {
    organizacaoService.cadastrar.mockResolvedValue(CRIADA);
    const user = userEvent.setup();
    renderizar();

    await preencherEEnviar(user);

    expect(await screen.findByRole('heading', { name: 'Tela de login' })).toBeInTheDocument();
    expect(estadoDaNavegacao()).toEqual({
      mensagem:
        'Cadastro recebido. Sua organização será analisada antes de poder publicar. Acompanhe o resultado em Minha organização, depois de entrar.',
      email: 'maria@exemplo.com',
      destino: '/minha-organizacao',
    });
    // o destino e o e-mail viajam no estado da navegação, nunca no endereço (RS-33)
    expect(roteador.state.location.search).toBe('');
    expect(authService.entrar).not.toHaveBeenCalled();
  });

  it('RF-03 / CA-11: o campo Descrição mostra o contador de caracteres, que acompanha a digitação e não impede passar de 1000', async () => {
    const user = userEvent.setup();
    renderizar();

    expect(campo.descricao()).toHaveAccessibleDescription(contem('0 de 1000 caracteres (mínimo 20)'));
    // o contador não é região viva: anunciaria cada letra
    expect(screen.getByText(contem('0 de 1000 caracteres (mínimo 20)')).closest('[aria-live]')).toBeNull();

    await user.type(campo.descricao(), 'Coletivo de costura');

    expect(campo.descricao()).toHaveAccessibleDescription(contem('19 de 1000 caracteres (mínimo 20)'));

    await user.clear(campo.descricao());
    await user.click(campo.descricao());
    await user.paste('a'.repeat(1001));

    expect(campo.descricao()).toHaveValue('a'.repeat(1001));
    expect(campo.descricao()).toHaveAccessibleDescription(contem('1001 de 1000 caracteres (mínimo 20)'));
  });

  it('RF-03 / CA-12: o campo Link mostra a dica e completa instagram.com/suaorganizacao com https://', async () => {
    const user = userEvent.setup();
    renderizar();

    expect(campo.link()).toHaveAccessibleDescription(contem(DICA_LINK));
    expect(campo.link()).not.toHaveAttribute('aria-required');

    await user.type(campo.link(), 'instagram.com/suaorganizacao');
    await user.tab();

    expect(campo.link()).toHaveValue('https://instagram.com/suaorganizacao');
    expect(campo.link()).not.toHaveAttribute('aria-invalid', 'true');
  });

  it('RF-03: o campo E-mail tem a dica Use um e-mail diferente do da sua conta de cidadão.', () => {
    renderizar();

    expect(screen.getByText(DICA_EMAIL)).toBeInTheDocument();
    const ids = (campo.email().getAttribute('aria-describedby') ?? '').split(' ').filter(Boolean);
    expect(ids.map((id) => document.getElementById(id)?.textContent ?? '').join(' ')).toContain(DICA_EMAIL);
  });
});


// Fatia 6: CNPJ opcional no cadastro (RF-03 / CA-14, RS-52, RS-17; UC-02)
describe('CadastroOrganizacaoPage, CNPJ (fatia 6)', () => {
  const DICA_CNPJ = 'Coletivos e grupos sem CNPJ também podem se cadastrar. Se tiver, digite com ou sem pontos, barra e traço.';
  const CNPJ_INVALIDO = 'CNPJ inválido. Confira os números e as letras ou deixe o campo em branco.';
  const campoCnpj = () => screen.getByLabelText(/^CNPJ/);
  const semPontuacao = (valor) => String(valor ?? '').replace(/[\s./-]/g, '').toUpperCase();

  it('RF-03 / CA-14: o campo "CNPJ (opcional)" não é obrigatório, não tem limite de caracteres e tem a dica ligada a ele', async () => {
    renderizar();

    const elemento = await screen.findByLabelText(/^CNPJ \(opcional\)/);
    expect(elemento).not.toBeRequired();
    expect(elemento).not.toHaveAttribute('aria-required', 'true');
    expect(elemento).not.toHaveAttribute('maxlength');
    expect(elemento).toHaveAccessibleDescription(expect.stringContaining(DICA_CNPJ));
  });

  it('RF-03 / CA-14, RS-17: com 11.222.333/0001-82, ao sair do campo, mostra a mensagem junto dele; ao enviar, não chama a API', async () => {
    const user = userEvent.setup();
    renderizar();
    await screen.findByLabelText(/^CNPJ/);

    await user.type(campoCnpj(), '11.222.333/0001-82');
    await user.tab();
    await waitFor(() => expect(campoCnpj()).toHaveAccessibleDescription(expect.stringContaining(CNPJ_INVALIDO)));

    await preencherEEnviar(user);
    expect(organizacaoService.cadastrar).not.toHaveBeenCalled();
  });

  it('RF-03 / CA-14: com o campo vazio, sair dele não mostra erro', async () => {
    const user = userEvent.setup();
    renderizar();
    await screen.findByLabelText(/^CNPJ/);

    await user.click(campoCnpj());
    await user.tab();

    expect(screen.queryByText(CNPJ_INVALIDO)).not.toBeInTheDocument();
  });

  it('RF-03 / CA-14: com o campo vazio, o cadastro vai sem CNPJ', async () => {
    organizacaoService.cadastrar.mockResolvedValue(CRIADA);
    const user = userEvent.setup();
    renderizar();

    await preencherEEnviar(user);

    await waitFor(() => expect(organizacaoService.cadastrar).toHaveBeenCalledOnce());
    expect(organizacaoService.cadastrar.mock.calls[0][0].organizacao.cnpj ?? '').toBe('');
  });

  it.each([
    ['11.222.333/0001-81', '11222333000181'],
    ['12.abc.345/01de-35', '12ABC34501DE35'],
  ])('RF-03 / CA-14, RS-52: com %s, o cadastro envia o CNPJ da organização', async (digitado, esperado) => {
    organizacaoService.cadastrar.mockResolvedValue(CRIADA);
    const user = userEvent.setup();
    renderizar();
    await screen.findByLabelText(/^CNPJ/);

    await user.type(campoCnpj(), digitado);
    await preencherEEnviar(user);

    await waitFor(() => expect(organizacaoService.cadastrar).toHaveBeenCalledOnce());
    const corpo = organizacaoService.cadastrar.mock.calls[0][0];
    expect(semPontuacao(corpo.organizacao.cnpj)).toBe(esperado);
    expect(corpo.responsavel).not.toHaveProperty('cnpj');
  });

  // 1ª rodada do /gate da fatia 6 (RS-52, "Quem vê o número"): junto do campo e no aviso de privacidade, sem dizer que nenhum documento é pedido
  it('RS-52, RS-31: o cadastro de organização diz quem vê o CNPJ', () => {
    renderizar();

    expect(campoCnpj()).toHaveAccessibleDescription(expect.stringContaining('equipe do Tsugira'));
    const aviso = screen.getByText((_conteudo, elemento) => elemento.tagName === 'P' && elemento.textContent.includes('Para criar a conta da organização'));
    const texto = aviso.textContent.replace(/\s+/g, ' ');
    expect(texto).toContain('CNPJ');
    expect(texto).toMatch(/equipe do Tsugira/);
    expect(texto).not.toMatch(/Não pedimos documentos/);
  });

  it('RF-03 / CA-14, RS-16: o 400 em campos.organizacao.cnpj aparece junto do campo "CNPJ"', async () => {
    organizacaoService.cadastrar.mockRejectedValue(erroApi(400, 'Dados inválidos.', { 'organizacao.cnpj': CNPJ_INVALIDO }));
    const user = userEvent.setup();
    renderizar();
    await screen.findByLabelText(/^CNPJ/);

    await user.type(campoCnpj(), '11222333000181');
    await preencherEEnviar(user);

    await waitFor(() => expect(campoCnpj()).toHaveAccessibleDescription(expect.stringContaining(CNPJ_INVALIDO)));
  });
});

// Ajustes de interface, item 15 (pedido do usuário, 2026-12-05): a mesma navegação "Tipo de conta" do cadastro de cidadão,
// com "Para uma organização" como página atual; o rodapé do cartão fica só com "Já tem conta? Entrar".
describe('CadastroOrganizacaoPage, ajustes de interface: abas do tipo de conta (RF-03 / CA-7, RNF-10 / CA-7, CA-17)', () => {
  const JANELA = /Sair sem salvar\?\s*O que você preencheu será perdido\./;
  const abas = () => screen.getByRole('navigation', { name: 'Tipo de conta' });
  const paraMim = () => within(abas()).getByRole('link', { name: /^Para mim/ });
  const paraOrganizacao = () => within(abas()).getByRole('link', { name: /^Para uma organização/ });

  it('RNF-10 / CA-18: tem a navegação "Tipo de conta" com exatamente os links "Para mim" (/cadastro) e "Para uma organização" (/cadastro/organizacao)', () => {
    renderizar();

    expect(within(abas()).getAllByRole('link')).toHaveLength(2);
    expect(paraMim()).toHaveAttribute('href', '/cadastro');
    expect(paraOrganizacao()).toHaveAttribute('href', '/cadastro/organizacao');
    expect(within(abas()).queryByRole('tab')).not.toBeInTheDocument();
  });

  it('RNF-10 / CA-18: cada aba tem a sua linha explicativa e um ícone decorativo (aria-hidden)', () => {
    renderizar();

    expect(paraMim()).toHaveTextContent('Para buscar e se inscrever em oportunidades.');
    expect(paraOrganizacao()).toHaveTextContent('Para publicar oportunidades gratuitas.');
    for (const link of [paraMim(), paraOrganizacao()]) {
      expect(link.querySelector('[aria-hidden="true"]')).not.toBeNull();
      expect(within(link).queryByRole('img')).not.toBeInTheDocument();
    }
  });

  it('RNF-10 / CA-18: em /cadastro/organizacao, "Para uma organização" tem aria-current="page" e "Para mim" não', () => {
    renderizar();

    expect(paraOrganizacao()).toHaveAttribute('aria-current', 'page');
    expect(paraMim()).not.toHaveAttribute('aria-current');
  });

  it('RNF-10 / CA-18: as abas ficam no topo, antes do primeiro campo do formulário', () => {
    renderizar();

    expect(abas().compareDocumentPosition(campo.nome()) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('RNF-10 / CA-18: o rodapé fica só com "Já tem conta? Entrar"', () => {
    renderizar();

    expect(screen.queryByRole('link', { name: 'Cadastrar uma organização' })).not.toBeInTheDocument();
    expect(screen.queryByText(/Representa uma organização\?/)).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Entrar' }).closest('p')).toHaveTextContent(/^Já tem conta\?\s*Entrar$/);
  });

  it('RF-01 / CA-10: sem nada digitado, "Para mim" vai direto ao cadastro de cidadão, sem "Sair sem salvar?"', async () => {
    const user = userEvent.setup();
    renderizar();

    await user.click(paraMim());

    expect(await screen.findByRole('heading', { name: 'Tela do cadastro de cidadão' })).toBeInTheDocument();
    expect(roteador.state.location.pathname).toBe('/cadastro');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('RNF-10 / CA-7: com o nome da organização digitado, "Para mim" abre "Sair sem salvar?"; "Continuar preenchendo" fica no cadastro com o valor', async () => {
    const user = userEvent.setup();
    renderizar();
    await user.type(campo.nomeOrganizacao(), 'Coletivo Travessia');

    await user.click(paraMim());

    const dialogo = await screen.findByRole('dialog', { name: 'Sair sem salvar?' });
    expect(dialogo).toHaveTextContent(JANELA);
    expect(roteador.state.location.pathname).toBe('/cadastro/organizacao');

    await user.click(within(dialogo).getByRole('button', { name: 'Continuar preenchendo' }));

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(roteador.state.location.pathname).toBe('/cadastro/organizacao');
    expect(campo.nomeOrganizacao()).toHaveValue('Coletivo Travessia');
    expect(paraOrganizacao()).toHaveAttribute('aria-current', 'page');
  });

  it('RNF-10 / CA-7: com o nome da organização digitado, "Para mim" e depois "Sair sem salvar" vai ao cadastro de cidadão sem chamar a API', async () => {
    const user = userEvent.setup();
    renderizar();
    await user.type(campo.nomeOrganizacao(), 'Coletivo Travessia');

    await user.click(paraMim());
    await user.click(within(await screen.findByRole('dialog', { name: 'Sair sem salvar?' })).getByRole('button', { name: 'Sair sem salvar' }));

    expect(await screen.findByRole('heading', { name: 'Tela do cadastro de cidadão' })).toBeInTheDocument();
    expect(roteador.state.location.pathname).toBe('/cadastro');
    expect(organizacaoService.cadastrar).not.toHaveBeenCalled();
  });
});

// cidade pela lista do IBGE (RF-03 / CA-16 a CA-18; RS-57; UC-02): a tela barra só o que sabe que não casa; sem lista, quem decide é o servidor
describe('CadastroOrganizacaoPage, cidade pela lista do IBGE (RF-03 / CA-16 a CA-18; RS-57)', () => {
  const ESCOLHA_DA_LISTA = 'Escolha uma cidade da lista.';
  // /gate da cidade pelo IBGE, rodada 1: mensagens sem a sigla; sem sugestão, o erro é a mensagem de bairros e distritos
  const NENHUMA =
    'Nenhuma cidade com esse nome nesse estado. Bairros e distritos não aparecem: escolha o município. No Distrito Federal, escolha Brasília.';
  const NAO_E_DE = 'Essa cidade não fica nesse estado. Escolha uma cidade da lista.';
  const SIGLAS = ['AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI', 'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO'];

  it('RF-03 / CA-17: "Estado (UF)" vem antes de "Cidade" e é um select nativo com as 27 UFs pelo nome e pela sigla, que envia a sigla', () => {
    renderizar();

    const uf = campo.uf();
    expect(uf.tagName).toBe('SELECT');
    expect(depoisNoDocumento(uf, campo.cidade())).toBe(true);
    const opcoes = [...uf.options].filter((opcao) => opcao.value);
    expect(opcoes.map((opcao) => opcao.value).sort()).toEqual([...SIGLAS].sort());
    for (const opcao of opcoes) expect(opcao.textContent).toMatch(new RegExp(String.raw`^\S.* \(${opcao.value}\)$`));
    expect(screen.getByRole('option', { name: 'Mato Grosso do Sul (MS)' })).toHaveValue('MS');
    expect(screen.getByRole('option', { name: 'Mato Grosso (MT)' })).toHaveValue('MT');
    expect(screen.getByRole('option', { name: 'Pernambuco (PE)' })).toHaveValue('PE');
  });

  it('RF-03 / CA-17: sem estado, "Cidade" continua focável com "Escolha primeiro o estado."; ao escolher "Pernambuco (PE)", pede a lista de PE, sem chamar a API do Tsugira', async () => {
    const user = userEvent.setup();
    renderizar();
    expect(campo.cidade()).toBeEnabled();
    expect(campo.cidade()).toHaveAccessibleDescription(contem('Escolha primeiro o estado.'));
    expect(municipioService.listarPorUf).not.toHaveBeenCalled();

    await user.selectOptions(campo.uf(), 'Pernambuco (PE)');

    await waitFor(() => expect(municipioService.listarPorUf).toHaveBeenCalledWith('PE'));
    expect(organizacaoService.cadastrar).not.toHaveBeenCalled();
  });

  it('RF-03 / CA-18, RS-17: com a lista carregada, "Ceilândia" com PE, sem sugestão, mostra como erro a mensagem de bairros e distritos junto do campo no envio, e a API não é chamada', async () => {
    const user = userEvent.setup();
    renderizar();

    await preencherEEnviar(user, { cidade: 'Ceilândia' });

    await waitFor(() => expect(campo.cidade()).toHaveAccessibleDescription(contem(NENHUMA)));
    expect(campo.cidade()).toHaveAttribute('aria-invalid', 'true');
    expect(organizacaoService.cadastrar).not.toHaveBeenCalled();
  });

  it('RF-03 / CA-16: cidade vazia mostra "Informe a cidade." junto do campo, e a API não é chamada', async () => {
    const user = userEvent.setup();
    renderizar();

    await preencherEEnviar(user, { cidade: '' });

    await waitFor(() => expect(campo.cidade()).toHaveAccessibleDescription(contem('Informe a cidade.')));
    expect(organizacaoService.cadastrar).not.toHaveBeenCalled();
  });

  it('RF-03 / CA-18, RS-12: "recife" vira "Recife" ao sair do campo, e o corpo leva só cidade e uf, sem código, marca nem naLista', async () => {
    organizacaoService.cadastrar.mockResolvedValue(CRIADA);
    const user = userEvent.setup();
    renderizar();

    await preencherEEnviar(user, { cidade: 'recife' });

    await waitFor(() => expect(organizacaoService.cadastrar).toHaveBeenCalledOnce());
    const { organizacao } = organizacaoService.cadastrar.mock.calls[0][0];
    expect(organizacao).toEqual(expect.objectContaining({ cidade: 'Recife', uf: 'PE' }));
    for (const campoDeMais of ['codigoIbge', 'codigo_ibge', 'municipio', 'cidadeForaDaLista', 'naLista']) expect(organizacao).not.toHaveProperty(campoDeMais);
  });

  it('RS-57, RF-03 / CA-18: sem a lista (falha ao carregar), a tela envia o que foi digitado, e o 400 em campos["organizacao.cidade"] aparece junto do campo', async () => {
    municipioService.listarPorUf.mockRejectedValue(erroApi(0, MSG_REDE));
    organizacaoService.cadastrar.mockRejectedValue(erroApi(400, 'Um ou mais campos estão inválidos.', { 'organizacao.cidade': ESCOLHA_DA_LISTA }));
    const user = userEvent.setup();
    renderizar();

    await preencherEEnviar(user, { cidade: 'Recif' });

    await waitFor(() => expect(organizacaoService.cadastrar).toHaveBeenCalledOnce());
    expect(organizacaoService.cadastrar.mock.calls[0][0].organizacao).toEqual(expect.objectContaining({ cidade: 'Recif', uf: 'PE' }));
    await waitFor(() => expect(campo.cidade()).toHaveAccessibleDescription(contem(ESCOLHA_DA_LISTA)));
    expect(campo.cidade()).toHaveAttribute('aria-invalid', 'true');
  });

  it('RF-03 / CA-18: com "Recife" em PE, trocar para "São Paulo (SP)" mantém o texto, mostra "Essa cidade não fica nesse estado. Escolha uma cidade da lista." e o envio não chama a API', async () => {
    const user = userEvent.setup();
    renderizar();
    await preencher(user);

    await user.selectOptions(campo.uf(), 'SP');

    await waitFor(() => expect(campo.cidade()).toHaveAccessibleDescription(contem(NAO_E_DE)));
    expect(campo.cidade()).toHaveValue('Recife');
    await user.click(campo.enviar());
    await waitFor(() => expect(campo.cidade()).toHaveAccessibleDescription(contem(ESCOLHA_DA_LISTA)));
    expect(organizacaoService.cadastrar).not.toHaveBeenCalled();
  });

  it('RF-03 / CA-18: com "Bonito" em PE, trocar para "Mato Grosso do Sul (MS)" mantém "Bonito", e o envio leva a sigla MS', async () => {
    organizacaoService.cadastrar.mockResolvedValue(CRIADA);
    const user = userEvent.setup();
    renderizar();
    await preencher(user, { cidade: 'Bonito' });

    await user.selectOptions(campo.uf(), 'Mato Grosso do Sul (MS)');
    await waitFor(() => expect(municipioService.listarPorUf).toHaveBeenCalledWith('MS'));
    await user.click(campo.enviar());

    await waitFor(() => expect(organizacaoService.cadastrar).toHaveBeenCalledOnce());
    expect(organizacaoService.cadastrar.mock.calls[0][0].organizacao).toEqual(expect.objectContaining({ cidade: 'Bonito', uf: 'MS' }));
  });
});

// Fase 6 (item 5 de cenarios/fase-6.md): resumo de erros no envio (RNF-10 / CA-21, CA-4; RS-17, RS-23; UC-02)
describe('CadastroOrganizacaoPage, resumo de erros (Fase 6; RNF-10 / CA-21)', () => {
  const resumo = () => screen.queryByRole('group', { name: /^Corrija \d+ campos? para continuar\.$/ });
  const linksDoResumo = () => within(resumo()).getAllByRole('link').map((link) => link.textContent.trim());
  const depois = (a, b) => Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);

  it('RNF-10 / CA-21: nome da organização e descrição vazios não chamam a API e mostram "Corrija 2 campos para continuar.", com o foco no aviso', async () => {
    const user = userEvent.setup();
    renderizar();

    await preencherEEnviar(user, { nomeOrganizacao: '', descricao: '' });

    await waitFor(() => expect(resumo()).toHaveFocus());
    expect(resumo()).toHaveAccessibleName('Corrija 2 campos para continuar.');
    expect(linksDoResumo()).toEqual(['Nome da organização', 'Descrição']);
    expect(campo.enviar().closest('form')).toContainElement(resumo());
    expect(depois(resumo(), campo.nome())).toBe(true);
    expect(campo.nomeOrganizacao()).toHaveAccessibleDescription(/.+/);
    expect(organizacaoService.cadastrar).not.toHaveBeenCalled();
  });

  it('RNF-10 / CA-21: escolher "Descrição" no resumo leva o foco ao campo, sem "Sair sem salvar?"', async () => {
    const user = userEvent.setup();
    renderizar();
    await preencherEEnviar(user, { nomeOrganizacao: '', descricao: '' });
    await waitFor(() => expect(resumo()).toHaveFocus());

    await user.click(within(resumo()).getByRole('link', { name: 'Descrição' }));

    expect(campo.descricao()).toHaveFocus();
    expect(roteador.state.location.pathname).toBe('/cadastro/organizacao');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('RNF-10 / CA-21, CA-4: com um só campo com erro, não há resumo e o foco vai para o campo', async () => {
    const user = userEvent.setup();
    renderizar();

    await preencherEEnviar(user, { nomeOrganizacao: '' });

    await waitFor(() => expect(campo.nomeOrganizacao()).toHaveFocus());
    expect(resumo()).not.toBeInTheDocument();
  });

  it('RNF-10 / CA-21, RS-17, RS-23: os erros do campos da API entram no resumo pelo nome da tela; a chave sem campo na tela fica de fora', async () => {
    const campos = {
      'responsavel.email': 'Mensagem do servidor sobre o e-mail.',
      'organizacao.descricao': 'Mensagem do servidor sobre a descrição.',
      'organizacao.status': 'Mensagem do servidor sobre um campo que a tela não tem.',
    };
    organizacaoService.cadastrar.mockRejectedValue(erroApi(400, 'Um ou mais campos estão inválidos.', campos));
    const user = userEvent.setup();
    renderizar();

    await preencherEEnviar(user);

    await waitFor(() => expect(resumo()).toHaveFocus());
    expect(resumo()).toHaveAccessibleName('Corrija 2 campos para continuar.');
    expect(linksDoResumo()).toEqual(['E-mail', 'Descrição']);
    expect(campo.email()).toHaveAccessibleDescription(contem(campos['responsavel.email']));
    expect(campo.descricao()).toHaveAccessibleDescription(contem(campos['organizacao.descricao']));
    for (const proibido of ['status', campos['organizacao.status'], campos['responsavel.email']]) expect(resumo().textContent).not.toContain(proibido);
  });

  // correção do /gate da Fase 6 (RNF-10 / CA-21, CA-13): enquanto o resumo está na tela, o erro mostrado ao sair de um campo entra nele
  it('RNF-10 / CA-21, CA-13: com o resumo na tela, "ftp://x" no Link e "123" no CNPJ entram no resumo ao sair de cada campo, na ordem da tela, e a contagem sobe sem mover o foco', async () => {
    const campoCnpj = () => screen.getByLabelText(/^CNPJ/);
    const user = userEvent.setup();
    renderizar();
    await preencherEEnviar(user, { nomeOrganizacao: '', descricao: '' });
    await waitFor(() => expect(resumo()).toHaveFocus());

    await user.type(campo.link(), 'ftp://x');
    await user.click(campoCnpj());

    await waitFor(() => expect(campo.link()).toHaveAccessibleDescription(contem(MSG_LINK_INVALIDO)));
    expect(resumo(), 'o resumo continua na tela').not.toBeNull();
    expect(resumo()).toHaveAccessibleName('Corrija 3 campos para continuar.');
    expect(linksDoResumo()).toEqual(['Nome da organização', 'Descrição', 'Link']);
    expect(campoCnpj()).toHaveFocus();

    await user.type(campoCnpj(), '123');
    await user.click(campo.nomeOrganizacao());

    await waitFor(() => expect(resumo()).toHaveAccessibleName('Corrija 4 campos para continuar.'));
    expect(linksDoResumo()).toEqual(['Nome da organização', 'Descrição', 'Link', 'CNPJ']);
    expect(campo.nomeOrganizacao()).toHaveFocus();
    expect(organizacaoService.cadastrar).not.toHaveBeenCalled();
  });
});

// Fase 7 (classes.md, "O que a Fase 7 (verificação) acrescentou"; UC-02, tabela "Na tela"): os 120 anos na data do responsável
// (RF-02 / CA-10) e o envio sem confirmação (RF-01 / CA-24, que vale para RF-03), no Alert de tipo alerta (RNF-10 / CA-23), reconhecido
// pelo data-icone do svg do IconeDoAviso (classes.md, IconeDoAviso)
describe('CadastroOrganizacaoPage, Fase 7', () => {
  const MSG_120_ANOS = 'A data indica mais de 120 anos. Confira o ano de nascimento.';
  const SEM_CONFIRMACAO = 'Não sabemos se a conta foi criada. Tente entrar com este e-mail antes de enviar de novo.';
  const MSG_SERVICO = 'O serviço não respondeu. Aguarde um minuto e tente de novo.';

  describe('com a data de hoje fixada em 2026-12-01', () => {
    beforeEach(() => {
      vi.useFakeTimers({ toFake: ['Date'] });
      vi.setSystemTime(new Date(2026, 11, 1, 12, 0, 0));
    });

    afterEach(() => vi.useRealTimers());

    it.each([
      ['1/12/1905', { dia: '1', mes: '12', ano: '1905' }, MSG_120_ANOS],
      ['10/5/1890', { dia: '10', mes: '5', ano: '1890' }, MSG_120_ANOS],
      ['10/5/9999 (comparação numérica)', { dia: '10', mes: '5', ano: '9999' }, MSG_IDADE],
    ])('RF-02 / CA-10: ano de nascimento com mais de 120 anos mostra a mensagem junto da data e não chama a API (%s)', async (_caso, data, mensagem) => {
      const user = userEvent.setup();
      renderizar();

      await user.type(campo.dia(), data.dia);
      await user.type(campo.mes(), data.mes);
      await user.type(campo.ano(), data.ano);
      await user.click(campo.nome());

      await waitFor(() => expect(campo.dia()).toHaveAccessibleDescription(contem(mensagem)));
      expect(within(campo.data()).getAllByText(mensagem)).toHaveLength(1);

      await preencherEEnviar(user, { dataNascimento: '' });

      expect(organizacaoService.cadastrar).not.toHaveBeenCalled();
    });
  });

  it.each([
    ['sem resposta aos 20 s ou sem rede (status 0)', erroApi(0, MSG_REDE)],
    ['500', erroApi(500, MSG_INESPERADO)],
    ['503 em text/html', erroApi(503, MSG_SERVICO)],
  ])(
    'RF-01 / CA-24: sem resposta aos 20 s, com 500 ou com 503 em text/html, o aviso de alerta Não sabemos se a conta foi criada, com o link Entrar e o foco, no lugar das mensagens de rede (%s)',
    async (_caso, erro) => {
      organizacaoService.cadastrar.mockRejectedValue(erro);
      const user = userEvent.setup();
      renderizar();

      await preencherEEnviar(user);

      const aviso = await screen.findByText(contem(SEM_CONFIRMACAO));
      const caixa = aviso.closest('[role="alert"]');
      expect(caixa).not.toBeNull();
      expect(caixa).toHaveTextContent(SEM_CONFIRMACAO);
      expect(within(caixa).getByRole('link', { name: 'Entrar' })).toHaveAttribute('href', '/entrar');
      expect(caixa.querySelector('svg[aria-hidden="true"]')).toHaveAttribute('data-icone', 'alerta');
      await waitFor(() => expect(caixa).toHaveFocus());
      expect(caixa.closest('form')).toContainElement(campo.enviar());
      for (const mensagem of [MSG_REDE, MSG_INESPERADO, MSG_SERVICO]) expect(screen.queryByText(contem(mensagem))).not.toBeInTheDocument();
      expect(campo.nomeOrganizacao()).toHaveValue(MARIA.nomeOrganizacao);
      expect(campo.email()).toHaveValue(MARIA.email);
      expect(campo.enviar()).toBeEnabled();
    },
  );

  // 1ª rodada do /gate da Fase 7: o aviso fica junto do botão de envio, logo antes dele ou da área que o contém, como no FormularioDaSenha
  it('RF-01 / CA-24: o aviso Não sabemos se a conta foi criada vem no DOM imediatamente antes do botão de envio (ou da área do botão)', async () => {
    organizacaoService.cadastrar.mockRejectedValue(erroApi(500, MSG_INESPERADO));
    const user = userEvent.setup();
    renderizar();

    await preencherEEnviar(user);

    const caixa = (await screen.findByText(contem(SEM_CONFIRMACAO))).closest('[role="alert"]');
    expect(caixa.nextElementSibling?.contains(campo.enviar()), 'o elemento logo depois do aviso não é o botão de envio nem a área dele').toBe(true);
  });

  it('RF-01 / CA-24: o link Entrar do aviso leva a /entrar sem abrir "Sair sem salvar?"', async () => {
    organizacaoService.cadastrar.mockRejectedValue(erroApi(0, MSG_REDE));
    const user = userEvent.setup();
    renderizar();
    await preencherEEnviar(user);
    const caixa = (await screen.findByText(contem(SEM_CONFIRMACAO))).closest('[role="alert"]');

    await user.click(within(caixa).getByRole('link', { name: 'Entrar' }));

    expect(await screen.findByRole('heading', { name: 'Tela de login' })).toBeInTheDocument();
    expect(screen.queryByRole('dialog', { name: /Sair sem salvar\?/ })).not.toBeInTheDocument();
  });

  it('RF-01 / CA-24: com 409, a mensagem de sempre, sem o aviso de alerta', async () => {
    organizacaoService.cadastrar.mockRejectedValue(erroApi(409, 'Este e-mail já está cadastrado.'));
    const user = userEvent.setup();
    renderizar();

    await preencherEEnviar(user);

    expect(await screen.findByText('Este e-mail já está cadastrado.')).toBeInTheDocument();
    expect(screen.queryByText(contem(SEM_CONFIRMACAO))).not.toBeInTheDocument();
  });
});
