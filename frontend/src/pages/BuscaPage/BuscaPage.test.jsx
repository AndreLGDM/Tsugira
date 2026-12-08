import { act, cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RouterProvider, createMemoryRouter, useParams } from 'react-router';

// busca ampliada (classes.md, "O que a busca ampliada acrescentou"): sugerirCidades saiu do serviço, e o campo "Cidade" com ela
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
// a busca é pública: o visitante sem sessão
const sessao = vi.hoisted(() => ({ usuario: null, carregando: false }));
vi.mock('../../SessaoProvider', () => ({ default: ({ children }) => children, useSessao: () => sessao }));

import BuscaPage from './BuscaPage';

// textos de docs/02-requisitos.md (RF-15, RF-17, RNF-08, RNF-10) e de UC-10, "Na tela"
// RF-15 / CA-5 (busca ampliada, itens 9 e 13): palavras de exemplo e, com categoria ou público aplicados, "Ou limpe os filtros acima."
const VAZIA = 'Nenhuma oportunidade encontrada. Tente palavras como curso, internet, Salvador ou mulheres.';
const OU_LIMPE = 'Ou limpe os filtros acima.';
const VAZIA_COM_FILTRO = `${VAZIA} ${OU_LIMPE}`;
// RF-15 / CA-5 (/gate da fatia 4): a busca sem filtro e sem resultado não manda mudar filtros que a pessoa não aplicou
const SEM_OPORTUNIDADES = 'Ainda não há oportunidades abertas. Volte mais tarde.';
const CARREGAR_FALHOU = 'Não foi possível carregar. Verifique sua conexão e tente de novo.';
const MSG_REDE = 'Não foi possível conectar. Verifique sua internet e tente de novo.';
// RF-15 / CA-14 e CA-15 (busca ampliada, item 12): a mesma mensagem na API e na tela, uma por vez
const CURTO = 'Digite pelo menos 2 letras ou apague o campo.';
const LONGO = 'Use no máximo 80 letras.';
const DICA = 'Procure pelo tema, pela cidade, pelo público ou pelo nome da organização.';
const PLACEHOLDER = 'Ex.: informática em Recife';
// RNF-08 / CA-4, RS-56: o selo do cartão da oportunidade de demonstração
const SELO_DEMO = 'Exemplo fictício';

const erroApi = (status, mensagem) => Object.assign(new Error(mensagem), { status, mensagem });
// RNF-10 / CA-12 (fatia 5): o título da lista é um título (h1 a h6) com tabIndex="-1"
const focoNoTituloDaLista = () => {
  const ativo = document.activeElement;
  return Boolean(ativo && ativo.matches('h1, h2, h3, h4, h5, h6, [role="heading"]') && ativo.getAttribute('tabindex') === '-1');
};
const contem = (texto) => new RegExp(texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
const normal = (texto) => texto.replace(/\s+/g, ' ').trim();
// o elemento mais interno cujo texto inteiro é `texto` (a frase pode vir em mais de um nó de texto)
const textoInteiro = (texto) => (_conteudo, elemento) => normal(elemento.textContent) === texto && ![...elemento.children].some((filho) => normal(filho.textContent) === texto);
// a mensagem de lista vazia que se vê (a região role="status" também a anuncia)
const mensagemVisivel = (texto) => {
  const todas = screen.getAllByText(textoInteiro(texto));
  return todas.find((elemento) => !elemento.closest('[role="status"]')) ?? todas[0];
};
// a região role="status" do anúncio do resultado (RF-15 / CA-12)
const anuncioDoResultado = () => screen.getAllByRole('status').find((regiao) => regiao.closest('form') === null);
const ordem = (antes, depois) => Boolean(antes.compareDocumentPosition(depois) & Node.DOCUMENT_POSITION_FOLLOWING);

// dados fictícios: as oportunidades O1 a O3 de RF-15, todas de organizações aprovadas
const INCLUSAO = { id: 4, nome: 'Inclusão digital' };
const EMPREENDEDORISMO = { id: 5, nome: 'Empreendedorismo' };
const DOCUMENTACAO = { id: 1, nome: 'Documentação e cidadania' };
const CATEGORIAS = [DOCUMENTACAO, EMPREENDEDORISMO, INCLUSAO];
const oportunidade = (id, extra = {}) => ({
  id,
  titulo: `Oportunidade ${id}`,
  organizacaoNome: 'Coletivo Travessia',
  categoriaNome: 'Inclusão digital',
  publicoPrioritario: 'GERAL',
  modalidade: 'PRESENCIAL',
  cidade: 'Recife',
  uf: 'PE',
  local: 'Rua da Aurora, 100 — Boa Vista',
  inicio: '2027-01-05T14:00:00',
  prazo: '2026-12-31',
  vagas: 30,
  aberta: true,
  demonstracao: false,
  ...extra,
});
const O1 = oportunidade(1, { titulo: 'Mutirão de emissão de documentos', resumo: 'Emissão gratuita de RG, CPF e segunda via de certidão de nascimento.', categoriaNome: 'Documentação e cidadania', cidade: 'São Paulo', uf: 'SP', prazo: '2026-12-10' });
const O3 = oportunidade(3, { titulo: 'Curso gratuito de informática básica', resumo: 'Aulas de computador para iniciantes.', publicoPrioritario: 'PESSOAS_50_MAIS', prazo: '2026-12-15' });
const O2 = oportunidade(2, {
  titulo: 'Oficina de empreendedorismo para mulheres',
  resumo: 'Como formalizar o seu negócio, com horário flexível.',
  categoriaNome: 'Empreendedorismo',
  publicoPrioritario: 'MULHERES',
  modalidade: 'ONLINE',
  local: null,
  prazo: '2026-12-20',
  vagas: 1,
});
const pagina = (conteudo, { numero = 0, totalPaginas = conteudo.length ? 1 : 0, totalElementos = conteudo.length } = {}) => ({
  conteudo,
  pagina: numero,
  tamanho: 20,
  totalElementos,
  totalPaginas,
});
// 22 oportunidades em duas páginas de 20 (RNF-10 / CA-12)
const VINTE_E_DUAS = Array.from({ length: 22 }, (_, i) => oportunidade(i + 1));
const paginada = async ({ page = 0 } = {}) => pagina(VINTE_E_DUAS.slice(page * 20, page * 20 + 20), { numero: page, totalPaginas: 2, totalElementos: 22 });

const campoTexto = () => screen.getByRole('textbox', { name: /^O que você procura\?/ });
const categoria = () => screen.getByRole('combobox', { name: /^Categoria/ });
const publico = () => screen.getByRole('combobox', { name: /^Público/ });
const buscarBotao = () => screen.getByRole('button', { name: 'Buscar' });
const endereco = () => new URLSearchParams(roteador.state.location.search);
const ultimaBusca = () => oportunidadeService.buscar.mock.calls.at(-1)?.[0] ?? {};
const paginaDaBusca = (parametros) => parametros?.page ?? 0;
const cartaoDe = (titulo) => screen.getByRole('heading', { level: 3, name: titulo }).closest('li, article');

function DetalheFalso() {
  const { id } = useParams();
  return <h1>Detalhe da oportunidade {id}</h1>;
}

let roteador;
function renderizar(entrada = '/oportunidades') {
  roteador = createMemoryRouter(
    [
      { path: '/oportunidades', element: <BuscaPage /> },
      { path: '/oportunidades/:id', element: <DetalheFalso /> },
    ],
    { initialEntries: [entrada] },
  );
  return render(<RouterProvider router={roteador} />);
}

async function aberta(conteudo = [O1, O3, O2], entrada) {
  oportunidadeService.buscar.mockResolvedValue(pagina(conteudo));
  renderizar(entrada);
  if (conteudo.length) await screen.findByText(conteudo[0].titulo);
  else await waitFor(() => expect(anuncioDoResultado()).not.toHaveTextContent('Carregando...'));
}

// as categorias chegam depois da primeira busca: escolher uma exige a lista no seletor
const categoriasCarregadas = () => waitFor(() => expect(within(categoria()).getAllByRole('option').length).toBeGreaterThan(1));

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
  categoriaService.listar.mockResolvedValue(CATEGORIAS);
});

describe('BuscaPage, estados da lista (RNF-10 / CA-8; RF-15 / CA-5, CA-12)', () => {
  it('RNF-10 / CA-8: enquanto a API não responde, mostra "Carregando..." numa região role="status"', async () => {
    oportunidadeService.buscar.mockReturnValue(new Promise(() => {}));
    renderizar();

    const carregando = await screen.findByText('Carregando...');
    expect(carregando.closest('[role="status"]')).not.toBeNull();
  });

  it('RNF-10 / CA-8: com erro de rede, mostra a mensagem e "Tentar de novo", que refaz a busca e mostra a lista', async () => {
    oportunidadeService.buscar.mockRejectedValueOnce(erroApi(0, MSG_REDE)).mockResolvedValueOnce(pagina([O1]));
    const user = userEvent.setup();
    renderizar();

    expect(await screen.findByText(CARREGAR_FALHOU)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Tentar de novo' }));

    expect(await screen.findByText(O1.titulo)).toBeInTheDocument();
    expect(oportunidadeService.buscar).toHaveBeenCalledTimes(2);
    expect(screen.queryByText(CARREGAR_FALHOU)).not.toBeInTheDocument();
  });

  it('RF-15 / CA-5, CA-9, CA-12: sem filtro e sem resultado, a região role="status" anuncia "Ainda não há oportunidades abertas. Volte mais tarde.", sem "Tente palavras" e sem "Limpar filtros"', async () => {
    await aberta([]);

    const mensagens = screen.getAllByText(SEM_OPORTUNIDADES);
    expect(mensagens.some((elemento) => elemento.closest('[role="status"]'))).toBe(true);
    expect(screen.queryByText(/Tente palavras/)).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Limpar filtros' })).not.toBeInTheDocument();
  });

  it('RF-15 / CA-5, CA-9: só com o texto "Manaus" aplicado, a lista vazia mostra as palavras de exemplo, sem "Ou limpe os filtros acima." e sem botão; o único "Limpar filtros" vem antes da mensagem', async () => {
    await aberta([], '/oportunidades?texto=Manaus');

    const mensagem = mensagemVisivel(VAZIA);
    expect(screen.queryByText(contem(OU_LIMPE))).not.toBeInTheDocument();
    expect(screen.queryByText(SEM_OPORTUNIDADES)).not.toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: 'Limpar filtros' })).toHaveLength(1);
    expect(ordem(screen.getByRole('button', { name: 'Limpar filtros' }), mensagem)).toBe(true);
    expect(within(mensagem.parentElement).queryByRole('button')).not.toBeInTheDocument();
  });

  it.each([
    ['a categoria "Orientação jurídica"', '/oportunidades?categoriaId=6'],
    ['o público', '/oportunidades?publicoPrioritario=MIGRANTES'],
    ['texto e categoria', '/oportunidades?texto=oficina&categoriaId=6'],
  ])('RF-15 / CA-5: com %s aplicado e a lista vazia, a mensagem termina com "Ou limpe os filtros acima.", sem botão junto dela', async (_caso, entrada) => {
    await aberta([], entrada);

    const mensagem = mensagemVisivel(VAZIA_COM_FILTRO);
    expect(screen.getAllByRole('button', { name: 'Limpar filtros' })).toHaveLength(1);
    expect(ordem(screen.getByRole('button', { name: 'Limpar filtros' }), mensagem)).toBe(true);
  });

  it('RF-15 / CA-12: com a lista vazia, a região role="status" anuncia a mensagem de lista vazia', async () => {
    await aberta([], '/oportunidades?texto=Manaus');

    expect(anuncioDoResultado()).toHaveTextContent(VAZIA);
  });
});

describe('BuscaPage, cartões (RF-15 / CA-6, RF-17, RNF-08 / CA-4)', () => {
  it('RF-15 / CA-6, RNF-10 / CA-5, CA-6: o cartão mostra título, organização, categoria, público, modalidade, cidade e UF, local, início, prazo e vagas', async () => {
    await aberta([O3]);

    const cartao = cartaoDe(O3.titulo);
    expect(within(cartao).getByText(contem('Coletivo Travessia'))).toBeInTheDocument();
    expect(within(cartao).getByText(contem('Inclusão digital'))).toBeInTheDocument();
    expect(within(cartao).getByText(contem('Pessoas com 50 anos ou mais'))).toBeInTheDocument();
    expect(screen.queryByText(contem('PESSOAS_50_MAIS'))).not.toBeInTheDocument();
    expect(within(cartao).getByText(contem('Presencial'))).toBeInTheDocument();
    expect(within(cartao).getAllByText(contem('Recife')).length).toBeGreaterThan(0);
    expect(within(cartao).getAllByText(contem('PE')).length).toBeGreaterThan(0);
    expect(within(cartao).getByText(contem('Rua da Aurora, 100 — Boa Vista'))).toBeInTheDocument();
    expect(within(cartao).getByText(contem('05/01/2027 às 14:00'))).toBeInTheDocument();
    expect(within(cartao).getByText(contem('15/12/2026'))).toBeInTheDocument();
    expect(within(cartao).getByText(contem('30 vagas no total'))).toBeInTheDocument();
    expect(document.body.textContent).not.toMatch(/\d{4}-\d{2}-\d{2}/);
  });

  it('RF-11 / CA-7, RF-15 / CA-6: na oportunidade ONLINE, o cartão mostra "Online" no lugar do endereço, e 1 vaga aparece como "1 vaga no total"', async () => {
    await aberta([O2]);

    expect(within(cartaoDe(O2.titulo)).getAllByText(contem('Online')).length).toBeGreaterThan(0);
    // /gate, rodada 1: "Online" uma vez só no cartão, na linha "Modalidade", sem a linha "Local"
    expect(cartaoDe(O2.titulo).textContent.match(/Online/g)).toHaveLength(1);
    expect(within(cartaoDe(O2.titulo)).queryByText('Local')).not.toBeInTheDocument();
    expect(screen.queryByText(contem('Rua da Aurora'))).not.toBeInTheDocument();
    expect(screen.getByText(contem('1 vaga no total'))).toBeInTheDocument();
  });

  it('RF-17 / CA-1, CA-3: só a oportunidade para mulheres tem o selo "Para mulheres", em texto', async () => {
    await aberta([O1, O2]);

    expect(screen.getAllByText('Para mulheres')).toHaveLength(1);
    expect(within(cartaoDe(O2.titulo)).getByText('Para mulheres')).toBeInTheDocument();
  });

  it('RF-16: o título do cartão leva ao detalhe da oportunidade', async () => {
    const user = userEvent.setup();
    await aberta([O3]);

    const link = screen.getByRole('link', { name: contem(O3.titulo) });
    expect(link).toHaveAttribute('href', '/oportunidades/3');
    await user.click(link);

    expect(await screen.findByRole('heading', { name: 'Detalhe da oportunidade 3' })).toBeInTheDocument();
  });

  it('RS-20: título, resumo, organização e local com marcação HTML aparecem como texto', async () => {
    const titulo = '<img src=x onerror=alert(1)>Curso';
    const resumo = '<img src=x onerror=alert(1)>Aulas de computador';
    await aberta([oportunidade(9, { titulo, resumo, organizacaoNome: '<b>Coletivo</b>', local: '<i>Rua</i> 1' })]);

    expect(screen.getByText(titulo)).toBeInTheDocument();
    expect(screen.getByText(resumo)).toBeInTheDocument();
    expect(screen.getByText(contem('<b>Coletivo</b>'))).toBeInTheDocument();
    expect(screen.getByText(contem('<i>Rua</i> 1'))).toBeInTheDocument();
    expect(document.body.querySelector('img[src="x"], b, i')).toBeNull();
  });

  it('RF-15 / CA-22: cada cartão da busca mostra o resumo da descrição, logo depois dos selos', async () => {
    await aberta([O1, O3, O2]);

    for (const dados of [O1, O3, O2]) {
      const resumo = within(cartaoDe(dados.titulo)).getByText(dados.resumo);
      const faixa = screen.getByRole('heading', { level: 3, name: dados.titulo }).nextElementSibling;
      expect(ordem(faixa, resumo)).toBe(true);
      expect(resumo.closest('a, h3')).toBeNull();
    }
    expect(screen.getByText('Aulas de computador para iniciantes.')).toBeInTheDocument();
    expect(screen.queryByText(/iniciantes\.…/)).not.toBeInTheDocument();
  });

  it('RNF-10 / CA-6: o seletor de público mostra os textos de tela, nunca os códigos', async () => {
    await aberta([O1]);

    const opcoes = within(publico()).getAllByRole('option').map((opcao) => opcao.textContent);
    expect(opcoes).toEqual(
      expect.arrayContaining([
        'Público geral',
        'Mulheres',
        'Pessoas com 50 anos ou mais',
        'Pessoas migrantes',
        'Pessoas desempregadas',
        'Pessoas de baixa renda',
        'Pessoas moradoras de periferia',
      ]),
    );
    expect(opcoes.join(' ')).not.toMatch(/PESSOAS_50_MAIS|MULHERES/);
  });

  it('RF-15 / CA-6: o seletor de categoria mostra as categorias de categoriaService.listar()', async () => {
    await aberta([O1]);

    await waitFor(() => expect(within(categoria()).getAllByRole('option').map((opcao) => opcao.textContent)).toEqual(expect.arrayContaining(CATEGORIAS.map((c) => c.nome))));
    expect(categoriaService.listar).toHaveBeenCalledOnce();
  });

  it('NBR 17225, RNF-02: o título de cada cartão é um h3 sob o h2 "Resultados" do título da lista', async () => {
    await aberta([O1, O3]);

    const h2 = screen.getByRole('heading', { level: 2, name: 'Resultados' });
    const h3 = screen.getByRole('heading', { level: 3, name: O1.titulo });
    expect(ordem(h2, h3)).toBe(true);
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(2);
  });
});

// Busca ampliada, itens 1, 3 e 23 de cenarios/busca-ampliada.md: o selo vem do campo `demonstracao` calculado pelo servidor
describe('BuscaPage, selo de demonstração no cartão (RNF-08 / CA-4, RS-56)', () => {
  const DEMO = oportunidade(7, { titulo: 'Informática básica para adultos', demonstracao: true });

  it('RNF-08 / CA-4, RS-56: com demonstracao verdadeiro, o cartão mostra "Exemplo fictício" logo depois do título, fora do link, que continua com o nome só do título', async () => {
    await aberta([DEMO, O1]);

    const titulo = screen.getByRole('heading', { level: 3, name: DEMO.titulo });
    const selo = within(cartaoDe(DEMO.titulo)).getByText(SELO_DEMO);
    expect(selo.closest('a')).toBeNull();
    expect(titulo).not.toContainElement(selo);
    expect(ordem(titulo, selo)).toBe(true);
    expect(screen.getByRole('link', { name: DEMO.titulo })).toBeInTheDocument();
    expect(screen.getAllByText(SELO_DEMO)).toHaveLength(1);
  });

  it('RNF-08 / CA-4, RS-56: o selo é texto comum, sem role="status", sem aria-live e sem receber o foco', async () => {
    await aberta([DEMO]);

    const selo = screen.getByText(SELO_DEMO);
    expect(selo.closest('[role="status"], [role="alert"], [aria-live]')).toBeNull();
    expect(selo.closest('[tabindex], button, a')).toBeNull();
  });

  it('RNF-08 / CA-4: com demonstracao falso ou sem o campo, nenhum cartão tem o selo', async () => {
    const { demonstracao: _semCampo, ...semCampo } = oportunidade(8, { titulo: 'Oficina sem o campo' });
    await aberta([O1, semCampo]);

    expect(screen.queryByText(SELO_DEMO)).not.toBeInTheDocument();
    expect(screen.queryByText(/fictíci/i)).not.toBeInTheDocument();
  });

  // pedido do usuário (2026-12-05, só apresentação): os selos ficam numa faixa própria, logo depois do título no DOM (o CSS a leva ao topo)
  it('RNF-08 / CA-4, RF-17 / CA-1: "Para mulheres" e "Exemplo fictício" ficam na mesma faixa, logo depois do título, nessa ordem e em elementos separados', async () => {
    await aberta([{ ...O2, demonstracao: true }]);

    const titulo = screen.getByRole('heading', { level: 3, name: O2.titulo });
    const faixa = titulo.nextElementSibling;
    const mulheres = within(faixa).getByText('Para mulheres');
    const demo = within(faixa).getByText(SELO_DEMO);
    expect(mulheres).not.toBe(demo);
    expect(mulheres).not.toContainElement(demo);
    expect(ordem(mulheres, demo)).toBe(true);
    expect(faixa.closest('a')).toBeNull();
  });

  it.each([
    ['só "Para mulheres"', O2, ['Para mulheres']],
    ['só "Exemplo fictício"', DEMO, [SELO_DEMO]],
  ])('RNF-08 / CA-4, RF-17 / CA-1: com %s, o selo fica na faixa logo depois do título', async (_caso, dados, selos) => {
    await aberta([dados]);

    const faixa = screen.getByRole('heading', { level: 3, name: dados.titulo }).nextElementSibling;
    expect(faixa.tagName).not.toBe('DL');
    expect(normal(faixa.textContent)).toBe(selos.join(' '));
  });

  it('RF-15 / CA-6: a faixa dos selos existe em todo cartão, mesmo vazia: logo depois do título vem ela, e não os dados', async () => {
    await aberta([O1]);

    const faixa = screen.getByRole('heading', { level: 3, name: O1.titulo }).nextElementSibling;
    expect(faixa).not.toBeNull();
    expect(faixa.tagName).not.toBe('DL');
    expect(faixa.querySelector('dl')).toBeNull();
    expect(normal(faixa.textContent)).toBe('');
  });

  it('RF-17 / CA-1: com o selo "Para mulheres", o cartão não repete a linha "Público"; nos outros públicos, a linha continua', async () => {
    await aberta([O2, O3]);

    const deMulheres = cartaoDe(O2.titulo);
    expect(within(deMulheres).queryByText(/^Público/)).not.toBeInTheDocument();
    expect(within(deMulheres).queryByText('Mulheres')).not.toBeInTheDocument();
    expect(within(deMulheres).getAllByText('Para mulheres')).toHaveLength(1);
    const deOutroPublico = cartaoDe(O3.titulo);
    expect(within(deOutroPublico).getByText('Público')).toBeInTheDocument();
    expect(within(deOutroPublico).getByText(contem('Pessoas com 50 anos ou mais'))).toBeInTheDocument();
  });
});

describe('BuscaPage, anúncio do total (RF-15 / CA-12)', () => {
  it.each([
    ['2 oportunidades encontradas.', [O1, O3]],
    ['1 oportunidade encontrada.', [O1]],
  ])('RF-15 / CA-12: logo acima da lista, numa região role="status", anuncia "%s"', async (texto, conteudo) => {
    await aberta(conteudo);

    const anuncio = await screen.findByText(texto);
    expect(anuncio.closest('[role="status"]')).not.toBeNull();
    expect(ordem(anuncio, screen.getByText(conteudo[0].titulo))).toBe(true);
  });

  it('RF-15 / CA-12: com 22 em duas páginas, anuncia o total da busca, não o da página', async () => {
    oportunidadeService.buscar.mockImplementation(paginada);
    renderizar();

    expect(await screen.findByText('22 oportunidades encontradas.')).toBeInTheDocument();
  });
});

// Busca ampliada (item 9 de cenarios/busca-ampliada.md; UC-10, "Na tela", linha "Formulário"): sem o campo "Cidade"
describe('BuscaPage, formulário (RF-15 / CA-9, CA-15)', () => {
  it('RF-15 / CA-15: "O que você procura?" é o primeiro campo, antes de categoria e público, com rótulo visível, placeholder sem vírgulas, autocomplete="off" e sem maxLength', async () => {
    await aberta();

    const campo = campoTexto();
    const controles = [...campo.form.elements].filter((elemento) => ['INPUT', 'SELECT', 'TEXTAREA'].includes(elemento.tagName));
    expect(controles).toEqual([campo, categoria(), publico()]);
    expect(document.querySelector(`label[for="${campo.id}"]`)).toHaveTextContent('O que você procura?');
    expect(campo).toHaveAttribute('placeholder', PLACEHOLDER);
    expect(campo).toHaveAttribute('autocomplete', 'off');
    expect(campo).not.toHaveAttribute('maxlength');
  });

  it('RF-15 / CA-15: a dica aparece junto do campo e faz parte da descrição dele, sem repetir o placeholder', async () => {
    await aberta();

    expect(screen.getByText(DICA)).toBeVisible();
    expect(campoTexto()).toHaveAccessibleDescription(contem(DICA));
    expect(DICA).not.toContain('informática em Recife');
  });

  it('RF-15 / CA-7, CA-8: não existe mais campo "Cidade" nem lista de sugestões', async () => {
    const user = userEvent.setup();
    await aberta();

    expect(screen.queryByRole('combobox', { name: /^Cidade/ })).not.toBeInTheDocument();
    expect(screen.queryByRole('textbox', { name: /^Cidade/ })).not.toBeInTheDocument();
    await user.type(campoTexto(), 'rec');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(campoTexto()).not.toHaveAttribute('aria-autocomplete');
  });

  it('RF-15 / CA-9: "Buscar" e "Limpar filtros" ficam abaixo dos três campos, lado a lado, nessa ordem', async () => {
    await aberta([O2], '/oportunidades?texto=oficina');

    const buscar = buscarBotao();
    const limpar = screen.getByRole('button', { name: 'Limpar filtros' });
    expect(ordem(publico(), buscar)).toBe(true);
    expect(ordem(buscar, limpar)).toBe(true);
    expect(buscar.parentElement).toBe(limpar.parentElement);
  });

  it('RF-15 / CA-9: sem filtro aplicado não há "Limpar filtros", nem com uma categoria escolhida e ainda não aplicada', async () => {
    const user = userEvent.setup();
    await aberta();
    await categoriasCarregadas();

    expect(screen.queryByRole('button', { name: 'Limpar filtros' })).not.toBeInTheDocument();
    await user.selectOptions(categoria(), 'Empreendedorismo');

    expect(screen.queryByRole('button', { name: 'Limpar filtros' })).not.toBeInTheDocument();
  });
});

// Busca ampliada, itens 6 e 7 de cenarios/busca-ampliada.md: os três filtros só valem em "Buscar" ou Enter (revê o "aplica ao escolher")
describe('BuscaPage, aplicar os filtros (RF-15 / CA-10, CA-11, CA-15)', () => {
  it('RF-15 / CA-11: digitar "Recife" letra a letra não busca, não muda o endereço nem cria entrada no histórico', async () => {
    const user = userEvent.setup();
    await aberta();
    expect(oportunidadeService.buscar).toHaveBeenCalledOnce();

    await user.type(campoTexto(), 'Recife');
    await new Promise((r) => setTimeout(r, 50));

    expect(oportunidadeService.buscar).toHaveBeenCalledOnce();
    expect(roteador.state.location.search).toBe('');
    expect(roteador.state.historyAction).toBe('POP');
  });

  it.each([
    ['categoria', () => categoria(), ['Inclusão digital', 'Empreendedorismo', 'Documentação e cidadania']],
    ['público', () => publico(), ['Mulheres', 'Pessoas migrantes', 'Público geral']],
  ])('RF-15 / CA-11: escolher %s, passo a passo, não busca, não muda o endereço e deixa a escolha marcada', async (_nome, seletor, passos) => {
    const user = userEvent.setup();
    await aberta();
    await categoriasCarregadas();

    for (const opcao of passos) await user.selectOptions(seletor(), opcao);
    await new Promise((r) => setTimeout(r, 50));

    expect(oportunidadeService.buscar).toHaveBeenCalledOnce();
    expect(roteador.state.location.search).toBe('');
    expect(roteador.state.historyAction).toBe('POP');
    expect(seletor()).toHaveDisplayValue(passos.at(-1));
  });

  it('RF-15 / CA-11: com a categoria "Inclusão digital" escolhida, "Buscar" faz uma chamada com ela, na página 1, e põe a categoria no endereço', async () => {
    const user = userEvent.setup();
    await aberta();
    await categoriasCarregadas();

    await user.selectOptions(categoria(), 'Inclusão digital');
    await user.click(buscarBotao());

    await waitFor(() => expect(oportunidadeService.buscar).toHaveBeenCalledTimes(2));
    expect(String(ultimaBusca().categoriaId)).toBe('4');
    expect(paginaDaBusca(ultimaBusca())).toBe(0);
    expect(endereco().get('categoriaId')).toBe('4');
  });

  it.each([
    ['"Buscar"', async (user) => {
      await user.type(campoTexto(), ' Recife ');
      await user.click(buscarBotao());
    }],
    ['Enter no campo de texto', async (user) => user.type(campoTexto(), ' Recife {Enter}')],
  ])('RF-15 / CA-4, CA-11: %s aplica texto, categoria e público juntos, com o texto sem as pontas, numa chamada só', async (_como, aplicar) => {
    const user = userEvent.setup();
    await aberta();
    await categoriasCarregadas();

    await user.selectOptions(categoria(), 'Empreendedorismo');
    await user.selectOptions(publico(), 'Mulheres');
    await aplicar(user);

    await waitFor(() => expect(oportunidadeService.buscar).toHaveBeenCalledTimes(2));
    expect(ultimaBusca()).toEqual(expect.objectContaining({ texto: 'Recife', publicoPrioritario: 'MULHERES' }));
    expect(String(ultimaBusca().categoriaId)).toBe('5');
    expect(ultimaBusca()).not.toHaveProperty('cidade');
    expect(endereco().get('texto')).toBe('Recife');
    expect(endereco().get('categoriaId')).toBe('5');
    expect(endereco().get('publicoPrioritario')).toBe('MULHERES');
    expect(campoTexto()).toHaveValue('Recife');
  });

  it.each([
    ['"Buscar"', async (user) => {
      await user.type(campoTexto(), ' oficina ');
      await user.click(buscarBotao());
    }],
    ['Enter', async (user) => user.type(campoTexto(), ' oficina {Enter}')],
  ])('RF-15 / CA-10, CA-15: na página 2, %s aplica o texto, põe texto no endereço e volta à página 1', async (_como, aplicar) => {
    oportunidadeService.buscar.mockImplementation(paginada);
    const user = userEvent.setup();
    renderizar('/oportunidades?pagina=2');
    await screen.findByText('Página 2 de 2');

    await aplicar(user);

    await waitFor(() => expect(ultimaBusca().texto).toBe('oficina'));
    expect(paginaDaBusca(ultimaBusca())).toBe(0);
    expect(endereco().get('texto')).toBe('oficina');
    expect(endereco().get('pagina')).toBeNull();
    expect(await screen.findByText('Página 1 de 2')).toBeInTheDocument();
  });

  it('RF-15 / CA-11: com o texto aplicado, apagar o campo (ou deixar só espaços) e aplicar tira texto do endereço e busca sem ele, mantendo o público', async () => {
    const user = userEvent.setup();
    await aberta([O2], '/oportunidades?texto=oficina&publicoPrioritario=MULHERES');

    await user.clear(campoTexto());
    await user.type(campoTexto(), '   ');
    await user.click(buscarBotao());

    await waitFor(() => expect(endereco().get('texto')).toBeNull());
    await waitFor(() => expect(oportunidadeService.buscar).toHaveBeenCalledTimes(2));
    expect(ultimaBusca().texto).toBeFalsy();
    expect(ultimaBusca().publicoPrioritario).toBe('MULHERES');
    expect(screen.queryByText(CURTO)).not.toBeInTheDocument();

    await user.type(campoTexto(), 'oficina');
    await user.click(buscarBotao());
    await waitFor(() => expect(endereco().get('texto')).toBe('oficina'));
    await user.clear(campoTexto());
    await user.click(buscarBotao());

    await waitFor(() => expect(endereco().get('texto')).toBeNull());
    await waitFor(() => expect(oportunidadeService.buscar).toHaveBeenCalledTimes(4));
    expect(ultimaBusca().texto).toBeFalsy();
  });

  it('RF-15 / CA-11: enquanto a resposta não chega, o botão mostra "Buscando..." e volta a "Buscar" com a resposta', async () => {
    const nova = pendente();
    oportunidadeService.buscar.mockResolvedValueOnce(pagina([O1, O3])).mockReturnValueOnce(nova.promessa);
    const user = userEvent.setup();
    renderizar();
    await screen.findByText(O1.titulo);

    await user.type(campoTexto(), 'Recife');
    await user.click(buscarBotao());

    expect(await screen.findByRole('button', { name: 'Buscando...' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Buscar' })).not.toBeInTheDocument();
    await act(async () => nova.resolver(pagina([O3])));
    expect(await screen.findByRole('button', { name: 'Buscar' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Buscando...' })).not.toBeInTheDocument();
  });

  it('RF-15 / CA-11, RNF-10 / CA-8: com a falha, "Buscando..." volta a "Buscar" e o aviso de falha aparece', async () => {
    const nova = pendente();
    oportunidadeService.buscar.mockResolvedValueOnce(pagina([O1, O3])).mockReturnValueOnce(nova.promessa);
    const user = userEvent.setup();
    renderizar();
    await screen.findByText(O1.titulo);

    await user.type(campoTexto(), 'Recife{Enter}');
    await screen.findByRole('button', { name: 'Buscando...' });
    await act(async () => nova.rejeitar(erroApi(0, MSG_REDE)));

    expect(await screen.findByText(CARREGAR_FALHOU)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Buscar' })).toBeInTheDocument();
  });

  it('RF-15 / CA-11: Enter com "Inclusão digital" e, antes da resposta, Enter com "Empreendedorismo": a lista mostra só a resposta do último, mesmo que a do primeiro chegue depois', async () => {
    const deInclusao = pendente();
    const deEmpreendedorismo = pendente();
    oportunidadeService.buscar.mockImplementation(async (parametros = {}) => {
      if (String(parametros.categoriaId) === '4') return deInclusao.promessa;
      if (String(parametros.categoriaId) === '5') return deEmpreendedorismo.promessa;
      return pagina([O1]);
    });
    const user = userEvent.setup();
    renderizar();
    await screen.findByText(O1.titulo);
    await categoriasCarregadas();

    await user.selectOptions(categoria(), 'Inclusão digital');
    await user.type(campoTexto(), '{Enter}');
    await waitFor(() => expect(String(ultimaBusca().categoriaId)).toBe('4'));
    await user.selectOptions(categoria(), 'Empreendedorismo');
    await user.type(campoTexto(), '{Enter}');
    await waitFor(() => expect(String(ultimaBusca().categoriaId)).toBe('5'));
    await act(async () => deEmpreendedorismo.resolver(pagina([O2])));
    await act(async () => deInclusao.resolver(pagina([O3])));

    expect(await screen.findByText(O2.titulo)).toBeInTheDocument();
    expect(screen.queryByText(O3.titulo)).not.toBeInTheDocument();
  });
});

// Busca ampliada, item 12 de cenarios/busca-ampliada.md: o campo segue RNF-10 / CA-13 (validar ao sair), com uma mensagem por vez
describe('BuscaPage, validação do texto (RF-15 / CA-15; RS-17)', () => {
  it.each([
    ['"a"', 'a', CURTO],
    ['" a "', ' a ', CURTO],
    ['81 caracteres', 'a'.repeat(81), LONGO],
  ])('RF-15 / CA-15: ao sair do campo com %s, mostra a mensagem junto dele, ligada pela descrição junto da dica, sem levar o foco de volta', async (_caso, valor, mensagem) => {
    const user = userEvent.setup();
    await aberta();

    await user.click(campoTexto());
    await user.paste(valor);
    expect(campoTexto()).toHaveValue(valor); // sem maxLength: o que passa de 80 vira o erro do campo
    await user.tab();

    await waitFor(() => expect(campoTexto()).toHaveAccessibleDescription(contem(mensagem)));
    expect(campoTexto()).toHaveAccessibleDescription(contem(DICA));
    expect(screen.getAllByText(mensagem)).toHaveLength(1);
    expect(campoTexto()).not.toHaveFocus();
    expect(oportunidadeService.buscar).toHaveBeenCalledOnce();
  });

  it.each([
    ['vazio', ''],
    ['só com espaços', '   '],
  ])('RF-15 / CA-15: sair do campo %s não mostra mensagem', async (_caso, valor) => {
    const user = userEvent.setup();
    await aberta();

    await user.click(campoTexto());
    if (valor) await user.paste(valor);
    await user.tab();

    expect(screen.queryByText(CURTO)).not.toBeInTheDocument();
    expect(screen.queryByText(LONGO)).not.toBeInTheDocument();
  });

  it('RF-15 / CA-15: a mensagem é recalculada a cada mudança: some quando o valor fica válido e troca, sem acumular, quando passa de 80', async () => {
    const user = userEvent.setup();
    await aberta();

    await user.type(campoTexto(), 'a');
    await user.tab();
    await screen.findByText(CURTO);

    await user.type(campoTexto(), 'b');
    await waitFor(() => expect(screen.queryByText(CURTO)).not.toBeInTheDocument());

    await user.clear(campoTexto());
    await user.click(campoTexto());
    await user.paste('a'.repeat(81));

    await waitFor(() => expect(screen.getAllByText(LONGO)).toHaveLength(1));
    expect(screen.queryByText(CURTO)).not.toBeInTheDocument();
  });

  it('RF-15 / CA-15: sair do campo inválido para escolher uma categoria não devolve o foco ao campo nem busca', async () => {
    const user = userEvent.setup();
    await aberta();
    await categoriasCarregadas();

    await user.type(campoTexto(), 'a');
    await user.click(categoria());
    await user.selectOptions(categoria(), 'Empreendedorismo');
    await new Promise((r) => setTimeout(r, 50));

    expect(screen.getByText(CURTO)).toBeInTheDocument();
    expect(campoTexto()).not.toHaveFocus();
    expect(oportunidadeService.buscar).toHaveBeenCalledOnce();
    expect(roteador.state.location.search).toBe('');
  });

  it.each([
    ['"Buscar"', async (user) => user.click(buscarBotao())],
    ['Enter', async (user) => {
      await user.click(campoTexto());
      await user.keyboard('{Enter}');
    }],
  ])('RF-15 / CA-15, RS-17: aplicar com %s e o campo inválido mantém a mesma mensagem, uma vez só, não chama a API, não muda o endereço e só então leva o foco ao campo', async (_como, aplicar) => {
    const user = userEvent.setup();
    await aberta();

    await user.type(campoTexto(), 'a');
    await user.tab();
    const antes = await screen.findByText(CURTO);
    expect(campoTexto()).not.toHaveFocus();

    await aplicar(user);

    await waitFor(() => expect(campoTexto()).toHaveFocus());
    expect(screen.getAllByText(CURTO)).toHaveLength(1);
    expect(screen.getByText(CURTO)).toBe(antes); // não some e volta
    expect(oportunidadeService.buscar).toHaveBeenCalledOnce();
    expect(roteador.state.location.search).toBe('');
  });

  it('RF-15 / CA-15, RS-17: com 81 caracteres colados e "Buscar" sem sair do campo, mostra "Use no máximo 80 letras.", mantém o foco e não chama a API', async () => {
    const user = userEvent.setup();
    await aberta();

    await user.click(campoTexto());
    await user.paste('a'.repeat(81));
    await user.click(buscarBotao());

    await waitFor(() => expect(campoTexto()).toHaveAccessibleDescription(contem(LONGO)));
    expect(screen.getAllByText(LONGO)).toHaveLength(1);
    expect(campoTexto()).toHaveFocus();
    expect(oportunidadeService.buscar).toHaveBeenCalledOnce();
    expect(roteador.state.location.search).toBe('');
  });

  it('RF-15 / CA-9, CA-15: "Limpar filtros" esvazia o campo e tira a mensagem', async () => {
    const user = userEvent.setup();
    await aberta([O2], '/oportunidades?texto=oficina');

    await user.clear(campoTexto());
    await user.type(campoTexto(), 'a');
    await user.tab();
    await screen.findByText(CURTO);
    await user.click(screen.getByRole('button', { name: 'Limpar filtros' }));

    await waitFor(() => expect(campoTexto()).toHaveValue(''));
    expect(screen.queryByText(CURTO)).not.toBeInTheDocument();
  });
});

describe('BuscaPage, filtros e página no endereço (RF-15 / CA-9, CA-10, CA-13; RNF-10 / CA-12)', () => {
  it('RF-15 / CA-10: o endereço com filtros e página preenche o formulário e busca com eles, com page = pagina - 1', async () => {
    await aberta([O2], '/oportunidades?texto=Recife&categoriaId=5&publicoPrioritario=MULHERES&pagina=2');

    expect(campoTexto()).toHaveValue('Recife');
    await waitFor(() => expect(categoria()).toHaveDisplayValue('Empreendedorismo'));
    expect(publico()).toHaveDisplayValue('Mulheres');
    const parametros = oportunidadeService.buscar.mock.calls[0][0];
    expect(parametros).toEqual(expect.objectContaining({ texto: 'Recife', publicoPrioritario: 'MULHERES', page: 1 }));
    expect(String(parametros.categoriaId)).toBe('5');
    expect(parametros).not.toHaveProperty('size');
  });

  it('RF-17 / CA-2: o endereço com publicoPrioritario=MULHERES aplica o filtro de público', async () => {
    await aberta([O2], '/oportunidades?publicoPrioritario=MULHERES');

    expect(publico()).toHaveDisplayValue('Mulheres');
    expect(oportunidadeService.buscar.mock.calls[0][0]).toEqual(expect.objectContaining({ publicoPrioritario: 'MULHERES' }));
  });

  it('RF-15 / CA-13: texto de 1 letra, público fora da lista, categoria que não é número e página inválida no endereço são ignorados, sem mensagem de erro', async () => {
    await aberta([O1, O3, O2], '/oportunidades?texto=a&publicoPrioritario=XYZ&categoriaId=abc&pagina=abc');

    const parametros = oportunidadeService.buscar.mock.calls[0][0] ?? {};
    expect(parametros.texto).toBeFalsy();
    expect(parametros.publicoPrioritario).toBeFalsy();
    expect(parametros.categoriaId).toBeFalsy();
    expect(paginaDaBusca(parametros)).toBe(0);
    expect(oportunidadeService.buscar).toHaveBeenCalledOnce();
    expect(campoTexto()).toHaveValue('');
    expect(publico()).toHaveValue('');
    expect(screen.queryByText(CURTO)).not.toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('RF-15 / CA-13, CA-15: texto com 1 caractere ou com 81 no endereço é ignorado, sem mensagem, e o filtro válido do mesmo endereço é aplicado', async () => {
    for (const valor of ['a', ' a ', 'a'.repeat(81)]) {
      vi.clearAllMocks();
      oportunidadeService.buscar.mockResolvedValue(pagina([O2]));
      renderizar(`/oportunidades?texto=${encodeURIComponent(valor)}&publicoPrioritario=MULHERES`);
      await screen.findByText(O2.titulo);

      expect(oportunidadeService.buscar).toHaveBeenCalledOnce();
      expect(oportunidadeService.buscar.mock.calls[0][0].texto).toBeFalsy();
      expect(oportunidadeService.buscar.mock.calls[0][0].publicoPrioritario).toBe('MULHERES');
      expect(campoTexto()).toHaveValue('');
      expect(screen.queryByText(CURTO)).not.toBeInTheDocument();
      expect(screen.queryByText(LONGO)).not.toBeInTheDocument();
      expect(screen.queryByRole('alert')).not.toBeInTheDocument();
      cleanup();
    }
  });

  it('RF-15 / CA-13: um endereço antigo com cidade=Recife é ignorado: o campo de texto fica vazio e a busca é feita sem filtro', async () => {
    await aberta([O1, O3, O2], '/oportunidades?cidade=Recife');

    const parametros = oportunidadeService.buscar.mock.calls[0][0] ?? {};
    expect(parametros).not.toHaveProperty('cidade');
    expect(parametros.texto).toBeFalsy();
    expect(campoTexto()).toHaveValue('');
    expect(screen.queryByRole('button', { name: 'Limpar filtros' })).not.toBeInTheDocument();
  });

  it('RNF-10 / CA-12: com 22 resultados, mostra 20, "Página 1 de 2", "Anterior" desabilitado; "Próxima" leva à página 2 e põe pagina=2 no endereço', async () => {
    oportunidadeService.buscar.mockImplementation(paginada);
    const user = userEvent.setup();
    renderizar();

    expect(await screen.findByText('Página 1 de 2')).toBeInTheDocument();
    expect(screen.getByText('Oportunidade 20')).toBeInTheDocument();
    expect(screen.queryByText('Oportunidade 21')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Anterior' })).toBeDisabled();

    await user.click(screen.getByRole('button', { name: 'Próxima' }));

    expect(await screen.findByText('Oportunidade 21')).toBeInTheDocument();
    expect(endereco().get('pagina')).toBe('2');
    expect(paginaDaBusca(ultimaBusca())).toBe(1);
    expect(screen.getByRole('button', { name: 'Próxima' })).toBeDisabled();
  });

  // RNF-10 / CA-12 revisto em 2026-12-04 (1º item da fatia 5): o foco vai para o título da lista, que anuncia "Página N de M"
  it('RNF-10 / CA-12: o título da lista anuncia "Página 2 de 2" e recebe o foco depois de trocar de página', async () => {
    oportunidadeService.buscar.mockImplementation(paginada);
    const user = userEvent.setup();
    renderizar();
    const navegacao = await screen.findByRole('navigation', { name: 'Paginação' });

    await user.click(within(navegacao).getByRole('button', { name: 'Próxima' }));

    expect(await screen.findByText('Oportunidade 21')).toBeInTheDocument();
    await waitFor(() => expect(focoNoTituloDaLista()).toBe(true));
    expect(document.activeElement.textContent.replace(/\s+/g, ' ')).toContain('Página 2 de 2');
    expect(screen.getByRole('navigation', { name: 'Paginação' })).not.toContainElement(document.activeElement);
    expect(ordem(document.activeElement, screen.getByText('Oportunidade 21'))).toBe(true);
  });

  it('RF-15 / CA-10, RNF-10 / CA-12: na página 2, aplicar uma categoria volta à página 1, tirando pagina do endereço', async () => {
    oportunidadeService.buscar.mockImplementation(paginada);
    const user = userEvent.setup();
    renderizar('/oportunidades?pagina=2');
    expect(await screen.findByText('Página 2 de 2')).toBeInTheDocument();
    await categoriasCarregadas();

    await user.selectOptions(categoria(), 'Inclusão digital');
    await user.click(buscarBotao());

    await waitFor(() => expect(String(ultimaBusca().categoriaId)).toBe('4'));
    expect(paginaDaBusca(ultimaBusca())).toBe(0);
    expect(endereco().get('pagina')).toBeNull();
  });

  it('RF-15 / CA-10, RNF-10 / CA-12: trocar de página mantém os filtros', async () => {
    oportunidadeService.buscar.mockImplementation(paginada);
    const user = userEvent.setup();
    renderizar('/oportunidades?texto=Recife&publicoPrioritario=MULHERES');
    await screen.findByText('Página 1 de 2');

    await user.click(screen.getByRole('button', { name: 'Próxima' }));

    await waitFor(() => expect(paginaDaBusca(ultimaBusca())).toBe(1));
    expect(ultimaBusca()).toEqual(expect.objectContaining({ texto: 'Recife', publicoPrioritario: 'MULHERES' }));
    expect(endereco().get('texto')).toBe('Recife');
    expect(endereco().get('publicoPrioritario')).toBe('MULHERES');
  });

  it('RNF-10 / CA-12: o endereço com pagina=9 e 2 páginas mostra a última, trocando a entrada do histórico, com exatamente 2 chamadas à API', async () => {
    oportunidadeService.buscar.mockImplementation(paginada);
    renderizar('/oportunidades?pagina=9');

    expect(await screen.findByText('Oportunidade 21')).toBeInTheDocument();
    expect(screen.getByText('Página 2 de 2')).toBeInTheDocument();
    expect(endereco().get('pagina')).toBe('2');
    expect(roteador.state.historyAction).toBe('REPLACE');
    expect(oportunidadeService.buscar.mock.calls.map(([parametros]) => paginaDaBusca(parametros))).toEqual([8, 1]);
  });

  it('RNF-10 / CA-12: pagina=9 sem nenhum resultado mostra a lista vazia, sem segunda chamada', async () => {
    oportunidadeService.buscar.mockResolvedValue(pagina([], { numero: 8, totalPaginas: 0, totalElementos: 0 }));
    renderizar('/oportunidades?pagina=9');

    expect((await screen.findAllByText(SEM_OPORTUNIDADES)).length).toBeGreaterThan(0);
    await new Promise((r) => setTimeout(r, 50));
    expect(oportunidadeService.buscar).toHaveBeenCalledOnce();
  });

  it('RNF-10 / CA-12: com 20 resultados ou menos, a paginação não aparece', async () => {
    await aberta(Array.from({ length: 20 }, (_, i) => oportunidade(i + 1)));

    expect(screen.queryByText(/^Página \d+ de \d+$/)).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Próxima' })).not.toBeInTheDocument();
  });

  it('RF-15 / CA-9, CA-10: "Limpar filtros" esvazia texto, categoria e público, tira filtros e página do endereço, busca sem parâmetros e some', async () => {
    oportunidadeService.buscar.mockResolvedValue(pagina([O2]));
    const user = userEvent.setup();
    renderizar('/oportunidades?texto=Recife&categoriaId=5&publicoPrioritario=MULHERES&pagina=2');
    await screen.findByText(O2.titulo);
    await waitFor(() => expect(categoria()).toHaveDisplayValue('Empreendedorismo'));

    await user.click(screen.getByRole('button', { name: 'Limpar filtros' }));

    await waitFor(() => expect(oportunidadeService.buscar).toHaveBeenCalledTimes(2));
    const parametros = ultimaBusca();
    expect(parametros.texto).toBeFalsy();
    expect(parametros.categoriaId).toBeFalsy();
    expect(parametros.publicoPrioritario).toBeFalsy();
    expect(paginaDaBusca(parametros)).toBe(0);
    expect(roteador.state.location.search).toBe('');
    expect(campoTexto()).toHaveValue('');
    expect(categoria()).toHaveValue('');
    expect(publico()).toHaveValue('');
    await waitFor(() => expect(screen.queryByRole('button', { name: 'Limpar filtros' })).not.toBeInTheDocument());
  });

  it('RF-15 / CA-10, CA-15: voltar do detalhe pelo navegador mostra a mesma busca, com o texto no campo e a mesma página', async () => {
    oportunidadeService.buscar.mockImplementation(paginada);
    const user = userEvent.setup();
    renderizar('/oportunidades?texto=Recife&pagina=2');
    await screen.findByText('Oportunidade 21');

    await user.click(screen.getByRole('link', { name: contem('Oportunidade 21') }));
    await screen.findByRole('heading', { name: 'Detalhe da oportunidade 21' });
    await act(async () => roteador.navigate(-1));

    expect(await screen.findByText('Página 2 de 2')).toBeInTheDocument();
    expect(campoTexto()).toHaveValue('Recife');
    expect(ultimaBusca().texto).toBe('Recife');
    expect(screen.getByText('Oportunidade 22')).toBeInTheDocument();
  });

  it('RS-20: o texto do endereço com marcação HTML volta ao campo como texto', async () => {
    await aberta([O2], `/oportunidades?texto=${encodeURIComponent('<b>oficina</b>')}`);

    expect(campoTexto()).toHaveValue('<b>oficina</b>');
    expect(campoTexto().form.querySelector('b')).toBeNull();
  });
});

// /gate da fatia 4, rodada 1 (B2 a B4): a lista não pisca durante a carga, a rolagem espera a resposta e o foco nunca cai no body
describe('BuscaPage, carga, rolagem e foco (RF-15 / CA-9, CA-10, CA-12; RNF-10 / CA-4, CA-8, CA-12)', () => {
  let rolagens; // cada chamada a scrollIntoView: o elemento e o que estava na tela naquele momento
  const original = Element.prototype.scrollIntoView;
  beforeEach(() => {
    rolagens = [];
    Element.prototype.scrollIntoView = vi.fn(function rolar() {
      rolagens.push({ alvo: this, texto: this.textContent, comNovaLista: Boolean(screen.queryByText('Oportunidade 21')) });
    });
  });
  afterEach(() => {
    Element.prototype.scrollIntoView = original;
    vi.unstubAllGlobals();
  });

  const celular = () =>
    vi.stubGlobal(
      'matchMedia',
      vi.fn((consulta) => ({ matches: consulta.includes('max-width: 767px'), media: consulta, addEventListener: vi.fn(), removeEventListener: vi.fn(), addListener: vi.fn(), removeListener: vi.fn() })),
    );

  // a página 1 responde na hora; a 2 espera o teste
  function comSegundaPaginaPendente() {
    const segunda = pendente();
    oportunidadeService.buscar.mockImplementation(({ page = 0 } = {}) => (page === 1 ? segunda.promessa : paginada({ page })));
    return segunda;
  }

  it('RNF-10 / CA-12: enquanto a página 2 carrega, a lista da página 1 continua na tela; com a resposta, dá lugar à nova', async () => {
    const segunda = comSegundaPaginaPendente();
    const user = userEvent.setup();
    renderizar();
    await screen.findByText('Oportunidade 1');

    await user.click(screen.getByRole('button', { name: 'Próxima' }));
    await waitFor(() => expect(oportunidadeService.buscar).toHaveBeenCalledTimes(2));

    expect(screen.getByText('Oportunidade 1')).toBeInTheDocument();
    expect(screen.getByText('Oportunidade 20')).toBeInTheDocument();
    await act(async () => segunda.resolver(await paginada({ page: 1 })));
    expect(await screen.findByText('Oportunidade 21')).toBeInTheDocument();
    expect(screen.queryByText('Oportunidade 1')).not.toBeInTheDocument();
  });

  it('RF-15 / CA-10, CA-11: enquanto uma nova busca carrega, a lista anterior continua na tela', async () => {
    const nova = pendente();
    oportunidadeService.buscar.mockResolvedValueOnce(pagina([O1, O3])).mockReturnValueOnce(nova.promessa);
    const user = userEvent.setup();
    renderizar();
    await screen.findByText(O1.titulo);

    await user.type(campoTexto(), 'Recife');
    await user.click(buscarBotao());
    await waitFor(() => expect(oportunidadeService.buscar).toHaveBeenCalledTimes(2));

    expect(screen.getByText(O1.titulo)).toBeInTheDocument();
    expect(screen.getByText(O3.titulo)).toBeInTheDocument();
    await act(async () => nova.resolver(pagina([O3])));
    await waitFor(() => expect(screen.queryByText(O1.titulo)).not.toBeInTheDocument());
  });

  // RNF-10 / CA-12 revisto em 2026-12-04: a rolagem vai ao título da lista, levada pela paginação (por scrollIntoView ou pelo próprio foco)
  it('RNF-10 / CA-12: depois de "Próxima", a tela só rola quando a nova página chega, e o foco termina no título da lista, com "Página 2 de 2"', async () => {
    const segunda = comSegundaPaginaPendente();
    const user = userEvent.setup();
    renderizar();
    await screen.findByText('Oportunidade 1');

    await user.click(screen.getByRole('button', { name: 'Próxima' }));
    await waitFor(() => expect(oportunidadeService.buscar).toHaveBeenCalledTimes(2));
    expect(rolagens).toHaveLength(0);

    await act(async () => segunda.resolver(await paginada({ page: 1 })));
    await screen.findByText('Oportunidade 21');

    await waitFor(() => expect(focoNoTituloDaLista()).toBe(true));
    expect(document.activeElement.textContent.replace(/\s+/g, ' ')).toContain('Página 2 de 2');
    expect(rolagens.every(({ comNovaLista }) => comNovaLista)).toBe(true);
  });

  it('RF-15 / CA-12: abaixo de 768 px, Enter só rola até a linha do total quando a resposta chega, sem tirar o foco do campo', async () => {
    celular();
    const nova = pendente();
    oportunidadeService.buscar.mockResolvedValueOnce(pagina([O1, O3])).mockReturnValueOnce(nova.promessa);
    const user = userEvent.setup();
    renderizar();
    await screen.findByText(O1.titulo);

    await user.type(campoTexto(), 'Recife{Enter}');
    await waitFor(() => expect(oportunidadeService.buscar).toHaveBeenCalledTimes(2));
    expect(rolagens).toHaveLength(0);

    await act(async () => nova.resolver(pagina([O3])));

    await waitFor(() => expect(rolagens.some(({ alvo, texto }) => alvo.getAttribute('role') === 'status' && texto === '1 oportunidade encontrada.')).toBe(true));
    expect(campoTexto()).toHaveFocus();
  });

  it('RF-15 / CA-12, RNF-10 / CA-8: abaixo de 768 px, quando a busca aplicada falha, o aviso de falha aparece logo abaixo do formulário e a página rola até ele', async () => {
    celular();
    const nova = pendente();
    oportunidadeService.buscar.mockResolvedValueOnce(pagina([O1, O3])).mockReturnValueOnce(nova.promessa);
    const user = userEvent.setup();
    renderizar();
    await screen.findByText(O1.titulo);

    await user.type(campoTexto(), 'Recife');
    await user.click(buscarBotao());
    await waitFor(() => expect(oportunidadeService.buscar).toHaveBeenCalledTimes(2));
    await act(async () => nova.rejeitar(erroApi(503, 'O serviço não respondeu.')));

    const aviso = await screen.findByText(CARREGAR_FALHOU);
    expect(ordem(campoTexto().form, aviso)).toBe(true);
    await waitFor(() => expect(rolagens.some(({ alvo }) => alvo.contains(aviso))).toBe(true));
  });

  it('RF-15 / CA-9, RNF-10 / CA-4: "Limpar filtros" leva o foco ao campo "O que você procura?", nunca ao body, também com a lista vazia', async () => {
    for (const primeira of [[O2], []]) {
      vi.clearAllMocks();
      oportunidadeService.buscar.mockResolvedValueOnce(pagina(primeira)).mockResolvedValue(pagina([O1]));
      const user = userEvent.setup();
      renderizar('/oportunidades?texto=Manaus');
      await waitFor(() => expect(anuncioDoResultado()).not.toHaveTextContent('Carregando...'));

      await user.click(screen.getByRole('button', { name: 'Limpar filtros' }));

      await screen.findByText(O1.titulo);
      await waitFor(() => expect(campoTexto()).toHaveFocus());
      expect(document.activeElement).not.toBe(document.body);
      cleanup();
    }
  });

  it('RNF-10 / CA-4, CA-8: "Tentar de novo" com sucesso leva o foco ao botão "Buscar", não ao body', async () => {
    oportunidadeService.buscar.mockRejectedValueOnce(erroApi(0, MSG_REDE)).mockResolvedValueOnce(pagina([O1]));
    const user = userEvent.setup();
    renderizar();
    await screen.findByText(CARREGAR_FALHOU);

    await user.click(screen.getByRole('button', { name: 'Tentar de novo' }));

    await screen.findByText(O1.titulo);
    await waitFor(() => expect(buscarBotao()).toHaveFocus());
  });
});

// /gate da fatia 4, rodada 2 (B2): no App, o <ScrollRestoration> leva a página ao topo a cada navegação sem `preventScrollReset`; a busca
// muda só o endereço da mesma tela, e a pessoa perdia o lugar. Confere-se no estado do roteador de dados, que guarda a opção da última navegação.
describe('BuscaPage, a página não volta ao topo ao buscar ou trocar de página (RNF-10 / CA-12; RF-15 / CA-10)', () => {
  const semVoltarAoTopo = () => expect(roteador.state.preventScrollReset).toBe(true);

  it('RNF-10 / CA-12, RF-15 / CA-10: "Buscar" com o texto muda o endereço com preventScrollReset', async () => {
    const user = userEvent.setup();
    await aberta();

    await user.type(campoTexto(), 'Recife');
    await user.click(buscarBotao());

    await waitFor(() => expect(endereco().get('texto')).toBe('Recife'));
    semVoltarAoTopo();
  });

  it.each([
    ['categoria', () => categoria(), 'Empreendedorismo', 'categoriaId', '5'],
    ['público', () => publico(), 'Mulheres', 'publicoPrioritario', 'MULHERES'],
  ])('RNF-10 / CA-12, RF-15 / CA-10: aplicar o filtro de %s com "Buscar" muda o endereço com preventScrollReset', async (_nome, campo, opcao, chave, valor) => {
    const user = userEvent.setup();
    await aberta();
    await categoriasCarregadas();

    await user.selectOptions(campo(), opcao);
    await user.click(buscarBotao());

    await waitFor(() => expect(endereco().get(chave)).toBe(valor));
    semVoltarAoTopo();
  });

  it('RNF-10 / CA-12, RF-15 / CA-10: "Limpar filtros" muda o endereço com preventScrollReset', async () => {
    const user = userEvent.setup();
    await aberta([O2], '/oportunidades?publicoPrioritario=MULHERES');

    await user.click(screen.getByRole('button', { name: 'Limpar filtros' }));

    await waitFor(() => expect(endereco().get('publicoPrioritario')).toBeNull());
    semVoltarAoTopo();
  });

  it('RNF-10 / CA-12: "Próxima" leva à página 2 com preventScrollReset', async () => {
    oportunidadeService.buscar.mockImplementation(paginada);
    const user = userEvent.setup();
    renderizar();
    await screen.findByText('Página 1 de 2');

    await user.click(screen.getByRole('button', { name: /Próxima/ }));

    await waitFor(() => expect(endereco().get('pagina')).toBe('2'));
    semVoltarAoTopo();
  });

  it('RNF-10 / CA-12: pagina=9 com 2 páginas vai à última com preventScrollReset', async () => {
    oportunidadeService.buscar.mockImplementation(paginada);
    renderizar('/oportunidades?pagina=9');

    await waitFor(() => expect(endereco().get('pagina')).toBe('2'));
    semVoltarAoTopo();
  });
});

// /gate da busca ampliada, rodada 1 (B1): "Buscar" acionado pelo teclado fica desabilitado em "Buscando..." (RNF-09 / CA-2) e o navegador
// tira o foco do botão desabilitado, que caía no body. Decisão do orquestrador: com a resposta (lista, lista vazia ou falha), o foco volta a
// "Buscar" se era ele que estava focado ao enviar, como depois de "Tentar de novo"; pelo Enter no campo, o foco fica no campo.
describe('BuscaPage, foco depois de "Buscar" pelo teclado (RF-15 / CA-12; RNF-10 / CA-4)', () => {
  async function focarBuscarPeloTab(user) {
    await user.click(campoTexto());
    for (let i = 0; i < 6 && document.activeElement !== buscarBotao(); i++) await user.tab();
    expect(buscarBotao()).toHaveFocus();
  }

  it.each([
    ['Enter', 'com a lista', '{Enter}', (nova) => nova.resolver(pagina([O3])), () => screen.findByText(O3.titulo)],
    ['espaço', 'com a lista', ' ', (nova) => nova.resolver(pagina([O3])), () => screen.findByText(O3.titulo)],
    ['Enter', 'com a lista vazia', '{Enter}', (nova) => nova.resolver(pagina([])), () => waitFor(() => expect(anuncioDoResultado()).toHaveTextContent(VAZIA))],
    ['Enter', 'com a falha', '{Enter}', (nova) => nova.rejeitar(erroApi(0, MSG_REDE)), () => screen.findByText(CARREGAR_FALHOU)],
  ])('RF-15 / CA-12, RNF-10 / CA-4: Tab até "Buscar" e %s: %s, o foco volta a "Buscar", nunca ao body', async (_tecla, _caso, tecla, responder, esperarResposta) => {
    const nova = pendente();
    oportunidadeService.buscar.mockResolvedValueOnce(pagina([O1, O3])).mockReturnValueOnce(nova.promessa);
    const user = userEvent.setup();
    renderizar();
    await screen.findByText(O1.titulo);
    await user.type(campoTexto(), 'Recife');

    await focarBuscarPeloTab(user);
    await user.keyboard(tecla);
    // Fase 7 (RNF-09, F7-17): no carregando o botão continua focável (aria-disabled, sem disabled), então o foco fica nele
    const buscando = await screen.findByRole('button', { name: 'Buscando...' });
    expect(buscando).toHaveAttribute('aria-disabled', 'true');
    expect(buscando).not.toHaveAttribute('disabled');
    expect(buscando).toHaveFocus();
    await user.keyboard(tecla);
    expect(oportunidadeService.buscar).toHaveBeenCalledTimes(2);
    await act(async () => responder(nova));

    await esperarResposta();
    await waitFor(() => expect(buscarBotao()).toHaveFocus());
    expect(document.activeElement).not.toBe(document.body);
    expect(endereco().get('texto')).toBe('Recife');
  });

  it.each([
    ['com a lista', (nova) => nova.resolver(pagina([O3])), () => screen.findByText(O3.titulo)],
    ['com a falha', (nova) => nova.rejeitar(erroApi(0, MSG_REDE)), () => screen.findByText(CARREGAR_FALHOU)],
  ])('RF-15 / CA-12: Enter no campo, %s, mantém o foco no campo, e não o leva a "Buscar"', async (_caso, responder, esperarResposta) => {
    const nova = pendente();
    oportunidadeService.buscar.mockResolvedValueOnce(pagina([O1, O3])).mockReturnValueOnce(nova.promessa);
    const user = userEvent.setup();
    renderizar();
    await screen.findByText(O1.titulo);

    await user.type(campoTexto(), 'Recife{Enter}');
    await screen.findByRole('button', { name: 'Buscando...' });
    await act(async () => responder(nova));

    await esperarResposta();
    await new Promise((r) => setTimeout(r, 50));
    expect(campoTexto()).toHaveFocus();
  });
});

// /gate da busca ampliada, rodada 1 (B2, critério 1 da skill criterios-do-andre): com "a" no campo, o mousedown num botão ou link tirava o foco
// do campo, a mensagem do blur aparecia antes do mouseup, empurrava o alvo e o clique se perdia. Decisão do orquestrador: no blur, a mensagem
// curta não aparece quando o foco vai para um botão ou link; o clique segue. Tab para Categoria e o envio por "Buscar" continuam mostrando.
describe('BuscaPage, o clique que sai do campo inválido não se perde (RF-15 / CA-9, CA-15; RNF-10 / CA-12)', () => {
  // aperta o botão do mouse sobre o alvo, confere a tela entre o mousedown e o mouseup e só então solta
  async function clicarConferindoNoMeio(user, alvo) {
    await user.pointer({ keys: '[MouseLeft>]', target: alvo });
    expect(screen.queryByText(CURTO)).not.toBeInTheDocument();
    await user.pointer({ keys: '[/MouseLeft]', target: alvo });
  }

  it('RF-15 / CA-9, CA-15: com "a" no campo, o mousedown em "Limpar filtros" não mostra a mensagem, e o clique limpa os filtros', async () => {
    oportunidadeService.buscar.mockResolvedValueOnce(pagina([O2])).mockResolvedValue(pagina([O1]));
    const user = userEvent.setup();
    renderizar('/oportunidades?texto=oficina');
    await screen.findByText(O2.titulo);
    await user.clear(campoTexto());
    await user.type(campoTexto(), 'a');

    await clicarConferindoNoMeio(user, screen.getByRole('button', { name: 'Limpar filtros' }));

    await waitFor(() => expect(endereco().toString()).toBe(''));
    expect(campoTexto()).toHaveValue('');
    expect(screen.queryByText(CURTO)).not.toBeInTheDocument();
  });

  it('RF-16, RF-15 / CA-15: com "a" no campo, o mousedown no título de um cartão não mostra a mensagem, e o clique abre o detalhe', async () => {
    const user = userEvent.setup();
    await aberta([O1, O3]);
    await user.type(campoTexto(), 'a');

    await clicarConferindoNoMeio(user, screen.getByRole('link', { name: O1.titulo }));

    expect(await screen.findByRole('heading', { name: 'Detalhe da oportunidade 1' })).toBeInTheDocument();
  });

  it('RNF-10 / CA-12, RF-15 / CA-15: com "a" no campo, o mousedown em "Próxima" não mostra a mensagem, e o clique leva à página 2', async () => {
    oportunidadeService.buscar.mockImplementation(paginada);
    const user = userEvent.setup();
    renderizar();
    await screen.findByText('Oportunidade 1');
    await user.type(campoTexto(), 'a');

    await clicarConferindoNoMeio(user, screen.getByRole('button', { name: /Próxima/ }));

    await waitFor(() => expect(endereco().get('pagina')).toBe('2'));
  });

  it('RF-15 / CA-15: com "a" no campo, Tab para "Categoria" continua mostrando a mensagem, sem devolver o foco', async () => {
    const user = userEvent.setup();
    await aberta();
    await user.type(campoTexto(), 'a');

    await user.tab();

    expect(categoria()).toHaveFocus();
    expect(await screen.findByText(CURTO)).toBeInTheDocument();
    expect(campoTexto()).toHaveAccessibleDescription(contem(CURTO));
  });

  it('RF-15 / CA-15, RS-17: com "a" no campo, "Buscar" sem sair dele mostra a mensagem no envio, leva o foco ao campo e não chama a API', async () => {
    const user = userEvent.setup();
    await aberta();
    await user.type(campoTexto(), 'a');

    await user.click(buscarBotao());

    expect(await screen.findByText(CURTO)).toBeInTheDocument();
    expect(campoTexto()).toHaveFocus();
    expect(oportunidadeService.buscar).toHaveBeenCalledOnce();
    expect(roteador.state.location.search).toBe('');
  });
});

// pedido do usuário (apresentação, /gate da busca ampliada, rodada 1): no cartão, "Público" é a última linha dos dados, para que a falta dela
// (com o selo "Para mulheres") não troque os outros campos de lado na grade de duas colunas. O detalhe não muda (DadosDaOportunidade.test.jsx).
describe('BuscaPage, ordem dos dados no cartão (RF-15 / CA-6; RF-17 / CA-1)', () => {
  // RF-15 / CA-6 (Fase 7): o prazo para se inscrever vem antes do início
  const DEMAIS = ['Organização', 'Categoria', 'Modalidade', 'Cidade', 'Local', 'Prazo para se inscrever', 'Início', 'Vagas'];
  const rotulos = (titulo) => within(cartaoDe(titulo)).getAllByRole('term').map((termo) => normal(termo.textContent));

  it('RF-15 / CA-6: no cartão de público GERAL, "Público" é o último rótulo dos dados', async () => {
    await aberta([O1]);

    expect(rotulos(O1.titulo)).toEqual([...DEMAIS, 'Público']);
  });

  it('RF-17 / CA-1: no cartão para mulheres, sem "Público", os demais rótulos vêm na mesma ordem do cartão GERAL', async () => {
    await aberta([O1, O2]);

    // O2 é ONLINE: sem as linhas "Cidade" e "Local"; "Online" fica só na linha "Modalidade" (RF-15 / CA-6, RF-16 / CA-17; /gate, rodada 1)
    expect(rotulos(O2.titulo)).toEqual(DEMAIS.filter((rotulo) => rotulo !== 'Cidade' && rotulo !== 'Local'));
    expect(rotulos(O1.titulo).slice(0, DEMAIS.length)).toEqual(DEMAIS);
  });
});

// Fase 6, item 10 de cenarios/fase-6.md (RF-15 / CA-20; UC-10, linha "Dica do público geral"): com o público prioritário no endereço,
// a dica leva à mesma busca com publicoPrioritario=GERAL, pela mesma operação de busca (acompanhou o contrato, correção do /gate da Fase 6:
// antes, a dica levava à busca sem o público)
describe('BuscaPage, dica do público geral (RF-15 / CA-20)', () => {
  const DICA_GERAL = 'Veja também as oportunidades para o público geral.';
  const linkDaDica = () => screen.queryByRole('link', { name: DICA_GERAL });
  const parametrosDoLink = (link) => new URL(link.getAttribute('href'), 'http://localhost').searchParams;

  it('RF-15 / CA-20: com publicoPrioritario=MULHERES e resultado, mostra a dica como link para a mesma busca com publicoPrioritario=GERAL (mesmo texto e categoria, sem pagina), logo abaixo da linha do resultado e fora da região role="status"', async () => {
    oportunidadeService.buscar.mockImplementation(paginada);
    renderizar('/oportunidades?texto=oficina&categoriaId=5&publicoPrioritario=MULHERES&pagina=2');
    await screen.findByText('22 oportunidades encontradas.');

    const link = await screen.findByRole('link', { name: DICA_GERAL });
    expect(link.tagName).toBe('A');
    const parametros = parametrosDoLink(link);
    expect(new URL(link.getAttribute('href'), 'http://localhost').pathname).toBe('/oportunidades');
    expect(parametros.get('texto')).toBe('oficina');
    expect(parametros.get('categoriaId')).toBe('5');
    expect(parametros.get('publicoPrioritario')).toBe('GERAL');
    expect(parametros.has('pagina')).toBe(false);
    expect(link.closest('[role="status"]')).toBeNull();
    expect(ordem(anuncioDoResultado(), link)).toBe(true);
    expect(ordem(link, screen.getAllByRole('heading', { level: 3 })[0])).toBe(true);
  });

  it('RF-15 / CA-20, RF-17 / CA-2: escolher a dica busca com o público GERAL, como "Buscar": o seletor fica em GERAL, o endereço muda, a dica some e voltar traz a busca com MULHERES', async () => {
    oportunidadeService.buscar.mockImplementation(async (parametros) => pagina(parametros?.publicoPrioritario === 'MULHERES' ? [O2] : [O1, O3, O2]));
    const user = userEvent.setup();
    renderizar('/oportunidades?publicoPrioritario=MULHERES');
    await screen.findByText(O2.titulo);

    await user.click(await screen.findByRole('link', { name: DICA_GERAL }));

    await waitFor(() => expect(endereco().get('publicoPrioritario')).toBe('GERAL'));
    await screen.findByText(O1.titulo);
    expect(ultimaBusca().publicoPrioritario).toBe('GERAL');
    expect(paginaDaBusca(ultimaBusca())).toBe(0);
    expect(publico()).toHaveValue('GERAL');
    expect(linkDaDica()).not.toBeInTheDocument();

    await act(async () => roteador.navigate(-1));

    await waitFor(() => expect(endereco().get('publicoPrioritario')).toBe('MULHERES'));
    await waitFor(() => expect(ultimaBusca().publicoPrioritario).toBe('MULHERES'));
  });

  // correção do /gate da Fase 6 (RNF-10 / CA-4): o link some com a nova busca; o foco não pode ficar no body
  it('RF-15 / CA-20, RNF-10 / CA-4: ativada a dica pelo teclado, quando o resultado chega o foco fica em "Buscar", não no body', async () => {
    oportunidadeService.buscar.mockImplementation(async (parametros) => pagina(parametros?.publicoPrioritario === 'MULHERES' ? [O2] : [O1, O3, O2]));
    const user = userEvent.setup();
    renderizar('/oportunidades?texto=oficina&publicoPrioritario=MULHERES');
    const link = await screen.findByRole('link', { name: DICA_GERAL });

    act(() => link.focus());
    await user.keyboard('{Enter}');

    await screen.findByText(O1.titulo);
    expect(linkDaDica()).not.toBeInTheDocument();
    await waitFor(() => expect(buscarBotao()).toHaveFocus());
    expect(document.activeElement).not.toBe(document.body);
  });

  it.each([
    ['o público GERAL aplicado', [O1, O3, O2], '/oportunidades?publicoPrioritario=GERAL'],
    ['nenhum público aplicado', [O1, O3, O2], '/oportunidades'],
    ['o texto "bolsa familia" sem filtro de público', [O1, O3], '/oportunidades?texto=bolsa%20familia'],
    ['a lista vazia com o público MULHERES', [], '/oportunidades?publicoPrioritario=MULHERES'],
  ])('RF-15 / CA-20: com %s, a dica não aparece', async (_caso, conteudo, entrada) => {
    await aberta(conteudo, entrada);

    expect(linkDaDica()).not.toBeInTheDocument();
    expect(screen.queryByText(DICA_GERAL)).not.toBeInTheDocument();
  });
});

// Fase 7 (RF-15 / CA-21, F7-3; classes.md, BuscaPage): com o texto aplicado (o do endereço) que contém, sem diferença de maiúsculas e
// acentos, "BPC", "auxílio" ou "CadÚnico" como palavra inteira, ou "Bolsa Família", o Alert informativo fixo, depois da linha do resultado
// ou da lista vazia e antes do primeiro cartão, fora da região role="status" do resultado; decisão só da tela (a chamada não muda).
// RNF-10 / CA-23: o ícone de informação, reconhecido pelo data-icone do svg do IconeDoAviso (classes.md, IconeDoAviso).
describe('BuscaPage, aviso de benefício (Fase 7; RF-15 / CA-21)', () => {
  const AVISO_BENEFICIO =
    'O Tsugira não concede benefícios nem faz inscrição no CadÚnico. Para BPC, Bolsa Família ou CadÚnico, procure o CRAS da sua cidade. Para o BPC, também o Meu INSS ou o telefone 135.';
  const avisos = () => screen.queryAllByText(textoInteiro(AVISO_BENEFICIO));

  it.each(['BPC', 'bpc', 'bolsa familia', 'Bolsa Família', 'Auxílio Brasil', 'auxilio', 'cadunico'])(
    'RF-15 / CA-21: BPC, bpc, bolsa familia, Bolsa Família, Auxílio Brasil, auxilio e cadunico mostram o aviso de informação, fora da região de status (%s)',
    async (termo) => {
      await aberta([O1], `/oportunidades?texto=${encodeURIComponent(termo)}`);

      const aviso = await screen.findByText(textoInteiro(AVISO_BENEFICIO));
      expect(avisos()).toHaveLength(1);
      expect(anuncioDoResultado()).not.toContainElement(aviso);
      expect(anuncioDoResultado()).not.toHaveTextContent('O Tsugira não concede');
      // logo depois da linha do resultado e antes do primeiro cartão
      expect(ordem(anuncioDoResultado(), aviso)).toBe(true);
      expect(ordem(aviso, cartaoDe(O1.titulo))).toBe(true);
      // fixo: sem botão de fechar
      const caixa = aviso.closest('[tabindex="-1"]') ?? aviso.parentElement;
      expect(within(caixa).queryByRole('button')).not.toBeInTheDocument();
      expect(caixa.querySelector('svg[aria-hidden="true"]')).toHaveAttribute('data-icone', 'informativo');
    },
  );

  // 1ª rodada do /gate da Fase 7: as grafias comuns do CadÚnico, do Bolsa Família e do BPC (LOAS) também mostram o aviso
  it.each(['Cad Único', 'cad unico', 'Cadastro Único', 'bolsa-familia', 'bolsafamilia', 'LOAS'])(
    'RF-15 / CA-21: Cad Único, cad unico, Cadastro Único, bolsa-familia, bolsafamilia e LOAS também mostram o aviso de informação (%s)',
    async (termo) => {
      await aberta([O1], `/oportunidades?texto=${encodeURIComponent(termo)}`);

      const aviso = await screen.findByText(textoInteiro(AVISO_BENEFICIO));
      expect(avisos()).toHaveLength(1);
      expect(anuncioDoResultado()).not.toContainElement(aviso);
    },
  );

  it.each(['auxiliar', 'auxiliar de cozinha', 'bolsa de estudos', 'curso'])('RF-15 / CA-21: auxiliar de cozinha, bolsa de estudos e curso não mostram o aviso (%s)', async (termo) => {
    await aberta([O1], `/oportunidades?texto=${encodeURIComponent(termo)}`);

    expect(avisos()).toHaveLength(0);
  });

  it('RF-15 / CA-21: o aviso aparece uma vez, também com a lista vazia, e a busca seguinte sem os termos o tira', async () => {
    await aberta([], '/oportunidades?texto=BPC');

    const aviso = await screen.findByText(textoInteiro(AVISO_BENEFICIO));
    expect(avisos()).toHaveLength(1);
    expect(ordem(mensagemVisivel(VAZIA), aviso)).toBe(true);
    expect(anuncioDoResultado()).not.toContainElement(aviso);

    oportunidadeService.buscar.mockResolvedValue(pagina([O3]));
    const user = userEvent.setup();
    await user.clear(campoTexto());
    await user.type(campoTexto(), 'curso');
    await user.click(buscarBotao());

    expect(await screen.findByText(O3.titulo)).toBeInTheDocument();
    expect(avisos()).toHaveLength(0);
  });

  it('RF-15 / CA-21: sem texto aplicado, o aviso não aparece', async () => {
    await aberta([O1, O3, O2]);

    expect(avisos()).toHaveLength(0);
  });
});
