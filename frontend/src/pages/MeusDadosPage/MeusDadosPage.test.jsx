import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RouterProvider, createMemoryRouter, useLocation } from 'react-router';

const usuarioService = vi.hoisted(() => ({ buscarEu: vi.fn(), atualizarEu: vi.fn(), alterarSenha: vi.fn(), excluirConta: vi.fn() }));
const organizacaoService = vi.hoisted(() => ({ buscarMinha: vi.fn() }));
const authService = vi.hoisted(() => ({ entrar: vi.fn(), sair: vi.fn(), consultarVazamento: vi.fn() }));
vi.mock('../../services/usuarioService', () => ({ default: usuarioService, ...usuarioService }));
vi.mock('../../services/organizacaoService', () => ({ default: organizacaoService, ...organizacaoService }));
vi.mock('../../services/authService', () => ({ default: authService, ...authService }));
// a conta em memória do SessaoProvider: o medidor usa o nome e o e-mail dela (RF-05 / CA-9) e o rascunho é guardado nela (RF-06 / CA-8)
const sessao = vi.hoisted(() => ({
  usuario: null,
  carregando: false,
  temRascunho: false,
  guardarRascunho: vi.fn(),
  retomarRascunho: vi.fn(() => null),
  formularioAlterado: false,
  marcarFormularioAlterado: vi.fn(),
  sair: vi.fn(),
  esquecer: vi.fn(),
}));
vi.mock('../../SessaoProvider', () => ({ default: ({ children }) => children, useSessao: () => sessao }));
const medidor = vi.hoisted(() => ({ chamadas: [] }));
vi.mock('@zxcvbn-ts/core', () => ({
  ZxcvbnFactory: class {
    check(senha, dadosPessoais = []) {
      medidor.chamadas.push([senha, dadosPessoais]);
      return { score: 0, feedback: { warning: null, suggestions: [] }, sequence: [] };
    }
  },
}));
vi.mock('@zxcvbn-ts/language-common', () => ({ adjacencyGraphs: {}, dictionary: {} }));
vi.mock('@zxcvbn-ts/language-en', () => ({ dictionary: {}, translations: {} }));
vi.mock('@zxcvbn-ts/language-pt-br', () => ({ dictionary: {}, translations: {} }));

import MeusDadosPage from './MeusDadosPage';

const CARREGAR_FALHOU = 'Não foi possível carregar. Verifique sua conexão e tente de novo.';
// RF-05 / CA-12 (alterado na Fase 6, item 4 de cenarios/fase-6.md): para CIDADAO e ORGANIZACAO, o link leva direto ao caso da Ajuda
const DICA_EMAIL = 'O e-mail não pode ser trocado. Se estiver errado, veja o que fazer na Ajuda.';
// RF-05 / CA-12 (1ª rodada do /gate da fatia 6; alterada na Fase 6)
const DICA_NASCIMENTO = 'A data de nascimento não pode ser trocada. Se estiver errada, veja o que fazer na Ajuda.';
const LINK_DA_DICA = 'veja o que fazer na Ajuda';
const CASO_DA_AJUDA = '/ajuda#email-ou-data-errados';
// RF-05 / CA-12 (Fase 6): o ADMIN tem dicas próprias, sem link
const DICA_EMAIL_ADMIN = 'O e-mail do administrador é definido na instalação e não pode ser trocado aqui.';
const DICA_NASCIMENTO_ADMIN = 'A data de nascimento do administrador é definida na instalação e não pode ser trocada aqui.';
const ATUALIZADOS = 'Dados atualizados.';
const SENHA_ALTERADA = 'Senha alterada.';
const SENHA_INCORRETA = 'Senha atual incorreta.';
const MUITAS_TENTATIVAS = 'Muitas tentativas. Aguarde 15 minutos e tente de novo.';
const AINDA_DIFERENTES = 'As senhas ainda não são iguais.';
const COMPOSICAO = 'A senha deve ter pelo menos uma letra maiúscula, uma minúscula, um número e um símbolo.';
const ACENTOS = 'A senha não pode ter acentos.';
const MAXIMO = 'A senha pode ter até 72 caracteres.';
const IGUAL_ATUAL = 'A nova senha é igual à atual. Você pode mantê-la, mas é mais seguro escolher outra.';
const AVISO_COLAR = 'Digite a senha de novo para confirmar.';
const AVISO_VAZADA = 'Esta senha já apareceu em vazamentos de dados. Recomendamos escolher outra.';
const DICA_ANTIGA = 'Mínimo de 8 caracteres, com letra maiúscula, letra minúscula, número e símbolo.';
const TROCA_SEM_CONFIRMACAO =
  'Não sabemos se a senha foi alterada. Na próxima vez que entrar, tente primeiro a nova senha. Se não der certo, use a anterior.';
const MANTIVEMOS = 'Mantivemos o que você tinha preenchido. Confira e envie de novo.';
// RF-27 / CA-1 e CA-9 (janela revista na fatia 6)
const TITULO_EXCLUSAO = 'Excluir a sua conta no Tsugira?';
const TEXTO_CIDADA =
  'Seus dados e todas as suas inscrições serão apagados, inclusive as já aceitas, e as vagas ficam livres para outras pessoas. Esta ação não pode ser desfeita.';
const TEXTO_ORGANIZACAO =
  'Seus dados, a organização "Coletivo Travessia" e todas as oportunidades dela saem do Tsugira. Quem se inscreveu vai ver a oportunidade como indisponível. Esta ação não pode ser desfeita.';
const TEXTO_ORGANIZACAO_SEM_NOME = 'Seus dados, a sua organização e todas as oportunidades dela saem do Tsugira.';
const EXCLUSAO_SEM_CONFIRMACAO =
  'Não sabemos se a sua conta foi excluída. Abra Meus dados de novo: se a página pedir para entrar, a exclusão deu certo; se os seus dados aparecerem, tente excluir de novo.';
const CONTA_EXCLUIDA = 'Sua conta foi excluída.';
const DADOS_MUDARAM = 'Os dados da oportunidade mudaram. Confira de novo.';
const MSG_REDE = 'Não foi possível conectar. Verifique sua internet e tente de novo.';
const SENHA_73 = 'Aa1!' + 'b'.repeat(69);
const SENHA_72 = 'Aa1!' + 'b'.repeat(68);

const erroApi = (status, mensagem, campos) => Object.assign(new Error(mensagem), { status, mensagem, campos });
const textoDe = (elemento) => elemento.textContent.replace(/\s+/g, ' ').trim();
const textoCompleto = (texto) => (_conteudo, elemento) =>
  elemento.textContent.replace(/\s+/g, ' ').trim() === texto &&
  ![...elemento.children].some((filho) => filho.textContent.replace(/\s+/g, ' ').trim() === texto);
const depois = (a, b) => Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);

// UsuarioResponse de "Meus dados" (UC-05): com a data de nascimento, sem a senha
const MARIA = { id: 1, nome: 'Maria Souza', email: 'maria@exemplo.com', dataNascimento: '1990-05-10', perfil: 'CIDADAO', ativo: true };
const ANA = { id: 5, nome: 'Ana Lima', email: 'ana@exemplo.com', dataNascimento: '1985-03-20', perfil: 'ORGANIZACAO', ativo: true };
const CARLA = { id: 9, nome: 'Carla Mendes', email: 'carla@tsugira.exemplo', dataNascimento: null, perfil: 'ADMIN', ativo: true };
const TRAVESSIA = { id: 7, nome: 'Coletivo Travessia', status: 'APROVADA', cidade: 'Recife', uf: 'PE' };

const campo = {
  nome: () => screen.getByLabelText(/^Nome/),
  email: () => screen.getByLabelText(/^E-mail/),
  nascimento: () => screen.getByLabelText(/^Data de nascimento/),
  salvar: () => screen.getByRole('button', { name: 'Salvar' }),
  senhaAtual: () => screen.getByLabelText(/^Senha atual/),
  novaSenha: () => screen.getByLabelText(/^Nova senha/),
  confirmacao: () => screen.getByLabelText(/^Confirmar nova senha/),
};
const formDosDados = () => campo.nome().closest('form');
const formDaSenha = () => campo.senhaAtual().closest('form');
// o botão da troca é o envio do formulário de senha (o rótulo é apresentação, sem texto no contrato)
const botaoDaTroca = () => formDaSenha().querySelector('button[type="submit"]');

// a página inicial de mentira mostra o estado que a exclusão manda (RF-27 / CA-1)
function TelaInicial() {
  const { state } = useLocation();
  return (
    <>
      <h1>Página inicial</h1>
      <pre aria-label="Estado da navegação">{JSON.stringify(state ?? null)}</pre>
    </>
  );
}

let roteador;
// RF-32 / CA-5: a Ajuda abre a página com o fragmento da seção (`/meus-dados#trocar-senha`)
function renderizar(entrada = '/meus-dados') {
  roteador = createMemoryRouter(
    [
      { path: '/meus-dados', element: <MeusDadosPage /> },
      { path: '/', element: <TelaInicial /> },
      { path: '/ajuda', element: <h1>Ajuda</h1> },
    ],
    { initialEntries: [entrada] },
  );
  return render(<RouterProvider router={roteador} />);
}

async function aberta(usuario = MARIA, entrada) {
  sessao.usuario = usuario;
  usuarioService.buscarEu.mockResolvedValue(usuario);
  renderizar(entrada);
  await screen.findByDisplayValue(usuario.nome);
}

async function trocarSenha(user, { atual = 'Tsugira#2026a', nova = 'Travessia#2027', confirmacao = nova } = {}) {
  if (atual) await user.type(campo.senhaAtual(), atual);
  if (nova) await user.type(campo.novaSenha(), nova);
  if (confirmacao) await user.type(campo.confirmacao(), confirmacao);
  await user.click(botaoDaTroca());
}

async function abrirExclusao(user) {
  await user.click(screen.getByRole('button', { name: 'Excluir minha conta' }));
  return screen.findByRole('dialog', { name: TITULO_EXCLUSAO });
}
const senhaDaJanela = (janela) => within(janela).getByLabelText(/^Senha atual/);
const excluirNaJanela = (user, janela) => user.click(within(janela).getByRole('button', { name: 'Excluir minha conta' }));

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
  medidor.chamadas = [];
  sessao.usuario = MARIA;
  sessao.retomarRascunho.mockReturnValue(null);
  authService.consultarVazamento.mockResolvedValue({ vazada: false });
  organizacaoService.buscarMinha.mockResolvedValue(TRAVESSIA);
});

describe('MeusDadosPage: carregar (UC-05)', () => {
  it('RNF-10 / CA-8: enquanto a API não responde, mostra "Carregando..."', async () => {
    usuarioService.buscarEu.mockReturnValue(new Promise(() => {}));
    renderizar();

    expect(await screen.findByText('Carregando...')).toBeInTheDocument();
    expect(screen.queryByLabelText(/^Nome/)).not.toBeInTheDocument();
  });

  it('RNF-10 / CA-8: com erro de rede, mostra a mensagem e "Tentar de novo", que refaz a chamada e mostra os dados', async () => {
    usuarioService.buscarEu.mockRejectedValueOnce(erroApi(0, MSG_REDE)).mockResolvedValueOnce(MARIA);
    const user = userEvent.setup();
    renderizar();

    expect(await screen.findByText(CARREGAR_FALHOU)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Tentar de novo' }));

    expect(await screen.findByDisplayValue('Maria Souza')).toBeInTheDocument();
    expect(usuarioService.buscarEu).toHaveBeenCalledTimes(2);
  });

  it('RF-05 / CA-1, RNF-10 / CA-5, CA-6: mostra nome, e-mail, data de nascimento e perfil, sem senha', async () => {
    await aberta();

    expect(campo.nome()).toHaveValue('Maria Souza');
    expect(campo.email()).toHaveValue('maria@exemplo.com');
    expect(campo.nascimento()).toHaveValue('10/05/1990');
    expect(document.body.textContent).toContain('Cidadão');
    expect(document.body.textContent).not.toContain('CIDADAO');
  });

  it('RF-05 / CA-5: e-mail e data de nascimento são somente leitura; o nome é editável', async () => {
    await aberta();

    expect(campo.email()).toHaveAttribute('readonly');
    expect(campo.nascimento()).toHaveAttribute('readonly');
    expect(campo.nome()).not.toHaveAttribute('readonly');
  });

  // Fase 6 (RF-05 / CA-12 alterado): o link deixou de ser "Ajuda" para /ajuda e passou a "veja o que fazer na Ajuda", para o caso
  it('RF-05 / CA-12: o e-mail tem a dica com o link "veja o que fazer na Ajuda" para o caso da Ajuda, ligada ao campo por aria-describedby', async () => {
    await aberta();

    expect(campo.email()).toHaveAccessibleDescription(expect.stringContaining(DICA_EMAIL));
    const dica = screen.getByText(textoCompleto(DICA_EMAIL));
    expect(within(dica).getByRole('link', { name: LINK_DA_DICA })).toHaveAttribute('href', CASO_DA_AJUDA);
  });

  it('RF-05 / CA-12: a data de nascimento tem a dica com o link "veja o que fazer na Ajuda" para o caso da Ajuda, ligada ao campo por aria-describedby', async () => {
    await aberta();

    expect(campo.nascimento()).toHaveAccessibleDescription(expect.stringContaining(DICA_NASCIMENTO));
    const dica = screen.getByText(textoCompleto(DICA_NASCIMENTO));
    expect(within(dica).getByRole('link', { name: LINK_DA_DICA })).toHaveAttribute('href', CASO_DA_AJUDA);
  });

  it('RF-05 / CA-11: os dados, a troca de senha e, separada no fim, a seção "Excluir conta", nesta ordem', async () => {
    await aberta();

    const titulo = screen.getByRole('heading', { name: 'Excluir conta' });
    const excluir = screen.getByRole('button', { name: 'Excluir minha conta' });
    expect(formDosDados()).not.toBe(formDaSenha());
    expect(depois(campo.nome(), campo.senhaAtual())).toBe(true);
    expect(depois(campo.confirmacao(), titulo)).toBe(true);
    expect(depois(titulo, excluir)).toBe(true);
    expect(formDosDados().contains(excluir) || formDaSenha().contains(excluir)).toBe(false);
  });

  it('RF-05 / CA-11, RF-27 / CA-7: para o ADMIN, a seção "Excluir conta" não aparece', async () => {
    await aberta(CARLA);

    expect(screen.queryByRole('heading', { name: 'Excluir conta' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Excluir minha conta' })).not.toBeInTheDocument();
    expect(campo.senhaAtual()).toBeInTheDocument();
  });

  it('RNF-10 / CA-14: o título da aba é o título principal seguido de " · Tsugira"', async () => {
    await aberta();

    const titulo = screen.getByRole('heading', { level: 1 });
    await waitFor(() => expect(document.title).toBe(`${titulo.textContent} · Tsugira`));
  });
});

describe('MeusDadosPage: editar o nome (UC-06)', () => {
  it('RF-05 / CA-2, CA-5, RS-12: "Salvar" envia só o nome e mostra "Dados atualizados." fora da troca de senha', async () => {
    usuarioService.atualizarEu.mockResolvedValue({ ...MARIA, nome: 'Maria Souza Lima' });
    const user = userEvent.setup();
    await aberta();

    await user.clear(campo.nome());
    await user.type(campo.nome(), 'Maria Souza Lima');
    await user.click(campo.salvar());

    const mensagem = await screen.findByText(ATUALIZADOS);
    expect(usuarioService.atualizarEu).toHaveBeenCalledOnce();
    expect(usuarioService.atualizarEu.mock.calls[0][0]).toEqual({ nome: 'Maria Souza Lima' });
    // RF-05 / CA-11: nenhuma mensagem de um formulário aparece no outro
    expect(formDaSenha()).not.toContainElement(mensagem);
    expect(screen.queryByText(SENHA_ALTERADA)).not.toBeInTheDocument();
  });

  it('RF-05 / CA-11, RS-16: o 400 em campos.nome aparece junto do campo "Nome"', async () => {
    usuarioService.atualizarEu.mockRejectedValue(erroApi(400, 'Dados inválidos.', { nome: 'O nome deve ter de 2 a 120 caracteres.' }));
    const user = userEvent.setup();
    await aberta();

    await user.clear(campo.nome());
    await user.type(campo.nome(), 'Maria Souza Lima');
    await user.click(campo.salvar());

    await waitFor(() => expect(campo.nome()).toHaveAccessibleDescription(expect.stringContaining('O nome deve ter de 2 a 120 caracteres.')));
    expect(screen.queryByText(ATUALIZADOS)).not.toBeInTheDocument();
  });

  it('RF-05 / CA-11: a falha de envio dos dados aparece junto de "Salvar", não na troca de senha', async () => {
    usuarioService.atualizarEu.mockRejectedValue(erroApi(0, MSG_REDE));
    const user = userEvent.setup();
    await aberta();

    await user.clear(campo.nome());
    await user.type(campo.nome(), 'Maria Souza Lima');
    await user.click(campo.salvar());

    const alerta = await screen.findByText(MSG_REDE);
    expect(formDosDados()).toContainElement(alerta);
    expect(formDaSenha()).not.toContainElement(alerta);
  });

  it('RF-06 / CA-8, RS-07: o 401 de "Salvar" guarda o rascunho com o nome e sem nenhum campo de senha', async () => {
    usuarioService.atualizarEu.mockRejectedValue(erroApi(401, 'Sessão inválida.'));
    const user = userEvent.setup();
    await aberta();

    await user.type(campo.senhaAtual(), 'Tsugira#2026a');
    await user.clear(campo.nome());
    await user.type(campo.nome(), 'Maria Souza Lima');
    await user.click(campo.salvar());

    await waitFor(() => expect(sessao.guardarRascunho).toHaveBeenCalledOnce());
    const [caminho, valores] = sessao.guardarRascunho.mock.calls[0];
    expect(caminho).toBe('/meus-dados');
    expect(valores).toEqual(expect.objectContaining({ nome: 'Maria Souza Lima' }));
    expect(JSON.stringify(valores)).not.toMatch(/senha|Tsugira#2026a/i);
  });

  it('RF-06 / CA-8: com rascunho, a página volta com o nome preenchido, as senhas vazias e "Mantivemos o que você tinha preenchido."', async () => {
    sessao.retomarRascunho.mockImplementation((caminho) => (caminho === '/meus-dados' ? { nome: 'Maria Souza Lima' } : null));
    usuarioService.buscarEu.mockResolvedValue(MARIA);
    renderizar();

    expect(await screen.findByDisplayValue('Maria Souza Lima')).toBeInTheDocument();
    expect(screen.getByText(MANTIVEMOS)).toBeInTheDocument();
    expect(campo.senhaAtual()).toHaveValue('');
    expect(campo.novaSenha()).toHaveValue('');
    expect(usuarioService.atualizarEu).not.toHaveBeenCalled();
  });
});

describe('MeusDadosPage: trocar a senha (UC-07)', () => {
  it('RF-05 / CA-7, RNF-10 / CA-9: "Senha atual", "Nova senha" e "Confirmar nova senha", de senha, com o autocomplete certo', async () => {
    await aberta();

    expect(campo.senhaAtual()).toHaveAttribute('type', 'password');
    expect(campo.senhaAtual()).toHaveAttribute('autocomplete', 'current-password');
    expect(campo.novaSenha()).toHaveAttribute('type', 'password');
    expect(campo.novaSenha()).toHaveAttribute('autocomplete', 'new-password');
    expect(campo.confirmacao()).toHaveAttribute('type', 'password');
    expect(campo.confirmacao()).toHaveAttribute('autocomplete', 'new-password');
  });

  it('RF-05 / CA-7, CA-9: "Nova senha" não tem dica em texto e tem a lista de regras; "Senha atual" não tem lista', async () => {
    await aberta();

    expect(document.body.textContent).not.toContain(DICA_ANTIGA);
    // uma única lista de regras na página, a de "Nova senha", entre ela e "Confirmar nova senha"
    const itens = screen.getAllByText('Pelo menos 8 caracteres', { exact: false });
    expect(itens).toHaveLength(1);
    expect(depois(campo.novaSenha(), itens[0])).toBe(true);
    expect(depois(itens[0], campo.confirmacao())).toBe(true);
  });

  it('RF-05 / CA-9: o medidor recebe o nome e o e-mail da conta: Maria Souza, Maria, Souza, maria@exemplo.com e maria', async () => {
    const user = userEvent.setup();
    await aberta();
    await act(() => vi.dynamicImportSettled());

    await user.type(campo.novaSenha(), 'Travessia#2027');

    await waitFor(() => expect(medidor.chamadas.length).toBeGreaterThan(0));
    const [, dadosPessoais] = medidor.chamadas.at(-1);
    expect([...dadosPessoais].sort()).toEqual(['Maria', 'Maria Souza', 'Souza', 'maria', 'maria@exemplo.com'].sort());
  });

  it('RF-05 / CA-7, RF-01 / CA-12: com senhas diferentes, mostra "As senhas ainda não são iguais." e, ao enviar, não chama a API', async () => {
    const user = userEvent.setup();
    await aberta();

    await trocarSenha(user, { nova: 'Travessia#2027', confirmacao: 'Travessia#2028' });

    expect(await screen.findByText(AINDA_DIFERENTES)).toBeInTheDocument();
    expect(usuarioService.alterarSenha).not.toHaveBeenCalled();
  });

  it('RF-05 / CA-9, RS-02: "Senha atual" com acento mostra o aviso na hora, sem apagar; ao enviar, vira erro do campo e a API não é chamada', async () => {
    const user = userEvent.setup();
    await aberta();

    await user.type(campo.senhaAtual(), 'Tsugirá#2026a');
    expect(screen.getByText(ACENTOS)).toBeInTheDocument();
    expect(campo.senhaAtual()).toHaveValue('Tsugirá#2026a');

    await user.type(campo.novaSenha(), 'Travessia#2027');
    await user.type(campo.confirmacao(), 'Travessia#2027');
    await user.click(botaoDaTroca());

    await waitFor(() => expect(campo.senhaAtual()).toHaveAccessibleDescription(expect.stringContaining(ACENTOS)));
    expect(usuarioService.alterarSenha).not.toHaveBeenCalled();
  });

  it.each([
    [73, SENHA_73, true],
    [72, SENHA_72, false],
  ])('RF-05 / CA-9: "Senha atual" com %i caracteres mostra o aviso de senha longa só acima de 72, sem cortar', async (_tamanho, senha, comAviso) => {
    const user = userEvent.setup();
    await aberta();

    await user.click(campo.senhaAtual());
    await user.paste(senha);

    expect(campo.senhaAtual()).toHaveValue(senha);
    if (comAviso) expect(screen.getByText(MAXIMO)).toBeInTheDocument();
    else expect(screen.queryByText(MAXIMO)).not.toBeInTheDocument();
  });

  it('RF-05 / CA-9, RS-17: com Travessia2027 (sem símbolo), mostra a regra de composição junto de "Nova senha" e não chama a API', async () => {
    const user = userEvent.setup();
    await aberta();

    await trocarSenha(user, { nova: 'Travessia2027' });

    await waitFor(() => expect(campo.novaSenha()).toHaveAccessibleDescription(expect.stringContaining(COMPOSICAO)));
    expect(usuarioService.alterarSenha).not.toHaveBeenCalled();
  });

  it('RF-05 / CA-10, RS-47: nova senha igual à atual mostra o aviso e não impede a troca', async () => {
    usuarioService.alterarSenha.mockResolvedValue(undefined);
    const user = userEvent.setup();
    await aberta();

    await user.type(campo.senhaAtual(), 'Tsugira#2026a');
    await user.type(campo.novaSenha(), 'Tsugira#2026a');
    expect(await screen.findByText(IGUAL_ATUAL)).toBeInTheDocument();
    await user.type(campo.confirmacao(), 'Tsugira#2026a');
    await user.click(botaoDaTroca());

    await waitFor(() => expect(usuarioService.alterarSenha).toHaveBeenCalledOnce());
    expect(usuarioService.alterarSenha.mock.calls[0][0]).toEqual({ senhaAtual: 'Tsugira#2026a', novaSenha: 'Tsugira#2026a' });
  });

  it('RF-05 / CA-3, CA-8, CA-11, RS-33: com o 200, envia só a senha atual e a nova, mostra "Senha alterada." fora dos dados e esvazia os três campos', async () => {
    usuarioService.alterarSenha.mockResolvedValue(undefined);
    const user = userEvent.setup();
    await aberta();

    await trocarSenha(user);

    const mensagem = await screen.findByText(SENHA_ALTERADA);
    expect(usuarioService.alterarSenha.mock.calls[0][0]).toEqual({ senhaAtual: 'Tsugira#2026a', novaSenha: 'Travessia#2027' });
    expect(formDosDados()).not.toContainElement(mensagem);
    expect(screen.queryByText(ATUALIZADOS)).not.toBeInTheDocument();
    expect(campo.senhaAtual()).toHaveValue('');
    expect(campo.novaSenha()).toHaveValue('');
    expect(campo.confirmacao()).toHaveValue('');
  });

  it('RS-40: depois de trocar a senha, a pessoa continua na sessão', async () => {
    usuarioService.alterarSenha.mockResolvedValue(undefined);
    const user = userEvent.setup();
    await aberta();

    await trocarSenha(user);

    await screen.findByText(SENHA_ALTERADA);
    expect(sessao.sair).not.toHaveBeenCalled();
    expect(sessao.esquecer).not.toHaveBeenCalled();
    expect(roteador.state.location.pathname).toBe('/meus-dados');
  });

  // S3 (1ª rodada do /gate da fatia 6): o gerenciador de senhas liga a senha nova à conta pelo e-mail
  it('RF-05 / CA-7, RNF-10 / CA-9: o formulário da troca tem um campo oculto com autocomplete="username" e o e-mail da conta', async () => {
    await aberta();

    const usuario = formDaSenha().querySelector('input[autocomplete="username"]');
    expect(usuario).not.toBeNull();
    expect(usuario).toHaveValue('maria@exemplo.com');
    // não é um segundo campo "E-mail" para quem usa leitor de tela
    expect(screen.getAllByLabelText(/^E-mail/)).toHaveLength(1);
  });

  it('RF-05 / CA-4, CA-11, RS-32: o 400 "Senha atual incorreta." aparece junto de "Senha atual"', async () => {
    usuarioService.alterarSenha.mockRejectedValue(erroApi(400, 'Dados inválidos.', { senhaAtual: SENHA_INCORRETA }));
    const user = userEvent.setup();
    await aberta();

    await trocarSenha(user, { atual: 'errada123' });

    await waitFor(() => expect(campo.senhaAtual()).toHaveAccessibleDescription(expect.stringContaining(SENHA_INCORRETA)));
    expect(screen.queryByText(SENHA_ALTERADA)).not.toBeInTheDocument();
  });

  it('RS-04, RF-05 / CA-11: o 429 aparece junto do botão da troca, não no formulário dos dados', async () => {
    usuarioService.alterarSenha.mockRejectedValue(erroApi(429, MUITAS_TENTATIVAS));
    const user = userEvent.setup();
    await aberta();

    await trocarSenha(user);

    const alerta = await screen.findByText(MUITAS_TENTATIVAS);
    expect(formDaSenha()).toContainElement(alerta);
    expect(formDosDados()).not.toContainElement(alerta);
  });

  it.each([
    ['falha de rede', 0],
    ['resposta 500', 500],
  ])('RF-05 / CA-13, RNF-10 / CA-16: com %s, o aviso "Não sabemos se a senha foi alterada." aparece junto do botão, com o foco, e esvazia as senhas', async (_caso, status) => {
    usuarioService.alterarSenha.mockRejectedValue(erroApi(status, MSG_REDE));
    const user = userEvent.setup();
    await aberta();

    await trocarSenha(user);

    const aviso = await screen.findByText(textoCompleto(TROCA_SEM_CONFIRMACAO));
    const caixa = aviso.closest('[role="alert"]') ?? aviso;
    await waitFor(() => expect(caixa).toHaveFocus());
    expect(formDaSenha()).toContainElement(caixa);
    expect(document.body.textContent).not.toContain(MSG_REDE);
    expect(campo.senhaAtual()).toHaveValue('');
    expect(campo.novaSenha()).toHaveValue('');
    expect(campo.confirmacao()).toHaveValue('');
    expect(botaoDaTroca()).toBeEnabled();
  });

  // Fase 7 (RNF-10 / CA-23; classes.md, FormularioDaSenha): o aviso passa de Alert tipo="erro" a tipo="alerta" (data-icone="alerta")
  it('RNF-10 / CA-23: o aviso "Não sabemos se a senha foi alterada." é do tipo alerta, com role alert e o ícone de alerta', async () => {
    usuarioService.alterarSenha.mockRejectedValue(erroApi(0, MSG_REDE));
    const user = userEvent.setup();
    await aberta();

    await trocarSenha(user);

    const aviso = await screen.findByText(textoCompleto(TROCA_SEM_CONFIRMACAO));
    const caixa = aviso.closest('[role="alert"]');
    expect(caixa).not.toBeNull();
    expect(caixa.querySelector('svg[aria-hidden="true"]')).toHaveAttribute('data-icone', 'alerta');
  });

  it('RNF-09 / CA-2: enquanto a troca não responde, o botão fica desabilitado, com aria-busy, e um segundo clique não envia de novo', async () => {
    const resposta = adiada();
    usuarioService.alterarSenha.mockReturnValue(resposta.promise);
    const user = userEvent.setup();
    await aberta();

    await trocarSenha(user);

    // Fase 7 (RNF-09, F7-17): o Button no carregando continua focável: aria-disabled no lugar do atributo disabled
    expect(botaoDaTroca()).toHaveAttribute('aria-disabled', 'true');
    expect(botaoDaTroca()).not.toHaveAttribute('disabled');
    expect(botaoDaTroca()).toHaveAttribute('aria-busy', 'true');
    await user.click(botaoDaTroca());
    expect(usuarioService.alterarSenha).toHaveBeenCalledOnce();

    await act(async () => resposta.resolve(undefined));
    expect(await screen.findByText(SENHA_ALTERADA)).toBeInTheDocument();
  });

  it('RNF-09 / CA-5, RS-46: colar funciona em "Senha atual" e "Nova senha" e é bloqueado em "Confirmar nova senha"', async () => {
    const user = userEvent.setup();
    await aberta();

    await user.click(campo.senhaAtual());
    await user.paste('Tsugira#2026a');
    await user.click(campo.novaSenha());
    await user.paste('Travessia#2027');
    await user.click(campo.confirmacao());
    await user.paste('Travessia#2027');

    expect(campo.senhaAtual()).toHaveValue('Tsugira#2026a');
    expect(campo.novaSenha()).toHaveValue('Travessia#2027');
    expect(campo.confirmacao()).toHaveValue('');
    expect(screen.getByText(AVISO_COLAR)).toBeInTheDocument();
  });

  it('RNF-09 / CA-5, RS-46: os três campos de senha não deixam copiar nem recortar', async () => {
    await aberta();

    for (const elemento of [campo.senhaAtual(), campo.novaSenha(), campo.confirmacao()]) {
      fireEvent.change(elemento, { target: { value: 'Tsugira#2026a' } });
      expect(fireEvent.copy(elemento)).toBe(false);
      expect(fireEvent.cut(elemento)).toBe(false);
    }
  });

  describe('senha vazada (RF-05 / CA-10, RS-46, RS-47), com o relógio simulado', () => {
    let user;

    // como no cadastro: o medidor é carregado com o relógio de verdade e só então o relógio passa a ser simulado
    async function montar() {
      await aberta();
      await act(() => vi.dynamicImportSettled());
      vi.useFakeTimers({ shouldClearNativeTimers: true });
      globalThis.jest = { advanceTimersByTime: (ms) => vi.advanceTimersByTime(ms) };
      user = userEvent.setup({ advanceTimers: (ms) => vi.advanceTimersByTime(ms) });
    }

    afterEach(() => {
      delete globalThis.jest;
      vi.useRealTimers();
    });

    const avancar = (ms) =>
      act(async () => {
        vi.advanceTimersByTime(ms);
      });
    const consultas = () => authService.consultarVazamento.mock.calls.map(([dados]) => dados);
    async function digitarDevagar(texto, intervalo) {
      for (const [posicao, tecla] of [...texto].entries()) {
        if (posicao > 0) await avancar(intervalo);
        await user.type(campo.novaSenha(), tecla);
      }
    }

    it('RS-46: digitar a "Nova senha" só chama a consulta do RS-47, depois da pausa', async () => {
      const fetch = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('{}'));
      try {
        await montar();
        const buscas = usuarioService.buscarEu.mock.calls.length;

        await digitarDevagar('Tsugira#2026a', 300);
        expect(authService.consultarVazamento).not.toHaveBeenCalled();

        await avancar(500);
        expect(consultas()).toEqual([{ senha: 'Tsugira#2026a' }]);

        await user.type(campo.novaSenha(), 'b');
        await user.tab();
        expect(consultas()).toEqual([{ senha: 'Tsugira#2026a' }, { senha: 'Tsugira#2026ab' }]);

        expect(fetch).not.toHaveBeenCalled();
        expect(usuarioService.alterarSenha).not.toHaveBeenCalled();
        expect(usuarioService.atualizarEu).not.toHaveBeenCalled();
        expect(usuarioService.buscarEu).toHaveBeenCalledTimes(buscas);
        expect(authService.entrar).not.toHaveBeenCalled();
      } finally {
        fetch.mockRestore();
      }
    });

    it('RS-47 (c): sair do campo consulta a senha ainda não consultada, sem esperar a pausa', async () => {
      await montar();

      await user.type(campo.novaSenha(), 'Senha123@x');
      await avancar(200);
      expect(authService.consultarVazamento).not.toHaveBeenCalled();
      await user.tab();
      expect(consultas()).toEqual([{ senha: 'Senha123@x' }]);

      await avancar(500);
      expect(consultas()).toEqual([{ senha: 'Senha123@x' }]);
    });

    it('RS-47 (a): Senha123@x digitada em "Nova senha" e parada: 1 consulta depois de 500 ms e o balão; saindo do campo, continua 1', async () => {
      authService.consultarVazamento.mockResolvedValue({ vazada: true });
      await montar();

      await user.type(campo.novaSenha(), 'Senha123@x');
      await avancar(499);
      expect(authService.consultarVazamento).not.toHaveBeenCalled();
      await avancar(1);

      expect(consultas()).toEqual([{ senha: 'Senha123@x' }]);
      expect(screen.getByText(AVISO_VAZADA)).toBeInTheDocument();
      expect(campo.novaSenha()).toHaveAccessibleDescription(expect.stringContaining(AVISO_VAZADA));
      await user.tab();
      expect(consultas()).toEqual([{ senha: 'Senha123@x' }]);
    });

    it('RS-47: "Senha atual" não é consultada', async () => {
      await montar();

      await user.type(campo.senhaAtual(), 'Tsugira#2026a');
      await avancar(500);
      await user.tab();
      await avancar(500);

      expect(authService.consultarVazamento).not.toHaveBeenCalled();
    });

    it('RS-47 (g): com o aviso de senha vazada, a troca segue', async () => {
      authService.consultarVazamento.mockResolvedValue({ vazada: true });
      usuarioService.alterarSenha.mockResolvedValue(undefined);
      await montar();

      await user.type(campo.senhaAtual(), 'Tsugira#2026a');
      await user.type(campo.novaSenha(), 'Senha123@x');
      await avancar(500);
      await user.type(campo.confirmacao(), 'Senha123@x');
      await user.click(botaoDaTroca());

      await waitFor(() => expect(usuarioService.alterarSenha).toHaveBeenCalledOnce());
    });

    it('RS-47 (h): sem resposta do serviço (503), nenhum balão aparece e a troca segue', async () => {
      authService.consultarVazamento.mockRejectedValue(erroApi(503, 'A consulta de senha vazada está indisponível agora.'));
      usuarioService.alterarSenha.mockResolvedValue(undefined);
      await montar();

      await user.type(campo.senhaAtual(), 'Tsugira#2026a');
      await user.type(campo.novaSenha(), 'Senha123@x');
      await avancar(500);
      expect(screen.queryByText(AVISO_VAZADA)).not.toBeInTheDocument();
      await user.type(campo.confirmacao(), 'Senha123@x');
      await user.click(botaoDaTroca());

      await waitFor(() => expect(usuarioService.alterarSenha).toHaveBeenCalledOnce());
    });
  });
});

describe('MeusDadosPage: excluir a conta (UC-08)', () => {
  it('RF-27 / CA-1, critério 13: "Excluir minha conta" abre uma única janela com a pergunta, o texto da cidadã, o campo "Senha atual" com o foco e os botões', async () => {
    const user = userEvent.setup();
    await aberta();

    const janela = await abrirExclusao(user);

    expect(within(janela).getByText(textoCompleto(TEXTO_CIDADA))).toBeInTheDocument();
    expect(textoDe(janela)).not.toContain('saem do Tsugira');
    expect(senhaDaJanela(janela)).toHaveAttribute('type', 'password');
    expect(senhaDaJanela(janela)).toHaveAttribute('autocomplete', 'current-password');
    await waitFor(() => expect(senhaDaJanela(janela)).toHaveFocus());
    expect(within(janela).getByRole('button', { name: 'Excluir minha conta' })).toBeInTheDocument();
    expect(within(janela).getByRole('button', { name: 'Cancelar' })).toBeInTheDocument();
    expect(within(janela).queryByRole('button', { name: /^(Confirmar|OK|Sim)$/ })).not.toBeInTheDocument();
    expect(screen.getAllByRole('dialog')).toHaveLength(1);
    // a cidadã não precisa do nome de organização
    expect(organizacaoService.buscarMinha).not.toHaveBeenCalled();
  });

  it('RF-27 / CA-8: a senha da exclusão não tem lista de regras nem medidor', async () => {
    const user = userEvent.setup();
    await aberta();

    const janela = await abrirExclusao(user);

    expect(within(janela).queryByText('Pelo menos 8 caracteres', { exact: false })).not.toBeInTheDocument();
    expect(within(janela).queryByRole('list')).not.toBeInTheDocument();
  });

  it('RF-27 / CA-9, UC-13: para a organização, busca o nome dela e a janela mostra o texto da organização, sem o da cidadã', async () => {
    const user = userEvent.setup();
    await aberta(ANA);

    const janela = await abrirExclusao(user);

    expect(await within(janela).findByText(textoCompleto(TEXTO_ORGANIZACAO))).toBeInTheDocument();
    expect(organizacaoService.buscarMinha).toHaveBeenCalled();
    expect(textoDe(janela)).not.toContain('todas as suas inscrições');
  });

  it('RF-27 / CA-9: se a busca do nome falhar, o texto sai sem o nome e a exclusão continua possível', async () => {
    organizacaoService.buscarMinha.mockRejectedValue(erroApi(0, MSG_REDE));
    usuarioService.excluirConta.mockResolvedValue(undefined);
    const user = userEvent.setup();
    await aberta(ANA);

    const janela = await abrirExclusao(user);

    await waitFor(() => expect(textoDe(janela)).toContain(TEXTO_ORGANIZACAO_SEM_NOME));
    await user.type(senhaDaJanela(janela), 'Tsugira#2026a');
    await excluirNaJanela(user, janela);
    await waitFor(() => expect(usuarioService.excluirConta).toHaveBeenCalledOnce());
  });

  it.each([
    ['Cancelar', (user, janela) => user.click(within(janela).getByRole('button', { name: 'Cancelar' }))],
    ['Esc', (user) => user.keyboard('{Escape}')],
  ])('RF-27 / CA-5: "%s" fecha a janela sem chamar a API e descarta a senha digitada', async (_acao, fechar) => {
    const user = userEvent.setup();
    await aberta();

    let janela = await abrirExclusao(user);
    await user.type(senhaDaJanela(janela), 'Tsugira#2026a');
    await fechar(user, janela);

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(usuarioService.excluirConta).not.toHaveBeenCalled();
    janela = await abrirExclusao(user);
    expect(senhaDaJanela(janela)).toHaveValue('');
  });

  it('RF-27 / CA-8, RS-02: com acento na senha, o aviso aparece na hora, sem apagar; ao enviar, vira erro do campo e a API não é chamada', async () => {
    const user = userEvent.setup();
    await aberta();

    const janela = await abrirExclusao(user);
    await user.type(senhaDaJanela(janela), 'Tsugirá#2026a');
    expect(within(janela).getByText(ACENTOS)).toBeInTheDocument();
    expect(senhaDaJanela(janela)).toHaveValue('Tsugirá#2026a');
    await excluirNaJanela(user, janela);

    await waitFor(() => expect(senhaDaJanela(janela)).toHaveAccessibleDescription(expect.stringContaining(ACENTOS)));
    expect(usuarioService.excluirConta).not.toHaveBeenCalled();
  });

  it('RF-27 / CA-8: com 73 caracteres, o aviso de senha longa aparece na hora, sem cortar, e a API não é chamada', async () => {
    const user = userEvent.setup();
    await aberta();

    const janela = await abrirExclusao(user);
    await user.click(senhaDaJanela(janela));
    await user.paste(SENHA_73);
    expect(within(janela).getByText(MAXIMO)).toBeInTheDocument();
    expect(senhaDaJanela(janela)).toHaveValue(SENHA_73);
    await excluirNaJanela(user, janela);

    expect(usuarioService.excluirConta).not.toHaveBeenCalled();
  });

  it('RF-27 / CA-1, RS-33, RNF-10 / CA-15: com o 204, envia a senha atual no corpo e vai à página inicial com "Sua conta foi excluída."', async () => {
    usuarioService.excluirConta.mockResolvedValue(undefined);
    const user = userEvent.setup();
    await aberta();

    const janela = await abrirExclusao(user);
    await user.type(senhaDaJanela(janela), 'Tsugira#2026a');
    await excluirNaJanela(user, janela);

    expect(await screen.findByRole('heading', { name: 'Página inicial' })).toBeInTheDocument();
    expect(usuarioService.excluirConta).toHaveBeenCalledOnce();
    expect(usuarioService.excluirConta.mock.calls[0][0]).toEqual({ senhaAtual: 'Tsugira#2026a' });
    expect(JSON.parse(screen.getByLabelText('Estado da navegação').textContent)).toEqual(expect.objectContaining({ mensagem: CONTA_EXCLUIDA }));
    expect(roteador.state.location.search + roteador.state.location.hash).toBe('');
  });

  it('RF-27 / CA-4, CA-10: com o 400, a janela continua aberta e "Senha atual incorreta." aparece junto do campo, que recebe o foco', async () => {
    usuarioService.excluirConta.mockRejectedValue(erroApi(400, 'Dados inválidos.', { senhaAtual: SENHA_INCORRETA }));
    const user = userEvent.setup();
    await aberta();

    const janela = await abrirExclusao(user);
    await user.type(senhaDaJanela(janela), 'errada123');
    await excluirNaJanela(user, janela);

    await waitFor(() => expect(senhaDaJanela(janela)).toHaveAccessibleDescription(expect.stringContaining(SENHA_INCORRETA)));
    await waitFor(() => expect(senhaDaJanela(janela)).toHaveFocus());
    expect(screen.getByRole('dialog')).toBe(janela);
  });

  it('RF-27 / CA-10, RS-04: com o 429, a janela continua aberta e "Muitas tentativas." aparece no mesmo lugar', async () => {
    usuarioService.excluirConta.mockRejectedValue(erroApi(429, MUITAS_TENTATIVAS));
    const user = userEvent.setup();
    await aberta();

    const janela = await abrirExclusao(user);
    await user.type(senhaDaJanela(janela), 'Tsugira#2026a');
    await excluirNaJanela(user, janela);

    await waitFor(() => expect(senhaDaJanela(janela)).toHaveAccessibleDescription(expect.stringContaining(MUITAS_TENTATIVAS)));
    expect(screen.getByRole('dialog')).toBe(janela);
  });

  it('RF-27 / CA-11, RS-50: com o 409, a mensagem aparece dentro da janela, que continua aberta', async () => {
    usuarioService.excluirConta.mockRejectedValue(erroApi(409, DADOS_MUDARAM));
    const user = userEvent.setup();
    await aberta(ANA);

    const janela = await abrirExclusao(user);
    await user.type(senhaDaJanela(janela), 'Tsugira#2026a');
    await excluirNaJanela(user, janela);

    expect(await within(janela).findByText(DADOS_MUDARAM)).toBeInTheDocument();
    expect(screen.getByRole('dialog')).toBe(janela);
  });

  it.each([
    ['falha de rede', 0],
    ['resposta 500', 500],
  ])('RF-27 / CA-12, RNF-10 / CA-16: com %s, a janela continua aberta com o aviso "Não sabemos se a sua conta foi excluída.", com o foco, e a senha vazia', async (_caso, status) => {
    usuarioService.excluirConta.mockRejectedValue(erroApi(status, MSG_REDE));
    const user = userEvent.setup();
    await aberta();

    const janela = await abrirExclusao(user);
    await user.type(senhaDaJanela(janela), 'Tsugira#2026a');
    await excluirNaJanela(user, janela);

    const aviso = await within(janela).findByText(textoCompleto(EXCLUSAO_SEM_CONFIRMACAO));
    const caixa = aviso.closest('[role="alert"]') ?? aviso;
    await waitFor(() => expect(caixa).toHaveFocus());
    expect(senhaDaJanela(janela)).toHaveValue('');
    expect(textoDe(janela)).not.toContain(MSG_REDE);
    expect(screen.getByRole('dialog')).toBe(janela);
  });

  // Fase 7 (RNF-10 / CA-23; classes.md, JanelaDeExclusao): o aviso passa de Alert tipo="erro" a tipo="alerta" (data-icone="alerta")
  it('RNF-10 / CA-23: o aviso "Não sabemos se a sua conta foi excluída." é do tipo alerta, com role alert e o ícone de alerta', async () => {
    usuarioService.excluirConta.mockRejectedValue(erroApi(500, MSG_REDE));
    const user = userEvent.setup();
    await aberta();

    const janela = await abrirExclusao(user);
    await user.type(senhaDaJanela(janela), 'Tsugira#2026a');
    await excluirNaJanela(user, janela);

    const aviso = await within(janela).findByText(textoCompleto(EXCLUSAO_SEM_CONFIRMACAO));
    const caixa = aviso.closest('[role="alert"]');
    expect(caixa).not.toBeNull();
    expect(caixa.querySelector('svg[aria-hidden="true"]')).toHaveAttribute('data-icone', 'alerta');
  });

  it('RNF-09 / CA-2: enquanto a exclusão não responde, "Excluir minha conta" fica desabilitado, com aria-busy, e um segundo clique não envia de novo', async () => {
    const resposta = adiada();
    usuarioService.excluirConta.mockReturnValue(resposta.promise);
    const user = userEvent.setup();
    await aberta();

    const janela = await abrirExclusao(user);
    await user.type(senhaDaJanela(janela), 'Tsugira#2026a');
    await excluirNaJanela(user, janela);

    const botao = within(janela).getByRole('button', { name: /Excluir minha conta|Excluindo/ });
    // Fase 7 (RNF-09, F7-17): o Button no carregando continua focável: aria-disabled no lugar do atributo disabled
    expect(botao).toHaveAttribute('aria-disabled', 'true');
    expect(botao).not.toHaveAttribute('disabled');
    expect(botao).toHaveAttribute('aria-busy', 'true');
    await user.click(botao);
    expect(usuarioService.excluirConta).toHaveBeenCalledOnce();

    await act(async () => resposta.resolve(undefined));
    expect(await screen.findByRole('heading', { name: 'Página inicial' })).toBeInTheDocument();
  });

  it('RNF-09 / CA-5, RS-46: a senha da exclusão não deixa copiar nem recortar, e colar funciona', async () => {
    const user = userEvent.setup();
    await aberta();

    const janela = await abrirExclusao(user);
    await user.click(senhaDaJanela(janela));
    await user.paste('Tsugira#2026a');

    expect(senhaDaJanela(janela)).toHaveValue('Tsugira#2026a');
    expect(fireEvent.copy(senhaDaJanela(janela))).toBe(false);
    expect(fireEvent.cut(senhaDaJanela(janela))).toBe(false);
  });
});

// etapa acesso-e-ajuda (UC-42, tabela dos links): a Ajuda leva a "Meus dados" com o fragmento da seção, sem state.focarTitulo; a página, depois
// de carregar os dados (UC-05), lê useLocation().hash e põe o foco no título da seção com esse id (critério 15: h2 com tabindex="-1")
describe('MeusDadosPage: foco na seção pelo fragmento (RF-32 / CA-5)', () => {
  it.each([
    ['CIDADAO', '#trocar-senha', 'Trocar senha', MARIA],
    ['CIDADAO', '#excluir-conta', 'Excluir conta', MARIA],
    ['ORGANIZACAO', '#excluir-conta', 'Excluir conta', ANA],
    ['ADMIN', '#trocar-senha', 'Trocar senha', CARLA],
  ])('RF-32 / CA-5: %s, aberta com %s, depois de os dados carregarem, tem o foco no título da seção "%s"', async (_perfil, fragmento, titulo, usuario) => {
    await aberta(usuario, `/meus-dados${fragmento}`);

    const secao = screen.getByRole('heading', { level: 2, name: titulo });
    expect(secao).toHaveAttribute('id', fragmento.slice(1));
    await waitFor(() => expect(secao).toHaveFocus());
    expect(secao).toHaveAttribute('tabindex', '-1');
  });

  it('RF-32 / CA-5: enquanto os dados carregam, o foco não muda; quando chegam, vai ao título da seção "Trocar senha"', async () => {
    const resposta = adiada();
    usuarioService.buscarEu.mockReturnValue(resposta.promise);
    renderizar('/meus-dados#trocar-senha');
    expect(await screen.findByText('Carregando...')).toBeInTheDocument();
    expect(document.activeElement).toBe(document.body);

    await act(async () => resposta.resolve(MARIA));

    const secao = await screen.findByRole('heading', { level: 2, name: 'Trocar senha' });
    await waitFor(() => expect(secao).toHaveFocus());
  });

  it('RF-32 / CA-5: sem fragmento, o foco não muda quando os dados carregam', async () => {
    await aberta(MARIA);
    await act(() => new Promise((resolver) => setTimeout(resolver, 0)));

    expect(document.activeElement).toBe(document.body);
  });
});

// Fase 6 (item 4 de cenarios/fase-6.md): dicas de e-mail e de data de nascimento por perfil (RF-05 / CA-12; RS-10, RS-32; UC-06)
describe('MeusDadosPage, dicas do e-mail e da data de nascimento por perfil (Fase 6; RF-05 / CA-12)', () => {
  const CARLA_COM_DATA = { ...CARLA, dataNascimento: '1980-01-15' };

  it.each([
    ['CIDADAO', MARIA],
    ['ORGANIZACAO', ANA],
  ])('RF-05 / CA-12: para %s, as duas dicas levam ao caso "email-ou-data-errados" da Ajuda', async (_perfil, usuario) => {
    await aberta(usuario);

    for (const [elemento, texto] of [
      [campo.email(), DICA_EMAIL],
      [campo.nascimento(), DICA_NASCIMENTO],
    ]) {
      expect(elemento).toHaveAccessibleDescription(expect.stringContaining(texto));
      const dica = screen.getByText(textoCompleto(texto));
      expect(within(dica).getByRole('link', { name: LINK_DA_DICA })).toHaveAttribute('href', CASO_DA_AJUDA);
      expect(dica.textContent).toMatch(/\.\s*$/);
    }
  });

  it('RF-05 / CA-12, RS-32: com CIDADAO, escolher o link da dica do e-mail abre /ajuda no caso "email-ou-data-errados", sem state.focarTitulo', async () => {
    const user = userEvent.setup();
    await aberta(MARIA);

    await user.click(within(screen.getByText(textoCompleto(DICA_EMAIL))).getByRole('link', { name: LINK_DA_DICA }));

    expect(await screen.findByRole('heading', { level: 1, name: 'Ajuda' })).toBeInTheDocument();
    expect(roteador.state.location.pathname).toBe('/ajuda');
    expect(roteador.state.location.hash).toBe('#email-ou-data-errados');
    expect(roteador.state.location.state?.focarTitulo).toBeUndefined();
  });

  it('RF-05 / CA-12: para o ADMIN, a dica do e-mail é a do administrador, sem link e sem citar a Ajuda', async () => {
    await aberta(CARLA);

    expect(campo.email()).toHaveAccessibleDescription(expect.stringContaining(DICA_EMAIL_ADMIN));
    const dica = screen.getByText(textoCompleto(DICA_EMAIL_ADMIN));
    expect(within(dica).queryByRole('link')).not.toBeInTheDocument();
    expect(screen.queryByText(textoCompleto(DICA_EMAIL))).not.toBeInTheDocument();
  });

  it('RF-05 / CA-12: para o ADMIN com data de nascimento, a dica da data é a do administrador, sem link', async () => {
    await aberta(CARLA_COM_DATA);

    expect(campo.nascimento()).toHaveAccessibleDescription(expect.stringContaining(DICA_NASCIMENTO_ADMIN));
    const dica = screen.getByText(textoCompleto(DICA_NASCIMENTO_ADMIN));
    expect(within(dica).queryByRole('link')).not.toBeInTheDocument();
    expect(screen.queryByText(textoCompleto(DICA_NASCIMENTO))).not.toBeInTheDocument();
  });

  it('RS-10, RS-32: a Ajuda e as dicas de Meus dados não dizem como o e-mail do ADMIN é definido (Meus dados)', async () => {
    await aberta(CARLA_COM_DATA);

    const texto = document.body.textContent;
    for (const proibido of ['ADMIN_EMAIL', 'ADMIN_SENHA', '.env', 'variável de ambiente']) expect(texto).not.toContain(proibido);
    expect(screen.getByText(textoCompleto(DICA_EMAIL_ADMIN))).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: LINK_DA_DICA })).not.toBeInTheDocument();
  });
});

// Fase 6 (item 5 de cenarios/fase-6.md): resumo de erros um por formulário, dentro da própria seção (RNF-10 / CA-21; RF-05 / CA-11)
describe('MeusDadosPage, resumo de erros (Fase 6; RNF-10 / CA-21)', () => {
  const resumos = () => screen.queryAllByRole('group', { name: /^Corrija \d+ campos? para continuar\.$/ });

  it('RNF-10 / CA-21, RF-05 / CA-11: a troca de senha com os três campos vazios mostra o resumo dentro da seção "Trocar senha", com o foco, e a seção dos dados não mostra aviso', async () => {
    const user = userEvent.setup();
    await aberta();

    await user.click(botaoDaTroca());

    await waitFor(() => expect(resumos()).toHaveLength(1));
    const [resumo] = resumos();
    await waitFor(() => expect(resumo).toHaveFocus());
    expect(resumo).toHaveAccessibleName('Corrija 3 campos para continuar.');
    expect(within(resumo).getAllByRole('link').map((link) => link.textContent.trim())).toEqual(['Senha atual', 'Nova senha', 'Confirmar nova senha']);
    expect(formDaSenha()).toContainElement(resumo);
    expect(screen.getByRole('region', { name: 'Trocar senha' })).toContainElement(resumo);
    expect(formDosDados()).not.toContainElement(resumo);
    expect(depois(resumo, campo.senhaAtual())).toBe(true);
    expect(usuarioService.alterarSenha).not.toHaveBeenCalled();
  });

  it('RNF-10 / CA-21: escolher "Confirmar nova senha" no resumo leva o foco ao campo', async () => {
    const user = userEvent.setup();
    await aberta();
    await user.click(botaoDaTroca());
    await waitFor(() => expect(resumos()).toHaveLength(1));

    await user.click(within(resumos()[0]).getByRole('link', { name: 'Confirmar nova senha' }));

    expect(campo.confirmacao()).toHaveFocus();
    expect(roteador.state.location.pathname).toBe('/meus-dados');
  });

  it('RNF-10 / CA-21: na troca, com um só campo com erro, não há resumo e o foco vai para o campo', async () => {
    const user = userEvent.setup();
    await aberta();

    await trocarSenha(user, { atual: '' });

    await waitFor(() => expect(campo.senhaAtual()).toHaveFocus());
    expect(resumos()).toHaveLength(0);
  });

  it('RNF-10 / CA-21, RS-17: o 400 da troca com campos em senhaAtual e novaSenha entra no resumo da seção da senha', async () => {
    usuarioService.alterarSenha.mockRejectedValue(
      erroApi(400, 'Um ou mais campos estão inválidos.', { senhaAtual: 'Mensagem do servidor sobre a senha atual.', novaSenha: 'Mensagem do servidor sobre a nova senha.' }),
    );
    const user = userEvent.setup();
    await aberta();

    await trocarSenha(user);

    await waitFor(() => expect(resumos()).toHaveLength(1));
    const [resumo] = resumos();
    await waitFor(() => expect(resumo).toHaveFocus());
    expect(resumo).toHaveAccessibleName('Corrija 2 campos para continuar.');
    expect(within(resumo).getAllByRole('link').map((link) => link.textContent.trim())).toEqual(['Senha atual', 'Nova senha']);
    expect(formDaSenha()).toContainElement(resumo);
  });

  it('RNF-10 / CA-21: nos dados, o nome vazio (um só campo) leva o foco a "Nome" e nenhuma seção mostra resumo', async () => {
    const user = userEvent.setup();
    await aberta();

    await user.clear(campo.nome());
    await user.click(campo.salvar());

    await waitFor(() => expect(campo.nome()).toHaveFocus());
    expect(resumos()).toHaveLength(0);
  });
});
