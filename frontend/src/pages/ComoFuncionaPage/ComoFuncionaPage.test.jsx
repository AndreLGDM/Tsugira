import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RouterProvider, createMemoryRouter } from 'react-router';

// etapa acesso-e-ajuda (RF-30 / CA-6, UC-38): a página lê usuario e carregando de useSessao(); sem mudar nada, é o visitante
const sessao = vi.hoisted(() => ({ usuario: null, carregando: false }));
vi.mock('../../SessaoProvider', () => ({ default: ({ children }) => children, useSessao: () => sessao }));

import ComoFuncionaPage from './ComoFuncionaPage';

const TITULO = 'Como funciona';
// RF-30: os títulos e os passos da tabela do requisito, sem as referências aos requisitos
const SECOES = [
  [
    'Para quem procura uma oportunidade',
    ['Busque por cidade, categoria e público.', 'Crie sua conta, com 18 anos ou mais.', 'Inscreva-se e acompanhe a resposta em "Minha conta", "Minhas inscrições".'],
  ],
  ['Para organizações', ['Cadastre a organização.', 'Aguarde a análise da equipe.', 'Publique oportunidades gratuitas e responda às inscrições.']],
  [
    'Cuidados',
    [
      'Tudo no Tsugira é gratuito: ninguém pode cobrar para você participar.',
      'Se alguém pedir pagamento, não pague.',
      // RF-30 / CA-5 (fatia 6, item 16)
      'O Tsugira só envia e-mail quando você pede um link de nova senha e nunca pede senha, pagamento ou foto de documento.',
      'A análise da equipe não garante a oportunidade; avise a equipe pela página Ajuda.',
    ],
  ],
];
// RF-30 / CA-5: exatamente um link por seção, para o próximo passo
const LINKS = [
  ['Para quem procura uma oportunidade', 'Buscar oportunidades', '/oportunidades'],
  ['Para organizações', 'Cadastrar uma organização', '/cadastro/organizacao'],
  ['Cuidados', 'Ajuda', '/ajuda'],
];

const normalizar = (texto) => texto.replace(/\s+/g, ' ').trim();
const secoes = () => screen.getAllByRole('heading', { level: 2 });
// o título de seção (h2) que vem antes do elemento na ordem do documento
const secaoDe = (elemento) =>
  secoes()
    .filter((titulo) => titulo.compareDocumentPosition(elemento) & Node.DOCUMENT_POSITION_FOLLOWING)
    .at(-1)?.textContent;
// o texto entre um título de seção e o próximo
function textoDaSecao(nome) {
  const titulos = secoes();
  const posicao = titulos.findIndex((titulo) => titulo.textContent === nome);
  const trecho = document.createRange();
  trecho.setStartAfter(titulos[posicao]);
  if (titulos[posicao + 1]) trecho.setEndBefore(titulos[posicao + 1]);
  else trecho.setEndAfter(document.body.lastChild);
  return normalizar(trecho.toString());
}

let roteador;
function renderizar() {
  roteador = createMemoryRouter(
    [
      { path: '/como-funciona', element: <ComoFuncionaPage /> },
      { path: '/oportunidades', element: <h1>Busca</h1> },
      { path: '/cadastro/organizacao', element: <h1>Cadastro de organização</h1> },
      { path: '/ajuda', element: <h1>Ajuda</h1> },
    ],
    { initialEntries: ['/como-funciona'] },
  );
  return render(<RouterProvider router={roteador} />);
}

let fetchMock;
beforeEach(() => {
  sessao.usuario = null;
  sessao.carregando = false;
  fetchMock = vi.fn(() => Promise.reject(new Error('a página Como funciona não deveria chamar a rede')));
  vi.stubGlobal('fetch', fetchMock);
});
afterEach(() => vi.unstubAllGlobals());

describe('ComoFuncionaPage', () => {
  it('RF-30 / CA-1: mostra o título "Como funciona" e as três seções, nesta ordem', () => {
    renderizar();

    expect(screen.getByRole('heading', { level: 1, name: TITULO })).toBeInTheDocument();
    expect(secoes().map((titulo) => titulo.textContent)).toEqual(SECOES.map(([nome]) => nome));
  });

  it.each(SECOES)('RF-30 / CA-1, CA-5: a seção "%s" tem os seus passos', (nome, passos) => {
    renderizar();

    const texto = textoDaSecao(nome);
    for (const passo of passos) expect(texto).toContain(passo);
  });

  it('RF-30 / CA-5: cada seção tem exatamente um link, para o próximo passo', () => {
    renderizar();

    const links = screen.getAllByRole('link');
    expect(links).toHaveLength(3);
    for (const [secao, nome, destino] of LINKS) {
      const link = screen.getByRole('link', { name: nome });
      expect(link).toHaveAttribute('href', destino);
      expect(secaoDe(link)).toBe(secao);
    }
  });

  it('RF-30 / CA-5: o link "Ajuda" fica dentro da última frase de "Cuidados"', () => {
    renderizar();

    const ajuda = screen.getByRole('link', { name: 'Ajuda' });
    expect(normalizar(ajuda.parentElement.textContent)).toContain('A análise da equipe não garante a oportunidade; avise a equipe pela página Ajuda.');
  });

  it.each(LINKS)('RF-30 / CA-5: na seção "%s", o link "%s" leva a %s sem pedir login', async (_secao, nome, destino) => {
    const user = userEvent.setup();
    renderizar();

    await user.click(screen.getByRole('link', { name: nome }));

    expect(roteador.state.location.pathname).toBe(destino);
  });

  it('RF-30 / CA-2: abrir a página não faz requisição e não mostra mensagem de erro', () => {
    renderizar();

    expect(fetchMock).not.toHaveBeenCalled();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(document.querySelector('form, input, select, textarea')).toBeNull();
  });

  // o julgamento do conteúdo é conferência manual (Fase 7); aqui, só a ausência dos temas proibidos nos textos fixos
  it('RF-30 / CA-3, RF-10: o texto não trata de saúde, esporte nem religião nem se dirige a menores de 18 anos', () => {
    const { container } = renderizar();

    expect(container.textContent).not.toMatch(/saúde|esporte|religi|menores de 18|menor de idade/i);
  });

  it('RNF-10 / CA-14: o título da aba é "Como funciona · Tsugira", com um só <title>', () => {
    renderizar();

    expect(document.title).toBe('Como funciona · Tsugira');
    expect(document.querySelectorAll('title')).toHaveLength(1);
  });
});

// etapa acesso-e-ajuda, item 6 (RF-30 / CA-2, CA-5, CA-6): "Cadastrar uma organização" só para o visitante; para quem entrou, a frase no lugar
describe('ComoFuncionaPage, link de cadastro só para o visitante (RF-30 / CA-6)', () => {
  const FRASE = 'Para cadastrar uma organização, saia da sua conta e crie outra com outro e-mail.';
  const CADASTRAR = 'Cadastrar uma organização';
  const usuario = (perfil) => ({ id: 1, nome: 'Maria Souza', email: 'maria@exemplo.com', dataNascimento: perfil === 'ADMIN' ? null : '1990-05-10', perfil });
  const textoCompleto = (texto) => (_conteudo, elemento) =>
    normalizar(elemento.textContent) === texto && ![...elemento.children].some((filho) => normalizar(filho.textContent) === texto);
  // o resto da página (CA-1, CA-5): as três seções, os seus passos e os links "Buscar oportunidades" e "Ajuda"
  function esperarRestoDaPagina() {
    expect(screen.getByRole('heading', { level: 1, name: TITULO })).toBeInTheDocument();
    expect(secoes().map((titulo) => titulo.textContent)).toEqual(SECOES.map(([nome]) => nome));
    for (const [nome, passos] of SECOES) for (const passo of passos) expect(textoDaSecao(nome)).toContain(passo);
    for (const [secao, nome, destino] of LINKS.filter(([, nome]) => nome !== CADASTRAR)) {
      const link = screen.getByRole('link', { name: nome });
      expect(link).toHaveAttribute('href', destino);
      expect(secaoDe(link)).toBe(secao);
    }
  }

  it.each(['CIDADAO', 'ORGANIZACAO', 'ADMIN'])(
    'RF-30 / CA-6, CA-2: logado como %s, "Para organizações" mostra a frase exata, sem link, no lugar de "Cadastrar uma organização", e o resto da página é o mesmo',
    (perfil) => {
      sessao.usuario = usuario(perfil);
      renderizar();

      expect(screen.queryByRole('link', { name: CADASTRAR })).not.toBeInTheDocument();
      expect(document.querySelector('a[href="/cadastro/organizacao"]')).toBeNull();
      const frase = screen.getByText(textoCompleto(FRASE));
      expect(secaoDe(frase)).toBe('Para organizações');
      expect(frase.closest('a')).toBeNull();
      expect(frase.querySelector('a')).toBeNull();
      expect(screen.getAllByRole('link')).toHaveLength(2);
      esperarRestoDaPagina();
      expect(fetchMock).not.toHaveBeenCalled();
      expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    },
  );

  it('RF-30 / CA-6, CA-5: para o visitante, o link "Cadastrar uma organização" continua e a frase não aparece', () => {
    renderizar();

    const link = screen.getByRole('link', { name: CADASTRAR });
    expect(link).toHaveAttribute('href', '/cadastro/organizacao');
    expect(secaoDe(link)).toBe('Para organizações');
    expect(screen.queryByText(textoCompleto(FRASE))).not.toBeInTheDocument();
  });

  it('RF-30 / CA-6: com a sessão ainda desconhecida, nem o link nem a frase aparecem, e o resto da página aparece completo', () => {
    sessao.carregando = true;
    renderizar();

    expect(screen.queryByRole('link', { name: CADASTRAR })).not.toBeInTheDocument();
    expect(screen.queryByText(textoCompleto(FRASE))).not.toBeInTheDocument();
    expect(screen.getAllByRole('link')).toHaveLength(2);
    esperarRestoDaPagina();
  });
});
