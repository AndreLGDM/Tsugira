import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RouterProvider, createMemoryRouter, useLocation } from 'react-router';

const oportunidadeService = vi.hoisted(() => ({
  buscar: vi.fn(),
  detalhar: vi.fn(),
  criar: vi.fn(),
  atualizar: vi.fn(),
  remover: vi.fn(),
}));
vi.mock('../../services/oportunidadeService', () => ({ default: oportunidadeService, ...oportunidadeService }));
const categoriaService = vi.hoisted(() => ({ listar: vi.fn(), criar: vi.fn(), atualizar: vi.fn(), remover: vi.fn() }));
vi.mock('../../services/categoriaService', () => ({ default: categoriaService, ...categoriaService }));
// fatia 5: o CIDADAO confere a própria inscrição (UC-22 com oportunidadeId) e se inscreve (UC-21)
const inscricaoService = vi.hoisted(() => ({
  criar: vi.fn(),
  listarMinhas: vi.fn(),
  atualizarMensagem: vi.fn(),
  cancelar: vi.fn(),
  listarPorOportunidade: vi.fn(),
  alterarStatus: vi.fn(),
}));
vi.mock('../../services/inscricaoService', () => ({ default: inscricaoService, ...inscricaoService }));
// o perfil de quem abre o detalhe muda por teste (visitante, ORGANIZACAO, ADMIN)
const sessao = vi.hoisted(() => ({
  usuario: null,
  carregando: false,
  temRascunho: false,
  guardarRascunho: vi.fn(),
  retomarRascunho: vi.fn(() => null),
  formularioAlterado: false,
  marcarFormularioAlterado: vi.fn(),
}));
vi.mock('../../SessaoProvider', () => ({ default: ({ children }) => children, useSessao: () => sessao }));

import BuscaPage from '../BuscaPage/BuscaPage';
import OportunidadeDetalhePage from './OportunidadeDetalhePage';

// textos de docs/02-requisitos.md (RF-16, RF-17, RF-18) e de UC-11 e UC-18, "Na tela"
const NAO_ENCONTRADA = 'Oportunidade não encontrada.';
const CARREGAR_FALHOU = 'Não foi possível carregar. Verifique sua conexão e tente de novo.';
const MSG_REDE = 'Não foi possível conectar. Verifique sua internet e tente de novo.';
const AVISO_GOLPE = 'As oportunidades do Tsugira são gratuitas: você não precisa pagar nada. Desconfie de quem pedir pagamento, senha ou foto de documento.';
const CONFIRA_ENDERECO = 'Antes de ir, confira o endereço e avise alguém de confiança.';
const AVISO_DE_SAIDA = 'Este link sai do Tsugira. O Tsugira nunca pede sua senha em outro site.';
const TITULO_REMOVER = (titulo) => `Remover a oportunidade "${titulo}"?`;
const TEXTO_REMOVER_ADMIN =
  "A oportunidade sai da busca, e a organização verá o motivo em Minhas oportunidades. Quem se inscreveu verá 'Oportunidade indisponível'. Não é possível desfazer.";
const DICA_MOTIVO =
  'A organização vai ler este motivo. Diga qual regra a oportunidade não cumpre, em linguagem simples. Não escreva dados de outra pessoa, como o nome de quem reclamou.';
const MA_FE = 'Se a organização agiu de má-fé, rejeite-a em Organizações.';
const REMOVIDA_ADMIN = (titulo) => `Oportunidade "${titulo}" removida. Ela não aparece mais na busca.`;
const INFORME_MOTIVO = 'Informe o motivo.';
const TAMANHO_MOTIVO = 'O motivo deve ter de 10 a 500 caracteres.';
const MOTIVO = 'Oferece atendimento de saúde, o que o edital não permite';

const erroApi = (status, mensagem, campos) => Object.assign(new Error(mensagem), { status, mensagem, campos });
const contem = (texto) => new RegExp(texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
const textoDe = (elemento) => elemento.textContent.replace(/\s+/g, ' ');

const ADMIN = { id: 9, nome: 'Carla Mendes', email: 'carla@tsugira.exemplo', dataNascimento: null, perfil: 'ADMIN' };
const ORGANIZACAO = { id: 5, nome: 'Maria Souza', email: 'maria@exemplo.com', dataNascimento: '1990-05-10', perfil: 'ORGANIZACAO' };
const CIDADAO = { id: 1, nome: 'Ana Lima', email: 'ana@exemplo.com', dataNascimento: '1980-02-01', perfil: 'CIDADAO' };

// dados fictícios: O3 de RF-15, com o detalhe completo (UC-11, OportunidadeDetalheResponse)
const detalhe = (extra = {}) => ({
  id: 3,
  titulo: 'Curso gratuito de informática básica',
  descricao: 'Aulas de computador para quem nunca usou.\nCom apostila e certificado gratuito.',
  link: null,
  organizacaoNome: 'Coletivo Travessia',
  organizacaoDescricao: 'Oficinas gratuitas de documentação e renda.',
  categoriaId: 4,
  categoriaNome: 'Inclusão digital',
  publicoPrioritario: 'PESSOAS_50_MAIS',
  modalidade: 'PRESENCIAL',
  cidade: 'Recife',
  uf: 'PE',
  local: 'Rua da Aurora, 100 — Boa Vista',
  inicio: '2027-01-05T14:00:00',
  prazo: '2026-12-31',
  vagas: 30,
  aberta: true,
  criadaEm: '2026-12-01T10:00:00',
  editadaEm: null,
  ...extra,
});
const O3 = detalhe();

// o login, só para ver para onde "Inscrever-se" leva e com que estado (RF-04 / CA-8)
function LoginFalso() {
  const { state } = useLocation();
  return (
    <>
      <h1>Entrar</h1>
      <p>Destino: {state?.destino ?? 'nenhum'}</p>
    </>
  );
}

let roteador;
function renderizar(entradas = ['/oportunidades/3'], indice) {
  roteador = createMemoryRouter(
    [
      { path: '/', element: <p>inicio</p> },
      { path: '/oportunidades', element: <BuscaPage /> },
      { path: '/oportunidades/:id', element: <OportunidadeDetalhePage /> },
      { path: '/entrar', element: <LoginFalso /> },
      { path: '/minhas-inscricoes', element: <h1>Minhas inscrições</h1> },
    ],
    { initialEntries: entradas, initialIndex: indice ?? entradas.length - 1 },
  );
  return render(<RouterProvider router={roteador} />);
}

async function aberto(dados = O3) {
  oportunidadeService.detalhar.mockResolvedValue(dados);
  renderizar([`/oportunidades/${dados.id}`]);
  await screen.findByRole('heading', { level: 1, name: dados.titulo });
}

// "Inscrever-se" pode ser botão ou link: a regra é para onde leva
const inscreverSe = () => screen.queryByRole('button', { name: 'Inscrever-se' }) ?? screen.queryByRole('link', { name: 'Inscrever-se' });
const campoMotivo = (janela) => within(janela).getByRole('textbox', { name: /^Motivo/ });
const botaoRemover = (janela) => within(janela).getByRole('button', { name: 'Remover oportunidade' });

async function abrirRemocao(user, titulo = O3.titulo) {
  await user.click(screen.getByRole('button', { name: 'Remover oportunidade' }));
  return screen.findByRole('dialog', { name: TITULO_REMOVER(titulo) });
}

function pendente() {
  let resolver;
  let rejeitar;
  const promessa = new Promise((res, rej) => {
    resolver = res;
    rejeitar = rej;
  });
  return { promessa, resolver, rejeitar };
}

beforeEach(() => {
  vi.resetAllMocks();
  sessao.usuario = null;
  sessao.retomarRascunho.mockReturnValue(null);
  categoriaService.listar.mockResolvedValue([]);
  inscricaoService.listarMinhas.mockResolvedValue({ conteudo: [], pagina: 0, tamanho: 20, totalElementos: 0, totalPaginas: 0 });
});

describe('OportunidadeDetalhePage, carregamento (UC-11)', () => {
  it('RNF-10 / CA-8: enquanto a API não responde, mostra "Carregando..."', async () => {
    oportunidadeService.detalhar.mockReturnValue(new Promise(() => {}));
    renderizar();

    expect(await screen.findByText('Carregando...')).toBeInTheDocument();
    expect(String(oportunidadeService.detalhar.mock.calls[0][0])).toBe('3');
  });

  it('RF-16 / CA-5, CA-8: com o 404, mostra "Oportunidade não encontrada." e "Voltar para os resultados" leva a /oportunidades, sem filtros', async () => {
    oportunidadeService.detalhar.mockRejectedValue(erroApi(404, NAO_ENCONTRADA));
    oportunidadeService.buscar.mockResolvedValue({ conteudo: [], pagina: 0, tamanho: 20, totalElementos: 0, totalPaginas: 0 });
    const user = userEvent.setup();
    renderizar();

    expect(await screen.findByText(NAO_ENCONTRADA)).toBeInTheDocument();
    const voltar = screen.getByRole('link', { name: 'Voltar para os resultados' });
    expect(voltar).toHaveAttribute('href', '/oportunidades');
    await user.click(voltar);

    await waitFor(() => expect(roteador.state.location.pathname).toBe('/oportunidades'));
    expect(roteador.state.location.search).toBe('');
  });

  it('RNF-10 / CA-8: com erro de rede, mostra a mensagem e "Tentar de novo", que refaz a chamada e mostra o detalhe', async () => {
    oportunidadeService.detalhar.mockRejectedValueOnce(erroApi(0, MSG_REDE)).mockResolvedValueOnce(O3);
    const user = userEvent.setup();
    renderizar();

    expect(await screen.findByText(CARREGAR_FALHOU)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Tentar de novo' }));

    expect(await screen.findByRole('heading', { level: 1, name: O3.titulo })).toBeInTheDocument();
    expect(oportunidadeService.detalhar).toHaveBeenCalledTimes(2);
  });
});

describe('OportunidadeDetalhePage, dados (RF-16, RF-17)', () => {
  it('RF-16 / CA-1, RNF-10 / CA-5, CA-6: mostra os dados do cartão, a descrição completa e o nome e a descrição da organização', async () => {
    await aberto();

    const texto = textoDe(document.body);
    expect(texto).toContain('Aulas de computador para quem nunca usou.');
    expect(texto).toContain('Com apostila e certificado gratuito.');
    expect(texto).toContain('Coletivo Travessia');
    expect(texto).toContain('Oficinas gratuitas de documentação e renda.');
    expect(texto).toContain('Inclusão digital');
    expect(texto).toContain('Pessoas com 50 anos ou mais');
    expect(texto).toContain('Presencial');
    expect(texto).toContain('Recife');
    expect(texto).toContain('PE');
    expect(texto).toContain('Rua da Aurora, 100 — Boa Vista');
    expect(texto).toContain('05/01/2027 às 14:00');
    expect(texto).toContain('31/12/2026');
    expect(texto).toContain('30 vagas no total');
    expect(texto).not.toMatch(/PESSOAS_50_MAIS|PRESENCIAL|\d{4}-\d{2}-\d{2}/);
  });

  it('RF-11 / CA-7: na oportunidade ONLINE, mostra "Online" no lugar do endereço', async () => {
    await aberto(detalhe({ modalidade: 'ONLINE', local: null }));

    expect(screen.getAllByText(contem('Online')).length).toBeGreaterThan(0);
    expect(screen.queryByText(contem('Rua da Aurora'))).not.toBeInTheDocument();
  });

  it.each(['PRESENCIAL', 'HIBRIDA'])('RF-16 / CA-6: com a modalidade %s, o aviso contra golpe termina com a frase de conferir o endereço', async (modalidade) => {
    await aberto(detalhe({ modalidade }));

    const aviso = screen.getByText(contem(AVISO_GOLPE));
    expect(textoDe(aviso)).toContain(CONFIRA_ENDERECO);
  });

  it('RF-16 / CA-6: com a modalidade ONLINE, o aviso contra golpe aparece sem a frase do endereço', async () => {
    await aberto(detalhe({ modalidade: 'ONLINE', local: null }));

    expect(screen.getByText(contem(AVISO_GOLPE))).toBeInTheDocument();
    expect(screen.queryByText(contem(CONFIRA_ENDERECO))).not.toBeInTheDocument();
  });

  it('RS-21, RF-16 / CA-7: o link da oportunidade mostra no detalhe o nome do servidor em ASCII e o aviso de saída', async () => {
    await aberto(detalhe({ link: 'https://www.coletivotravessia.org/inscricao' }));

    expect(screen.getByText('www.coletivotravessia.org')).toBeInTheDocument();
    const link = screen.getByRole('link', { name: contem('https://www.coletivotravessia.org/inscricao') });
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    expect(screen.getByText(AVISO_DE_SAIDA)).toBeInTheDocument();
  });

  it('RS-21, RF-16 / CA-7: link com servidor de outro alfabeto mostra o nome em ASCII', async () => {
    await aberto(detalhe({ link: 'https://аррӏе.com' }));

    expect(screen.getByText('xn--80ak6aa92e.com')).toBeInTheDocument();
  });

  it('RF-16 / CA-7: sem link, nem o servidor nem o aviso de saída aparecem', async () => {
    await aberto();

    expect(screen.queryByText(AVISO_DE_SAIDA)).not.toBeInTheDocument();
  });

  it('RF-16 / CA-10, RF-13 / CA-7: mostra "Atualizada em 03/12/2026" só para a oportunidade editada', async () => {
    await aberto(detalhe({ editadaEm: '2026-12-03T15:00:00' }));

    expect(screen.getByText(contem('Atualizada em 03/12/2026'))).toBeInTheDocument();
  });

  it('RF-16 / CA-10: na oportunidade nunca editada, a linha "Atualizada em" não aparece', async () => {
    await aberto();

    expect(screen.queryByText(/Atualizada em/)).not.toBeInTheDocument();
  });

  it('RF-17 / CA-1, CA-3: a oportunidade para mulheres tem o selo "Para mulheres", em texto; as outras não', async () => {
    await aberto(detalhe({ publicoPrioritario: 'MULHERES' }));
    expect(screen.getByText('Para mulheres')).toBeInTheDocument();
  });

  it('RF-17 / CA-1: a oportunidade de outro público não tem o selo', async () => {
    await aberto();
    expect(screen.queryByText('Para mulheres')).not.toBeInTheDocument();
  });

  it('RS-20: título, descrição e local com marcação HTML aparecem como texto', async () => {
    const titulo = '<img src=x onerror=alert(1)>Curso';
    await aberto(detalhe({ titulo, descricao: '<script>alert(1)</script> Aulas gratuitas para adultos.', local: '<b>Rua</b> 1' }));

    expect(screen.getByRole('heading', { level: 1, name: titulo })).toBeInTheDocument();
    expect(screen.getByText(contem('<script>alert(1)</script>'))).toBeInTheDocument();
    expect(screen.getByText(contem('<b>Rua</b> 1'))).toBeInTheDocument();
    expect(document.body.querySelector('img[src="x"], script, b')).toBeNull();
  });
});

describe('OportunidadeDetalhePage, ações por perfil (RF-16 / CA-1, CA-4, CA-9; RF-18 / CA-2)', () => {
  it('RF-16 / CA-1, RF-04 / CA-8: o visitante vê "Inscrever-se", que leva ao login com o caminho deste detalhe como destino', async () => {
    const user = userEvent.setup();
    await aberto();

    await user.click(inscreverSe());

    expect(await screen.findByRole('heading', { name: 'Entrar' })).toBeInTheDocument();
    expect(screen.getByText('Destino: /oportunidades/3')).toBeInTheDocument();
  });

  it('RF-16 / CA-4: na oportunidade encerrada, mostra "Inscrições encerradas" e não há "Inscrever-se"', async () => {
    await aberto(detalhe({ aberta: false }));

    expect(screen.getByText('Inscrições encerradas')).toBeInTheDocument();
    expect(inscreverSe()).toBeNull();
  });

  it.each([
    ['ORGANIZACAO', ORGANIZACAO],
    ['ADMIN', ADMIN],
  ])('RF-16 / CA-9: %s não vê "Inscrever-se"', async (_perfil, usuario) => {
    sessao.usuario = usuario;
    await aberto();

    expect(inscreverSe()).toBeNull();
  });

  it('RF-18 / CA-1, CA-2: só o ADMIN vê "Remover oportunidade"', async () => {
    sessao.usuario = ADMIN;
    await aberto();

    expect(screen.getByRole('button', { name: 'Remover oportunidade' })).toBeInTheDocument();
  });

  it.each([
    ['visitante', null],
    ['CIDADAO', CIDADAO],
    ['ORGANIZACAO', ORGANIZACAO],
  ])('RF-18 / CA-2: %s não vê "Remover oportunidade"', async (_perfil, usuario) => {
    sessao.usuario = usuario;
    await aberto();

    expect(screen.queryByRole('button', { name: 'Remover oportunidade' })).not.toBeInTheDocument();
  });
});

// Busca ampliada, itens 1 a 3 de cenarios/busca-ampliada.md e pergunta A: a frase vem do campo `demonstracao` calculado pelo servidor,
// junto do local e, de novo, junto da área de inscrição; a inscrição não é bloqueada
describe('OportunidadeDetalhePage, marca de demonstração (RNF-08 / CA-4, RS-56)', () => {
  const FRASE = 'Oportunidade fictícia, criada para demonstração.';
  const normal = (texto) => texto.replace(/\s+/g, ' ').trim();
  const frases = () =>
    screen.queryAllByText((_conteudo, elemento) => normal(elemento.textContent) === FRASE && ![...elemento.children].some((filho) => normal(filho.textContent) === FRASE));
  const segue = (antes, depois) => Boolean(antes.compareDocumentPosition(depois) & Node.DOCUMENT_POSITION_FOLLOWING);
  // "junto": o menor bloco que contém os dois não contém o que fica longe
  const ancestralComum = (a, b) => {
    let atual = a.parentElement;
    while (!atual.contains(b)) atual = atual.parentElement;
    return atual;
  };
  const juntos = (a, b, ...longe) => longe.every((elemento) => !ancestralComum(a, b).contains(elemento));
  const local = () => screen.getByText(O3.local);
  const descricao = () => screen.getByText(contem('Aulas de computador para quem nunca usou.'));
  const DEMO = detalhe({ demonstracao: true });

  it('RNF-08 / CA-4, RS-56: com demonstracao verdadeiro, o visitante vê a frase duas vezes, junto do local e junto de "Inscrever-se", que continua lá', async () => {
    await aberto(DEMO);

    expect(frases()).toHaveLength(2);
    const [primeira, segunda] = frases();
    expect(juntos(primeira, local(), descricao(), inscreverSe())).toBe(true);
    expect(juntos(segunda, inscreverSe(), descricao(), local())).toBe(true);
    expect(inscreverSe()).toBeInTheDocument();
  });

  it('RNF-08 / CA-4: a frase é texto comum, sem role="status", sem aria-live e sem receber o foco', async () => {
    await aberto(DEMO);

    for (const frase of frases()) {
      expect(frase.closest('[role="status"], [role="alert"], [aria-live]')).toBeNull();
      expect(frase.closest('[tabindex], button, a')).toBeNull();
    }
  });

  it('RNF-08 / CA-4, RF-16 / CA-4: na oportunidade encerrada, a segunda frase fica junto de "Inscrições encerradas"', async () => {
    await aberto(detalhe({ demonstracao: true, aberta: false }));

    expect(frases()).toHaveLength(2);
    expect(juntos(frases()[1], screen.getByText('Inscrições encerradas'), descricao(), local())).toBe(true);
  });

  it('RNF-08 / CA-4, RF-16 / CA-2: o CIDADAO sem inscrição vê a segunda frase junto de "Inscrever-se", que abre o formulário normalmente', async () => {
    sessao.usuario = CIDADAO;
    const user = userEvent.setup();
    await aberto(DEMO);
    const botao = await screen.findByRole('button', { name: 'Inscrever-se' });

    expect(frases()).toHaveLength(2);
    expect(juntos(frases()[1], botao, descricao(), local())).toBe(true);
    await user.click(botao);
    expect(await screen.findByRole('textbox', { name: /^Mensagem/ })).toBeInTheDocument();
  });

  it.each([
    ['ORGANIZACAO', ORGANIZACAO],
    ['ADMIN', ADMIN],
  ])('RNF-08 / CA-4, RF-16 / CA-9: %s, que não vê "Inscrever-se", vê a frase junto do local e de novo no lugar da inscrição, depois da descrição', async (_perfil, usuario) => {
    sessao.usuario = usuario;
    await aberto(DEMO);

    expect(frases()).toHaveLength(2);
    expect(juntos(frases()[0], local(), descricao())).toBe(true);
    expect(segue(descricao(), frases()[1])).toBe(true);
  });

  it.each([
    ['falso', detalhe({ demonstracao: false })],
    ['ausente', detalhe()],
  ])('RNF-08 / CA-4: com demonstracao %s, a frase não aparece', async (_caso, dados) => {
    await aberto(dados);

    expect(frases()).toHaveLength(0);
    expect(screen.queryByText(/fictíci/i)).not.toBeInTheDocument();
  });

  // pedido do usuário (2026-12-05): no cartão, o selo "Para mulheres" substitui a linha "Público"; o detalhe não muda
  it('RF-16 / CA-1, RF-17 / CA-1: no detalhe da oportunidade para mulheres, a linha "Público: Mulheres" continua junto do selo', async () => {
    await aberto(detalhe({ publicoPrioritario: 'MULHERES' }));

    expect(screen.getByText('Para mulheres')).toBeInTheDocument();
    expect(screen.getByText('Público')).toBeInTheDocument();
    expect(screen.getByText('Mulheres')).toBeInTheDocument();
  });
});

describe('OportunidadeDetalhePage, voltar para os resultados (RF-16 / CA-8)', () => {
  it('RF-16 / CA-8: aberto a partir da busca, "Voltar para os resultados" volta à busca com os mesmos filtros e a mesma página', async () => {
    const lista = Array.from({ length: 22 }, (_, i) => ({ ...detalhe({ id: i + 1, titulo: `Oportunidade ${i + 1}` }) }));
    oportunidadeService.buscar.mockImplementation(async ({ page = 0 } = {}) => ({
      conteudo: lista.slice(page * 20, page * 20 + 20),
      pagina: page,
      tamanho: 20,
      totalElementos: 22,
      totalPaginas: 2,
    }));
    oportunidadeService.detalhar.mockResolvedValue(detalhe({ id: 21, titulo: 'Oportunidade 21' }));
    const user = userEvent.setup();
    renderizar(['/oportunidades?texto=Recife&pagina=2']);
    await user.click(await screen.findByRole('link', { name: contem('Oportunidade 21') }));
    await screen.findByRole('heading', { level: 1, name: 'Oportunidade 21' });

    await user.click(screen.getByRole('link', { name: 'Voltar para os resultados' }));

    expect(await screen.findByText('Página 2 de 2')).toBeInTheDocument();
    expect(roteador.state.location.pathname).toBe('/oportunidades');
    const consulta = new URLSearchParams(roteador.state.location.search);
    expect(consulta.get('texto')).toBe('Recife');
    expect(consulta.get('pagina')).toBe('2');
  });

  it('RF-16 / CA-8: aberto direto pelo endereço, "Voltar para os resultados" leva a /oportunidades, sem filtros', async () => {
    oportunidadeService.buscar.mockResolvedValue({ conteudo: [], pagina: 0, tamanho: 20, totalElementos: 0, totalPaginas: 0 });
    const user = userEvent.setup();
    await aberto();

    const voltar = screen.getByRole('link', { name: 'Voltar para os resultados' });
    expect(voltar).toHaveAttribute('href', '/oportunidades');
    await user.click(voltar);

    await waitFor(() => expect(roteador.state.location.pathname).toBe('/oportunidades'));
    expect(roteador.state.location.search).toBe('');
  });
});

describe('OportunidadeDetalhePage, remoção pelo ADMIN (UC-18; RF-18)', () => {
  beforeEach(() => {
    sessao.usuario = ADMIN;
  });

  it('RF-18 / CA-1, react-components regra 6: a janela é a própria confirmação, com a pergunta, a consequência, o Motivo e "Remover oportunidade" no estilo destrutivo', async () => {
    const user = userEvent.setup();
    await aberto();

    const janela = await abrirRemocao(user);

    expect(janela).toHaveAccessibleName(TITULO_REMOVER(O3.titulo));
    expect(within(janela).getByText(TEXTO_REMOVER_ADMIN)).toBeInTheDocument();
    expect(within(janela).getByText(MA_FE)).toBeInTheDocument();
    expect(campoMotivo(janela)).toBeRequired();
    expect(campoMotivo(janela)).toHaveAccessibleDescription(contem('0 de 500 caracteres (mínimo 10)'));
    expect(botaoRemover(janela).className).toMatch(/danger/);
    expect(within(janela).queryByRole('button', { name: /^(Confirmar|OK|Sim|Remover)$/ })).not.toBeInTheDocument();
    expect(within(janela).getByRole('button', { name: 'Cancelar' })).toBeInTheDocument();
    expect(screen.getAllByRole('dialog')).toHaveLength(1);
  });

  it('RS-30: a janela em que o ADMIN remove oportunidade mostra a dica contra dado pessoal de terceiros junto do motivo', async () => {
    const user = userEvent.setup();
    await aberto();

    const janela = await abrirRemocao(user);

    expect(campoMotivo(janela)).toHaveAccessibleDescription(contem(DICA_MOTIVO));
  });

  it('RF-18 / CA-1: a janela do ADMIN abre com o foco no Motivo, nunca em "Remover oportunidade"', async () => {
    const user = userEvent.setup();
    await aberto();

    const janela = await abrirRemocao(user);

    await waitFor(() => expect(campoMotivo(janela)).toHaveFocus());
    expect(botaoRemover(janela)).not.toHaveFocus();
  });

  it('RF-18 / CA-6: Cancelar e Esc não chamam a API, com ou sem motivo digitado', async () => {
    const user = userEvent.setup();
    await aberto();

    let janela = await abrirRemocao(user);
    await user.type(campoMotivo(janela), MOTIVO);
    await user.click(within(janela).getByRole('button', { name: 'Cancelar' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());

    janela = await abrirRemocao(user);
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());

    expect(oportunidadeService.remover).not.toHaveBeenCalled();
    expect(screen.getByRole('heading', { level: 1, name: O3.titulo })).toBeInTheDocument();
  });

  it.each([
    ['vazio', '', INFORME_MOTIVO],
    ['só com espaços', '   ', INFORME_MOTIVO],
    ['com 7 caracteres', 'Mudança', TAMANHO_MOTIVO],
    ['com 501 caracteres', 'a'.repeat(501), TAMANHO_MOTIVO],
  ])('RS-17, RF-18 / CA-3: motivo %s mostra o erro no campo e não chama a API; a janela fica aberta com o texto', async (_caso, motivo, mensagem) => {
    const user = userEvent.setup();
    await aberto();

    const janela = await abrirRemocao(user);
    if (motivo) {
      await user.click(campoMotivo(janela));
      await user.paste(motivo);
    }
    await user.click(botaoRemover(janela));

    await waitFor(() => expect(campoMotivo(janela)).toHaveAccessibleDescription(contem(mensagem)));
    expect(oportunidadeService.remover).not.toHaveBeenCalled();
    expect(screen.getByRole('dialog')).toBe(janela);
    expect(campoMotivo(janela)).toHaveValue(motivo);
  });

  it('RF-18 / CA-3: o motivo não é aparado: com 10 caracteres contando os espaços, é aceito e enviado como foi digitado', async () => {
    oportunidadeService.remover.mockResolvedValue(undefined);
    const user = userEvent.setup();
    await aberto();

    const janela = await abrirRemocao(user);
    await user.type(campoMotivo(janela), '  Saúde.  ');
    await user.click(botaoRemover(janela));

    await waitFor(() => expect(oportunidadeService.remover).toHaveBeenCalledOnce());
    expect(oportunidadeService.remover.mock.calls[0][1]).toEqual({ motivo: '  Saúde.  ' });
  });

  it('RF-18 / CA-3: o 400 da API em campos.motivo aparece junto ao campo, e a janela continua aberta com o texto', async () => {
    oportunidadeService.remover.mockRejectedValue(erroApi(400, 'Um ou mais campos estão inválidos.', { motivo: TAMANHO_MOTIVO }));
    const user = userEvent.setup();
    await aberto();

    const janela = await abrirRemocao(user);
    await user.type(campoMotivo(janela), MOTIVO);
    await user.click(botaoRemover(janela));

    await waitFor(() => expect(campoMotivo(janela)).toHaveAccessibleDescription(contem(TAMANHO_MOTIVO)));
    expect(screen.getByRole('dialog')).toBe(janela);
    expect(campoMotivo(janela)).toHaveValue(MOTIVO);
  });

  it('RF-18 / CA-1, RS-50: com motivo válido, envia remover(id, { motivo })', async () => {
    oportunidadeService.remover.mockResolvedValue(undefined);
    const user = userEvent.setup();
    await aberto();

    const janela = await abrirRemocao(user);
    await user.type(campoMotivo(janela), MOTIVO);
    await user.click(botaoRemover(janela));

    await waitFor(() => expect(oportunidadeService.remover).toHaveBeenCalledOnce());
    expect(String(oportunidadeService.remover.mock.calls[0][0])).toBe('3');
    expect(oportunidadeService.remover.mock.calls[0][1]).toEqual({ motivo: MOTIVO });
  });

  it('RF-18 / CA-4: depois da remoção, o detalhe mostra o aviso fixo com Voltar para a busca, e o aviso recebe o foco', async () => {
    oportunidadeService.remover.mockResolvedValue(undefined);
    oportunidadeService.buscar.mockResolvedValue({ conteudo: [], pagina: 0, tamanho: 20, totalElementos: 0, totalPaginas: 0 });
    const user = userEvent.setup();
    await aberto();

    const janela = await abrirRemocao(user);
    await user.type(campoMotivo(janela), MOTIVO);
    await user.click(botaoRemover(janela));

    const aviso = await screen.findByText(contem(REMOVIDA_ADMIN(O3.titulo)));
    await waitFor(() => expect(aviso.closest('[tabindex="-1"]') ?? aviso).toHaveFocus());
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.queryByText(contem(AVISO_GOLPE))).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Remover oportunidade' })).not.toBeInTheDocument();
    const voltar = screen.getByRole('link', { name: 'Voltar para a busca' });
    expect(voltar).toHaveAttribute('href', '/oportunidades');

    await user.click(voltar);

    await waitFor(() => expect(roteador.state.location.pathname).toBe('/oportunidades'));
    expect(roteador.state.location.search).toBe('');
  });

  it('RNF-09 / CA-2: enquanto a remoção não termina, "Remover oportunidade" fica carregando e o clique duplo faz uma chamada só', async () => {
    const envio = pendente();
    oportunidadeService.remover.mockReturnValue(envio.promessa);
    const user = userEvent.setup();
    await aberto();

    const janela = await abrirRemocao(user);
    await user.type(campoMotivo(janela), MOTIVO);
    await user.dblClick(botaoRemover(janela));

    await waitFor(() => expect(botaoRemover(janela)).toHaveAttribute('aria-busy', 'true'));
    // Fase 7 (RNF-09, F7-17): o Button no carregando continua focável: aria-disabled no lugar do atributo disabled
    expect(botaoRemover(janela)).toHaveAttribute('aria-disabled', 'true');
    expect(botaoRemover(janela)).not.toHaveAttribute('disabled');
    await user.click(botaoRemover(janela));
    expect(oportunidadeService.remover).toHaveBeenCalledOnce();
    await act(async () => envio.resolver(undefined));
  });

  it.each([
    ['403', erroApi(403, 'Você não tem permissão para esta ação.'), 'Você não tem permissão para esta ação.'],
    ['404', erroApi(404, NAO_ENCONTRADA), NAO_ENCONTRADA],
  ])('UC-18: com o %s, a mensagem da API aparece num Alert dentro da janela, só com "Fechar"', async (_caso, erro, mensagem) => {
    oportunidadeService.remover.mockRejectedValue(erro);
    const user = userEvent.setup();
    await aberto();

    const janela = await abrirRemocao(user);
    await user.type(campoMotivo(janela), MOTIVO);
    await user.click(botaoRemover(janela));

    const alerta = await within(janela).findByRole('alert');
    expect(alerta).toHaveTextContent(mensagem);
    expect(within(janela).getByRole('button', { name: 'Fechar' })).toBeInTheDocument();
    expect(within(janela).queryByRole('button', { name: 'Remover oportunidade' })).not.toBeInTheDocument();
  });

  it.each([
    ['falha de rede', erroApi(0, MSG_REDE)],
    ['erro 500', erroApi(500, 'Ocorreu um erro inesperado. Tente de novo mais tarde.')],
  ])('RNF-10 / CA-16: com %s, um Alert dentro da janela avisa que não se sabe se a remoção foi gravada, e nada vai para trás da janela', async (_caso, erro) => {
    oportunidadeService.remover.mockRejectedValue(erro);
    const user = userEvent.setup();
    await aberto();

    const janela = await abrirRemocao(user);
    await user.type(campoMotivo(janela), MOTIVO);
    await user.click(botaoRemover(janela));

    const alerta = await within(janela).findByRole('alert');
    expect(alerta.textContent).not.toBe('');
    expect(screen.getAllByRole('alert').every((a) => janela.contains(a))).toBe(true);
    expect(screen.queryByText(contem(REMOVIDA_ADMIN(O3.titulo)))).not.toBeInTheDocument();
  });
});

// /gate da fatia 4, rodada 1 (B8): o título da aba acompanha o estado do detalhe
describe('OportunidadeDetalhePage, título da aba (RNF-10 / CA-14; RF-16 / CA-5; RF-18 / CA-4)', () => {
  it('RNF-10 / CA-14: enquanto a API não responde, a aba mostra "Carregando · Tsugira"; com o detalhe, "<título> · Tsugira"', async () => {
    const consulta = pendente();
    oportunidadeService.detalhar.mockReturnValue(consulta.promessa);
    renderizar();

    await waitFor(() => expect(document.title).toBe('Carregando · Tsugira'));
    await act(async () => consulta.resolver(O3));
    await screen.findByRole('heading', { level: 1, name: O3.titulo });
    await waitFor(() => expect(document.title).toBe(`${O3.titulo} · Tsugira`));
  });

  it('RNF-10 / CA-14, RF-16 / CA-5: com o 404, a aba mostra "Oportunidade não encontrada · Tsugira", sem ponto final', async () => {
    oportunidadeService.detalhar.mockRejectedValue(erroApi(404, NAO_ENCONTRADA));
    renderizar();

    await screen.findByText(NAO_ENCONTRADA);
    await waitFor(() => expect(document.title).toBe('Oportunidade não encontrada · Tsugira'));
  });

  it('RNF-10 / CA-14, RF-18 / CA-4: depois da remoção pelo ADMIN, o título principal passa a "Oportunidade removida" e a aba, a "Oportunidade removida · Tsugira"', async () => {
    sessao.usuario = ADMIN;
    oportunidadeService.remover.mockResolvedValue(undefined);
    const user = userEvent.setup();
    await aberto();

    const janela = await abrirRemocao(user);
    await user.type(campoMotivo(janela), MOTIVO);
    await user.click(botaoRemover(janela));

    await screen.findByText(contem(REMOVIDA_ADMIN(O3.titulo)));
    expect(screen.getByRole('heading', { level: 1, name: 'Oportunidade removida' })).toBeInTheDocument();
    await waitFor(() => expect(document.title).toBe('Oportunidade removida · Tsugira'));
  });

  it('RNF-10 / CA-14, RF-18 / CA-3: com a janela do ADMIN mostrando erro no motivo, a aba fica sem o prefixo Erro:, também depois de fechada com Esc', async () => {
    sessao.usuario = ADMIN;
    const user = userEvent.setup();
    await aberto();

    const janela = await abrirRemocao(user);
    await user.click(botaoRemover(janela));

    await waitFor(() => expect(campoMotivo(janela)).toHaveAccessibleDescription(contem(INFORME_MOTIVO)));
    expect(document.title).toBe(`${O3.titulo} · Tsugira`);
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    await waitFor(() => expect(document.title).toBe(`${O3.titulo} · Tsugira`));
  });

  it('RNF-10 / CA-14, RF-18 / CA-3: com erro no motivo da janela do ADMIN e depois de corrigido, a aba fica sem o prefixo Erro:', async () => {
    sessao.usuario = ADMIN;
    const user = userEvent.setup();
    await aberto();

    const janela = await abrirRemocao(user);
    await user.click(botaoRemover(janela));
    await waitFor(() => expect(campoMotivo(janela)).toHaveAccessibleDescription(contem(INFORME_MOTIVO)));
    expect(document.title).toBe(`${O3.titulo} · Tsugira`);
    await user.type(campoMotivo(janela), MOTIVO);

    await waitFor(() => expect(campoMotivo(janela)).not.toHaveAccessibleDescription(contem(INFORME_MOTIVO)));
    await waitFor(() => expect(document.title).toBe(`${O3.titulo} · Tsugira`));
  });
});

// /gate da fatia 4, rodada 1 (B10): voltar pelo histórico, sem empilhar outra entrada da busca
describe('OportunidadeDetalhePage, voltar pelo histórico (RF-16 / CA-8)', () => {
  it('RF-16 / CA-8: aberto a partir da busca, "Voltar para os resultados" volta à entrada da busca no histórico (navigate(-1)), sem criar entrada nova', async () => {
    oportunidadeService.buscar.mockResolvedValue({ conteudo: [O3], pagina: 0, tamanho: 20, totalElementos: 1, totalPaginas: 1 });
    oportunidadeService.detalhar.mockResolvedValue(O3);
    const user = userEvent.setup();
    renderizar(['/', '/oportunidades?texto=Recife'], 1);
    await user.click(await screen.findByRole('link', { name: contem(O3.titulo) }));
    await screen.findByRole('heading', { level: 1, name: O3.titulo });

    await user.click(screen.getByRole('link', { name: 'Voltar para os resultados' }));

    await waitFor(() => expect(roteador.state.location.pathname).toBe('/oportunidades'));
    expect(roteador.state.historyAction).toBe('POP');
    expect(roteador.state.location.search).toBe('?texto=Recife');
    // de volta à busca, o "voltar" seguinte do navegador sai dela (a página inicial), em vez de cair no detalhe ou numa segunda busca
    await act(async () => roteador.navigate(-1));
    await waitFor(() => expect(roteador.state.location.pathname).toBe('/'));
  });
});

// /gate da fatia 4, rodada 2: o id da rota vai para o caminho do pedido à API; o que não for número nunca chega a ela (CSPT), como no formulário
describe('OportunidadeDetalhePage, id da rota que não é número (RS-17, RS-23; RF-16)', () => {
  it.each(['abc', '12abc', '..%2Forganizacoes%2F5%2Fanalise'])('RS-17, RS-23: com o id "%s" na rota, não chama detalhar e mostra "Oportunidade não encontrada."', async (id) => {
    oportunidadeService.detalhar.mockRejectedValue(erroApi(400, 'Requisição inválida.'));
    renderizar([`/oportunidades/${id}`]);

    expect(await screen.findByRole('heading', { level: 1, name: NAO_ENCONTRADA })).toBeInTheDocument();
    expect(oportunidadeService.detalhar).not.toHaveBeenCalled();
  });
});

// fatia 5: textos de RF-16 / CA-11 a CA-13 e RF-19 (revistos pelos cenários da fatia 5) e de UC-11 e UC-21, "Na tela"
describe('OportunidadeDetalhePage, inscrição do CIDADAO (UC-11, UC-21, UC-22; RF-16 / CA-2, CA-3, CA-9, CA-11 a CA-13; RF-19)', () => {
  // lote do /gate (item 13): linguagem neutra na tela; a API continua respondendo o 409 com o texto dela (JA_INSCRITO_API)
  const JA_INSCRITO = 'Sua inscrição nesta oportunidade já foi feita. Veja em Minhas inscrições.';
  const JA_FEITA = 'Sua inscrição nesta oportunidade já foi feita.';
  const JA_INSCRITO_API = 'Você já está inscrito nesta oportunidade.';
  const NAO_CONFERIU = 'Não foi possível conferir sua inscrição. Confira sua internet e tente de novo.';
  const ENVIADA = 'Inscrição enviada.';
  const PROXIMO_PASSO =
    'Próximo passo: a organização vai analisar sua inscrição. Acompanhe a resposta em Minhas inscrições. A organização vai responder para ana@exemplo.com. Confira também a caixa de spam.';
  const SEM_CONFIRMACAO = 'Não sabemos se a inscrição foi enviada. Confira em Minhas inscrições.';
  const GRATUITA_FORMULARIO = 'A inscrição e a oportunidade são gratuitas. Não pague nada a ninguém para participar.';
  const DADOS_SENSIVEIS = 'Não inclua dados sensíveis, como números de documentos, renda ou endereço completo.';
  const ORGANIZACAO_VERA = 'A organização verá seu nome, seu e-mail e esta mensagem.';
  const MENSAGEM_LONGA = 'A mensagem pode ter no máximo 500 caracteres.';
  const MENSAGEM = 'Tenho interesse no turno da manhã.';

  const vazia = { conteudo: [], pagina: 0, tamanho: 20, totalElementos: 0, totalPaginas: 0 };
  const comInscricao = {
    conteudo: [
      {
        id: 21,
        oportunidadeId: 3,
        oportunidadeTitulo: O3.titulo,
        organizacaoNome: 'Coletivo Travessia',
        mensagem: MENSAGEM,
        status: 'PENDENTE',
        criadoEm: '2026-11-30T10:00:00',
        oportunidadeDisponivel: true,
        oportunidadeInicio: O3.inicio,
        oportunidadeLocal: O3.local,
        oportunidadeModalidade: 'PRESENCIAL',
        oportunidadeEditadaEm: null,
      },
    ],
    pagina: 0,
    tamanho: 20,
    totalElementos: 1,
    totalPaginas: 1,
  };
  const campoMensagem = () => screen.getByRole('textbox', { name: /^Mensagem/ });
  const enviarInscricao = () => within(campoMensagem().closest('form')).getAllByRole('button').find((botao) => botao.type === 'submit');
  const focoEm = (texto) => Boolean(document.activeElement && document.activeElement !== document.body && textoDe(document.activeElement).includes(texto));

  async function comoCidadao({ dados = O3, minhas = vazia, entradas } = {}) {
    sessao.usuario = CIDADAO;
    oportunidadeService.detalhar.mockResolvedValue(dados);
    inscricaoService.listarMinhas.mockResolvedValue(minhas);
    renderizar(entradas ?? [`/oportunidades/${dados.id}`]);
    await screen.findByRole('heading', { level: 1, name: dados.titulo });
    await waitFor(() => expect(inscricaoService.listarMinhas).toHaveBeenCalled());
  }

  async function abrirFormulario(user) {
    await user.click(await screen.findByRole('button', { name: 'Inscrever-se' }));
    return campoMensagem();
  }

  it('RF-16 / CA-2: CIDADAO sem inscrição: depois do detalhe, confere com listarMinhas({ oportunidadeId }) e "Inscrever-se" abre o formulário, sem ir ao login', async () => {
    const user = userEvent.setup();
    await comoCidadao();

    expect(String(inscricaoService.listarMinhas.mock.calls[0][0].oportunidadeId)).toBe('3');
    await abrirFormulario(user);

    expect(campoMensagem()).toBeInTheDocument();
    expect(roteador.state.location.pathname).toBe('/oportunidades/3');
    expect(screen.queryByText(contem(JA_FEITA))).not.toBeInTheDocument();
  });

  it('RF-16 / CA-3: CIDADAO já inscrito vê "Sua inscrição nesta oportunidade já foi feita. Veja em Minhas inscrições." no lugar do botão, em linguagem neutra', async () => {
    await comoCidadao({ minhas: comInscricao });

    expect(await screen.findByText(contem(JA_FEITA))).toBeInTheDocument();
    expect(textoDe(document.body)).toContain(JA_INSCRITO);
    expect(textoDe(document.body)).not.toContain(JA_INSCRITO_API);
    expect(inscreverSe()).toBeNull();
  });

  it('RF-16 / CA-11: enquanto a conferência não responde, a área do botão mostra "Carregando...", sem "Inscrever-se"', async () => {
    sessao.usuario = CIDADAO;
    oportunidadeService.detalhar.mockResolvedValue(O3);
    inscricaoService.listarMinhas.mockReturnValue(new Promise(() => {}));
    renderizar();
    await screen.findByRole('heading', { level: 1, name: O3.titulo });

    expect(await screen.findByText('Carregando...')).toBeInTheDocument();
    expect(inscreverSe()).toBeNull();
    expect(screen.queryByText(contem(JA_FEITA))).not.toBeInTheDocument();
  });

  it('RF-16 / CA-11: se a conferência falha, "Tentar de novo" refaz só listarMinhas, sem pedir o detalhe', async () => {
    sessao.usuario = CIDADAO;
    oportunidadeService.detalhar.mockResolvedValue(O3);
    inscricaoService.listarMinhas.mockRejectedValueOnce(erroApi(0, MSG_REDE)).mockResolvedValueOnce(vazia);
    const user = userEvent.setup();
    renderizar();

    expect(await screen.findByText(NAO_CONFERIU)).toBeInTheDocument();
    expect(inscreverSe()).toBeNull();
    await user.click(screen.getByRole('button', { name: 'Tentar de novo' }));

    expect(await screen.findByRole('button', { name: 'Inscrever-se' })).toBeInTheDocument();
    expect(inscricaoService.listarMinhas).toHaveBeenCalledTimes(2);
    expect(oportunidadeService.detalhar).toHaveBeenCalledOnce();
    expect(screen.queryByText(NAO_CONFERIU)).not.toBeInTheDocument();
  });

  it('RF-16 / CA-11: inscrito em oportunidade encerrada vê "Inscrições encerradas" e "Sua inscrição nesta oportunidade já foi feita." com o link Minhas inscrições', async () => {
    await comoCidadao({ dados: detalhe({ aberta: false }), minhas: comInscricao });

    expect(await screen.findByText(contem(JA_FEITA))).toBeInTheDocument();
    expect(textoDe(document.body)).toContain(JA_INSCRITO);
    expect(screen.getByText('Inscrições encerradas')).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: 'Minhas inscrições' }).some((link) => link.getAttribute('href') === '/minhas-inscricoes')).toBe(true);
    expect(inscreverSe()).toBeNull();
  });

  it.each([
    ['ORGANIZACAO', ORGANIZACAO],
    ['ADMIN', ADMIN],
    ['visitante', null],
  ])('RF-16 / CA-9: %s não chama listarMinhas', async (_perfil, usuario) => {
    sessao.usuario = usuario;
    await aberto();
    await new Promise((r) => setTimeout(r, 30));

    expect(inscricaoService.listarMinhas).not.toHaveBeenCalled();
  });

  it('RF-16 / CA-12: na volta do login, o foco fica em "Inscrever-se"', async () => {
    await comoCidadao({ entradas: [{ pathname: '/oportunidades/3', state: { focarTitulo: true } }] });

    const botao = await screen.findByRole('button', { name: 'Inscrever-se' });
    await waitFor(() => expect(botao).toHaveFocus());
  });

  it('RF-16 / CA-13: aberto de Minhas inscrições, o link de volta é "Voltar para Minhas inscrições" e leva à mesma página da lista', async () => {
    const user = userEvent.setup();
    await comoCidadao({ minhas: comInscricao, entradas: [{ pathname: '/oportunidades/3', state: { minhasInscricoes: '?pagina=2' } }] });

    expect(screen.queryByRole('link', { name: 'Voltar para os resultados' })).not.toBeInTheDocument();
    await user.click(screen.getByRole('link', { name: 'Voltar para Minhas inscrições' }));

    await waitFor(() => expect(roteador.state.location.pathname).toBe('/minhas-inscricoes'));
    expect(roteador.state.location.search).toBe('?pagina=2');
  });

  it('RF-19 / CA-8: com o formulário aberto, o aviso contra golpe aparece uma vez só', async () => {
    const user = userEvent.setup();
    await comoCidadao();

    await abrirFormulario(user);

    expect(screen.getAllByText(contem(AVISO_GOLPE))).toHaveLength(1);
    expect(screen.queryByText(contem(GRATUITA_FORMULARIO))).not.toBeInTheDocument();
  });

  it('RF-19 / CA-7, CA-9, RS-31: o campo Mensagem traz a dica contra dados sensíveis, e o aviso do que a organização verá vem antes do botão de enviar', async () => {
    const user = userEvent.setup();
    await comoCidadao();

    await abrirFormulario(user);

    expect(campoMensagem()).toHaveAccessibleDescription(contem(DADOS_SENSIVEIS));
    const aviso = screen.getByText(ORGANIZACAO_VERA);
    expect(Boolean(aviso.compareDocumentPosition(enviarInscricao()) & Node.DOCUMENT_POSITION_FOLLOWING)).toBe(true);
  });

  it('RF-19 / CA-1, CA-10, CA-11: depois do 201, o formulário dá lugar ao aviso fixo "Inscrição enviada." com o próximo passo, que recebe o foco', async () => {
    inscricaoService.criar.mockResolvedValue({ ...comInscricao.conteudo[0] });
    const user = userEvent.setup();
    await comoCidadao();

    await abrirFormulario(user);
    await user.type(campoMensagem(), MENSAGEM);
    await user.click(enviarInscricao());

    await waitFor(() => expect(inscricaoService.criar).toHaveBeenCalledOnce());
    const dados = inscricaoService.criar.mock.calls[0][0];
    expect(String(dados.oportunidadeId)).toBe('3');
    expect(dados.mensagem).toBe(MENSAGEM);
    const aviso = await screen.findByText(contem(ENVIADA));
    expect(textoDe(aviso.closest('[role="alert"], [role="status"], section, div'))).toContain(PROXIMO_PASSO);
    expect(screen.getAllByRole('link', { name: 'Minhas inscrições' }).some((link) => link.getAttribute('href') === '/minhas-inscricoes')).toBe(true);
    await waitFor(() => expect(focoEm(ENVIADA)).toBe(true));
    expect(screen.queryByRole('textbox', { name: /^Mensagem/ })).not.toBeInTheDocument();
    expect(screen.queryByText(contem(JA_FEITA))).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Fechar aviso' })).not.toBeInTheDocument();
  });

  it.each([0, 503])(
    'RF-19 / CA-12: status %s no envio mostra "Não sabemos se a inscrição foi enviada. Confira em Minhas inscrições." e mantém a mensagem no campo',
    async (status) => {
      inscricaoService.criar.mockRejectedValue(erroApi(status, status ? 'Ocorreu um erro inesperado. Tente de novo mais tarde.' : MSG_REDE));
      const user = userEvent.setup();
      await comoCidadao();

      await abrirFormulario(user);
      await user.type(campoMensagem(), MENSAGEM);
      await user.click(enviarInscricao());

      expect(await screen.findByText(contem(SEM_CONFIRMACAO.split(' Minhas inscrições')[0]))).toBeInTheDocument();
      expect(screen.getAllByRole('link', { name: 'Minhas inscrições' }).some((link) => link.getAttribute('href') === '/minhas-inscricoes')).toBe(true);
      await waitFor(() => expect(focoEm('Não sabemos se a inscrição foi enviada.')).toBe(true));
      expect(campoMensagem()).toHaveValue(MENSAGEM);
      expect(enviarInscricao()).toBeEnabled();
    },
  );

  // Fase 7 (RNF-10 / CA-23; classes.md, InscricaoNoDetalhe): o aviso passa de Alert tipo="erro" a tipo="alerta" (data-icone="alerta")
  it('RNF-10 / CA-23: o aviso "Não sabemos se a inscrição foi enviada." é do tipo alerta, com role alert e o ícone de alerta', async () => {
    inscricaoService.criar.mockRejectedValue(erroApi(0, MSG_REDE));
    const user = userEvent.setup();
    await comoCidadao();

    await abrirFormulario(user);
    await user.type(campoMensagem(), MENSAGEM);
    await user.click(enviarInscricao());

    const aviso = await screen.findByText(contem('Não sabemos se a inscrição foi enviada.'));
    const caixa = aviso.closest('[role="alert"]');
    expect(caixa).not.toBeNull();
    expect(caixa.querySelector('svg[aria-hidden="true"]')).toHaveAttribute('data-icone', 'alerta');
  });

  it('RF-19 / CA-12: o 409 de inscrição repetida depois de um envio sem confirmação mostra o aviso de inscrição enviada, não um erro', async () => {
    inscricaoService.criar.mockRejectedValueOnce(erroApi(0, MSG_REDE)).mockRejectedValueOnce(erroApi(409, JA_INSCRITO_API));
    const user = userEvent.setup();
    await comoCidadao();

    await abrirFormulario(user);
    await user.type(campoMensagem(), MENSAGEM);
    await user.click(enviarInscricao());
    await screen.findByText(contem('Não sabemos se a inscrição foi enviada.'));
    await user.click(enviarInscricao());

    expect(await screen.findByText(contem(ENVIADA))).toBeInTheDocument();
    expect(screen.getByText(contem('Próximo passo: a organização vai analisar sua inscrição.'))).toBeInTheDocument();
    expect(screen.queryByText(contem(JA_FEITA))).not.toBeInTheDocument();
    expect(screen.queryByText(contem(JA_INSCRITO_API))).not.toBeInTheDocument();
    expect(inscricaoService.criar).toHaveBeenCalledTimes(2);
  });

  it('RF-19 / CA-2: sem envio anterior, o 409 de inscrição repetida mostra "Sua inscrição nesta oportunidade já foi feita. Veja em Minhas inscrições.", em linguagem neutra', async () => {
    inscricaoService.criar.mockRejectedValue(erroApi(409, JA_INSCRITO_API));
    const user = userEvent.setup();
    await comoCidadao();

    await abrirFormulario(user);
    await user.click(enviarInscricao());

    expect(await screen.findByText(contem(JA_FEITA))).toBeInTheDocument();
    expect(textoDe(document.body)).toContain(JA_INSCRITO);
    expect(screen.queryByText(contem(JA_INSCRITO_API))).not.toBeInTheDocument();
    expect(screen.queryByText(contem(ENVIADA))).not.toBeInTheDocument();
  });

  it('RF-19 / CA-13, CA-3, RS-17: o campo mostra "0 de 500 caracteres", colar 520 não corta e o envio mostra o erro sem chamar a API', async () => {
    const user = userEvent.setup();
    await comoCidadao();

    await abrirFormulario(user);
    expect(campoMensagem()).toHaveAccessibleDescription(contem('0 de 500 caracteres'));
    await user.click(campoMensagem());
    await user.paste('a'.repeat(520));

    expect(campoMensagem()).toHaveValue('a'.repeat(520));
    expect(campoMensagem()).toHaveAccessibleDescription(contem('520 de 500 caracteres'));
    await user.click(enviarInscricao());

    await waitFor(() => expect(campoMensagem()).toHaveAccessibleDescription(contem(MENSAGEM_LONGA)));
    expect(inscricaoService.criar).not.toHaveBeenCalled();
  });

  it('RNF-09 / CA-2: enquanto a inscrição não termina, o botão fica carregando e o clique duplo faz uma chamada só', async () => {
    const envio = pendente();
    inscricaoService.criar.mockReturnValue(envio.promessa);
    const user = userEvent.setup();
    await comoCidadao();

    await abrirFormulario(user);
    const botao = enviarInscricao();
    await user.click(botao);
    await user.click(botao);

    // Fase 7 (RNF-09, F7-17): o Button no carregando continua focável: aria-disabled no lugar do atributo disabled
    expect(botao).toHaveAttribute('aria-disabled', 'true');
    expect(botao).not.toHaveAttribute('disabled');
    await user.click(botao);
    expect(botao).toHaveAttribute('aria-busy', 'true');
    expect(inscricaoService.criar).toHaveBeenCalledOnce();
    await act(async () => envio.resolver({ ...comInscricao.conteudo[0] }));
  });

  // ---------- lote de correções do /gate da fatia 5 ----------

  it('RF-16 / CA-11, RNF-10 / CA-4: a conferência que falha de novo leva o foco ao novo "Tentar de novo"; quando dá certo, o foco vai a "Inscrever-se"', async () => {
    sessao.usuario = CIDADAO;
    oportunidadeService.detalhar.mockResolvedValue(O3);
    inscricaoService.listarMinhas.mockRejectedValueOnce(erroApi(0, MSG_REDE)).mockRejectedValueOnce(erroApi(0, MSG_REDE)).mockResolvedValueOnce(vazia);
    const user = userEvent.setup();
    renderizar();

    expect(await screen.findByText(NAO_CONFERIU)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Tentar de novo' }));

    await waitFor(() => expect(inscricaoService.listarMinhas).toHaveBeenCalledTimes(2));
    await waitFor(() => expect(screen.getByRole('button', { name: 'Tentar de novo' })).toHaveFocus());
    await user.click(screen.getByRole('button', { name: 'Tentar de novo' }));

    const botao = await screen.findByRole('button', { name: 'Inscrever-se' });
    await waitFor(() => expect(botao).toHaveFocus());
  });

  it('RF-16 / CA-11, RNF-10 / CA-4: depois de "Tentar de novo", quem já tem inscrição recebe o foco no texto de inscrição já feita', async () => {
    sessao.usuario = CIDADAO;
    oportunidadeService.detalhar.mockResolvedValue(O3);
    inscricaoService.listarMinhas.mockRejectedValueOnce(erroApi(0, MSG_REDE)).mockResolvedValueOnce(comInscricao);
    const user = userEvent.setup();
    renderizar();

    await user.click(await screen.findByRole('button', { name: 'Tentar de novo' }));

    await screen.findByText(contem(JA_FEITA));
    await waitFor(() => expect(focoEm(JA_FEITA)).toBe(true));
  });

  it('RF-19, NBR 17225: o formulário de inscrição tem o nome acessível "Inscrever-se nesta oportunidade"', async () => {
    const user = userEvent.setup();
    await comoCidadao();

    await abrirFormulario(user);

    expect(screen.getByRole('form', { name: 'Inscrever-se nesta oportunidade' })).toContainElement(campoMensagem());
  });

  it('RNF-10 / CA-7: com a mensagem alterada, "Cancelar" pergunta "Sair sem salvar?"; "Continuar preenchendo" mantém o texto, e "Sair sem salvar" fecha o formulário e limpa o texto', async () => {
    const user = userEvent.setup();
    await comoCidadao();

    await abrirFormulario(user);
    await user.type(campoMensagem(), MENSAGEM);
    await user.click(screen.getByRole('button', { name: 'Cancelar' }));

    let janela = await screen.findByRole('dialog', { name: 'Sair sem salvar?' });
    await user.click(within(janela).getByRole('button', { name: 'Continuar preenchendo' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(campoMensagem()).toHaveValue(MENSAGEM);

    await user.click(screen.getByRole('button', { name: 'Cancelar' }));
    janela = await screen.findByRole('dialog', { name: 'Sair sem salvar?' });
    await user.click(within(janela).getByRole('button', { name: 'Sair sem salvar' }));

    await waitFor(() => expect(screen.queryByRole('textbox', { name: /^Mensagem/ })).not.toBeInTheDocument());
    await abrirFormulario(user);
    expect(campoMensagem()).toHaveValue('');
    expect(inscricaoService.criar).not.toHaveBeenCalled();
  });

  it('RNF-10 / CA-7: sem mensagem digitada, "Cancelar" fecha o formulário sem perguntar', async () => {
    const user = userEvent.setup();
    await comoCidadao();

    await abrirFormulario(user);
    await user.click(screen.getByRole('button', { name: 'Cancelar' }));

    await waitFor(() => expect(screen.queryByRole('textbox', { name: /^Mensagem/ })).not.toBeInTheDocument());
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('RNF-10 / CA-7: com a mensagem alterada, sair por um link pergunta "Sair sem salvar?" e a tela não muda', async () => {
    const user = userEvent.setup();
    await comoCidadao();

    await abrirFormulario(user);
    await user.type(campoMensagem(), MENSAGEM);
    await user.click(screen.getByRole('link', { name: 'Voltar para os resultados' }));

    expect(await screen.findByRole('dialog', { name: 'Sair sem salvar?' })).toBeInTheDocument();
    expect(roteador.state.location.pathname).toBe('/oportunidades/3');
    expect(campoMensagem()).toHaveValue(MENSAGEM);
  });

  it('RNF-10 / CA-14: o envio recusado pela regra de tamanho mostra o erro no campo e o título da aba fica sem o prefixo Erro:', async () => {
    const user = userEvent.setup();
    await comoCidadao();

    await abrirFormulario(user);
    await user.click(campoMensagem());
    await user.paste('a'.repeat(520));
    await user.click(enviarInscricao());

    await waitFor(() => expect(campoMensagem()).toHaveAccessibleDescription(/Erro:/));
    expect(document.title).toBe(`${O3.titulo} · Tsugira`);
  });

  it('RS-17, RF-19 / CA-3, RNF-10 / CA-14: o 400 com campos.mensagem leva o foco ao campo, a aba fica sem o prefixo Erro:, e sair do campo não apaga o erro do servidor', async () => {
    const ERRO_DO_SERVIDOR = 'A mensagem tem caracteres que não são aceitos.';
    inscricaoService.criar.mockRejectedValue(erroApi(400, 'Um ou mais campos estão inválidos.', { mensagem: ERRO_DO_SERVIDOR }));
    const user = userEvent.setup();
    await comoCidadao();

    await abrirFormulario(user);
    await user.type(campoMensagem(), MENSAGEM);
    await user.click(enviarInscricao());

    await waitFor(() => expect(campoMensagem()).toHaveAccessibleDescription(contem(ERRO_DO_SERVIDOR)));
    await waitFor(() => expect(campoMensagem()).toHaveFocus());
    expect(document.title).toBe(`${O3.titulo} · Tsugira`);
    await user.tab();

    expect(campoMensagem()).not.toHaveFocus();
    expect(campoMensagem()).toHaveAccessibleDescription(contem(ERRO_DO_SERVIDOR));
  });

  it.each([
    ['409 de inscrições encerradas', 409, 'As inscrições desta oportunidade estão encerradas.'],
    ['404', 404, 'Oportunidade não encontrada.'],
  ])('RF-19 / CA-4, CA-5: depois do %s no envio, o formulário sai e fica o aviso com o link "Buscar oportunidades"', async (_caso, status, mensagem) => {
    inscricaoService.criar.mockRejectedValue(erroApi(status, mensagem));
    const user = userEvent.setup();
    await comoCidadao();

    await abrirFormulario(user);
    await user.type(campoMensagem(), MENSAGEM);
    await user.click(enviarInscricao());

    await waitFor(() => expect(textoDe(document.body)).toContain(mensagem));
    await waitFor(() => expect(screen.queryByRole('textbox', { name: /^Mensagem/ })).not.toBeInTheDocument());
    expect(screen.queryByRole('button', { name: 'Enviar inscrição' })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Buscar oportunidades' })).toHaveAttribute('href', '/oportunidades');
  });
});
