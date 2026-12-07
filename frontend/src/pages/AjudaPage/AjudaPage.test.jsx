import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Outlet, RouterProvider, createMemoryRouter, useLocation } from 'react-router';

// etapa acesso-e-ajuda (UC-42): a página lê usuario e carregando de useSessao(), da consulta de sessão que o SessaoProvider já faz ao
// abrir (UC-05). Aqui o SessaoProvider é o de verdade e só o usuarioService é simulado: 401 é visitante, a resposta pendente é "carregando".
const usuarioService = vi.hoisted(() => ({ buscarEu: vi.fn() }));
vi.mock('../../services/usuarioService', () => ({ default: usuarioService, ...usuarioService }));

const TITULO = 'Ajuda';
const ABERTURA =
  'Se alguma das situações abaixo aconteceu com você, escreva para a equipe do Tsugira. Conte o que aconteceu e informe o e-mail da sua conta. Não envie senha nem foto de documento.';
// Fase 6 (item 4 de cenarios/fase-6.md): "Cadastrei o e-mail errado" saiu da lista de casos de escrever do PR 4
const CASOS = [
  ['Minha conta foi desativada', 'Se você não consegue entrar e acha que sua conta foi desativada, escreva contando o que aconteceu.'],
  [
    'Minha organização foi rejeitada e eu discordo',
    'Primeiro, veja o motivo em Minha organização: você pode corrigir os dados e salvar para pedir uma nova análise. Se ainda discordar, escreva explicando por quê.',
  ],
];
// o caso que saiu na Fase 6 (RF-32 / CA-4 revisto): não aparece para ninguém
const EMAIL_ERRADO_SAIU = ['Cadastrei o e-mail errado', 'O e-mail não pode ser trocado depois do cadastro. Escreva contando qual e-mail foi cadastrado e qual é o certo.'];
// o quarto caso entra na fatia 6, com o RF-29 (UC-42)
const QUARTO_CASO = 'Não recebo o e-mail para criar uma nova senha';
const TEXTO_DO_QUARTO_CASO =
  'Confira se digitou o e-mail certo e olhe a caixa de spam. Se pediu mais de uma vez, use só o e-mail mais recente. Se depois de alguns minutos o e-mail ainda não chegou, escreva informando o e-mail da sua conta.';
const RESERVA = 'O e-mail da equipe ainda não está disponível. Enquanto isso, procure a organização ou o local onde você conheceu o Tsugira.';

// RF-32, tabela da etapa acesso-e-ajuda: grupos, casos, textos e links exatos
const RESOLVE = 'Você resolve aqui';
const ESCREVA = 'Escreva para a equipe';
const CONTATO = 'E-mail da equipe: equipe@tsugira.exemplo';
const CASO = {
  trocarSenha: {
    titulo: 'Quero trocar minha senha',
    texto:
      'Em Meus dados, preencha "Trocar senha" com a senha atual e a nova. Se não lembra a senha atual, ou esta conta não é sua, saia e use "Esqueci minha senha" na tela de entrar.',
    link: ['Trocar senha', '/meus-dados#trocar-senha'],
  },
  cancelarInscricao: {
    titulo: 'Quero cancelar uma inscrição',
    texto:
      'Em Minhas inscrições, escolha "Cancelar inscrição" e confirme. Se a inscrição já foi aceita, você perde a vaga. Enquanto as inscrições estiverem abertas, você pode se inscrever de novo.',
    link: ['Minhas inscrições', '/minhas-inscricoes'],
  },
  excluirConta: {
    titulo: 'Quero excluir minha conta',
    texto:
      'Em Meus dados, escolha "Excluir minha conta" e confirme com a sua senha. Seus dados e todas as suas inscrições são apagados, inclusive as já aceitas, e não dá para desfazer.',
    link: ['Excluir conta', '/meus-dados#excluir-conta'],
  },
  mudarLocal: {
    titulo: 'Não consigo mudar o local ou a data de uma oportunidade',
    texto:
      'Quando uma oportunidade já tem inscrições aceitas, local, cidade, UF, início e modalidade não podem mudar. Para mudar, remova a oportunidade em Minhas oportunidades e publique outra com os dados certos. Ao remover, quem já tem inscrição aceita perde a vaga.',
    link: ['Minhas oportunidades', '/minhas-oportunidades'],
  },
  excluirOrganizacao: {
    titulo: 'Quero excluir a conta da organização',
    texto:
      'Em Meus dados, escolha "Excluir minha conta" e confirme com a sua senha. Seus dados, a organização e todas as oportunidades dela saem do Tsugira, e não dá para desfazer. Quem se inscreveu passa a ver a oportunidade como indisponível.',
    link: ['Excluir conta', '/meus-dados#excluir-conta'],
  },
  desativada: { titulo: CASOS[0][0], texto: CASOS[0][1] },
  rejeitada: { titulo: CASOS[1][0], texto: CASOS[1][1], link: ['Minha organização', '/minha-organizacao'] },
  semEmail: { titulo: QUARTO_CASO, texto: TEXTO_DO_QUARTO_CASO, link: ['Esqueci minha senha', '/esqueci-minha-senha'] },
  // Fase 6 (RF-32, tabela revista; UC-42): o mesmo título, com o texto e o link de cada perfil
  emailOuDataVisitante: {
    titulo: 'Cadastrei o e-mail ou a data de nascimento errados',
    texto:
      'O e-mail e a data de nascimento não podem ser trocados depois do cadastro, nem pela equipe. Entre na conta, exclua-a em Meus dados e cadastre-se de novo com os dados certos. Se não consegue entrar, crie outra conta com o e-mail certo. Se a conta é de uma organização, excluí-la tira do ar todas as oportunidades dela, e a nova conta passa por uma nova análise.',
    // acompanhou o contrato (correção do /gate da Fase 6, RF-32 revisto): o caso do visitante tem dois links, "Entrar" e depois "Criar conta"
    links: [
      ['Entrar', '/entrar'],
      ['Criar conta', '/cadastro'],
    ],
  },
  emailOuDataCidadao: {
    titulo: 'Cadastrei o e-mail ou a data de nascimento errados',
    texto:
      'O e-mail e a data de nascimento não podem ser trocados depois do cadastro, nem pela equipe. Exclua a conta em Meus dados e cadastre-se de novo com os dados certos. Ao excluir, suas inscrições também são apagadas.',
    link: ['Excluir conta', '/meus-dados#excluir-conta'],
  },
  emailOuDataOrganizacao: {
    titulo: 'Cadastrei o e-mail ou a data de nascimento errados',
    texto:
      'O e-mail e a data de nascimento não podem ser trocados depois do cadastro, nem pela equipe. Exclua a conta em Meus dados e cadastre a organização de novo com os dados certos. Atenção: excluir a conta tira do ar todas as oportunidades da organização, e a nova conta passa por uma nova análise antes de publicar.',
    link: ['Excluir conta', '/meus-dados#excluir-conta'],
  },
};
const TODOS_OS_CASOS = Object.values(CASO);
// os links de um caso, na ordem da tela: `links` quando o caso tem mais de um, senão `link`
const linksDe = (caso) => caso.links ?? (caso.link ? [caso.link] : []);

const usuario = (perfil) => ({ id: 1, nome: 'Maria Souza', email: 'maria@exemplo.com', dataNascimento: perfil === 'ADMIN' ? null : '1990-05-10', perfil });
// RF-32 / CA-4: [perfil, usuário (null = visitante), casos de "Você resolve aqui", casos de "Escreva para a equipe", tem a abertura]
// acompanhou o contrato (Fase 6, item 4; RF-32 / CA-4): o caso de e-mail ou data errados passa a "Você resolve aqui" para visitante, CIDADAO
// e ORGANIZACAO; o visitante ganha os dois grupos; o CIDADAO perde a abertura e fica sem casos em "Escreva para a equipe"
const PERFIS = [
  ['visitante', null, [CASO.emailOuDataVisitante], [CASO.desativada, CASO.rejeitada, CASO.semEmail], true],
  ['CIDADAO', usuario('CIDADAO'), [CASO.trocarSenha, CASO.cancelarInscricao, CASO.excluirConta, CASO.emailOuDataCidadao], [], false],
  ['ORGANIZACAO', usuario('ORGANIZACAO'), [CASO.trocarSenha, CASO.mudarLocal, CASO.excluirOrganizacao, CASO.emailOuDataOrganizacao], [CASO.rejeitada], true],
  ['ADMIN', usuario('ADMIN'), [CASO.trocarSenha], [], false],
];
const LOGADOS = PERFIS.filter(([, quem]) => quem);

// o texto pode estar dividido em mais de um elemento: compara o texto inteiro do menor elemento que o contém
const textoCompleto = (texto) => (_conteudo, elemento) =>
  elemento.textContent.replace(/\s+/g, ' ').trim() === texto &&
  ![...elemento.children].some((filho) => filho.textContent.replace(/\s+/g, ' ').trim() === texto);
const segue = (a, b) => Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
const grupos = () => screen.queryAllByRole('heading', { level: 2 });
// o título de grupo (h2) que vem antes do elemento na ordem do documento
const grupoDe = (elemento) =>
  grupos()
    .filter((titulo) => segue(titulo, elemento))
    .at(-1)?.textContent;
// o texto que fica entre dois elementos: vazio quando o segundo vem logo abaixo do primeiro
function textoEntre(a, b) {
  const trecho = document.createRange();
  trecho.setStartAfter(a);
  trecho.setEndBefore(b);
  return trecho.toString().replace(/\s+/g, ' ').trim();
}

// o destino de cada link mostra o caminho, o fragmento e o estado da navegação
function Destino() {
  const { pathname, hash, state } = useLocation();
  return <pre aria-label="Navegação">{JSON.stringify({ pathname, hash, state: state ?? null })}</pre>;
}
const navegacao = () => JSON.parse(screen.getByLabelText('Navegação').textContent);

// CONTATO_EMAIL é fixado no build (import.meta.env): o valor é trocado antes de a página ser importada (vi.stubEnv)
let roteador;
async function renderizar(contato, { esperarSessao = true, entrada = '/ajuda' } = {}) {
  vi.stubEnv('CONTATO_EMAIL', contato);
  vi.resetModules();
  const { default: SessaoProvider } = await import('../../SessaoProvider');
  const { default: AjudaPage } = await import('./AjudaPage');
  roteador = createMemoryRouter(
    [
      {
        element: (
          <SessaoProvider>
            <Outlet />
          </SessaoProvider>
        ),
        children: [
          { path: '/ajuda', element: <AjudaPage /> },
          { path: '*', element: <Destino /> },
        ],
      },
    ],
    { initialEntries: [entrada] },
  );
  const resultado = render(<RouterProvider router={roteador} />);
  if (esperarSessao) {
    await waitFor(() => expect(usuarioService.buscarEu).toHaveBeenCalled());
    await act(() => new Promise((resolver) => setTimeout(resolver, 0))); // a consulta de sessão (simulada) responde
  }
  return resultado;
}
const comSessao = (quem) => (quem ? usuarioService.buscarEu.mockResolvedValue(quem) : undefined);

let fetchMock;

beforeEach(() => {
  vi.resetAllMocks();
  usuarioService.buscarEu.mockRejectedValue(Object.assign(new Error('Sessão inválida.'), { status: 401, mensagem: 'Sessão inválida.' }));
  fetchMock = vi.fn(() => Promise.reject(new Error('a página de ajuda não deveria chamar a rede')));
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

// Os testes deste bloco são do PR 4 e da fatia 6. Na etapa acesso-e-ajuda, só a montagem mudou: a página passou a ler a sessão (RF-32 / CA-1
// revisto, UC-42), então ela é desenhada dentro do SessaoProvider, como visitante (a consulta de sessão responde 401).
describe('AjudaPage', () => {
  // acompanhou o contrato (Fase 6, item 4; RF-32 / CA-1): dos três casos do PR 4, "Cadastrei o e-mail errado" saiu
  it('RF-32 / CA-1: mostra o título, a abertura e os casos de escrever do PR 4 que continuam, com os textos exatos, sem "Cadastrei o e-mail errado"', async () => {
    await renderizar('equipe@tsugira.exemplo');

    expect(screen.getByRole('heading', { level: 1, name: TITULO })).toBeInTheDocument();
    expect(screen.getByText(textoCompleto(ABERTURA))).toBeInTheDocument();
    for (const [caso, texto] of CASOS) {
      expect(screen.getByText(textoCompleto(caso))).toBeInTheDocument();
      expect(screen.getByText(textoCompleto(texto))).toBeInTheDocument();
    }
    expect(screen.queryByText(textoCompleto(EMAIL_ERRADO_SAIU[0]))).not.toBeInTheDocument();
  });

  it('RF-32 / CA-1, RF-29: o quarto caso, "Não recebo o e-mail para criar uma nova senha", aparece com o texto exato (fatia 6)', async () => {
    await renderizar('equipe@tsugira.exemplo');

    expect(screen.getByText(textoCompleto(QUARTO_CASO))).toBeInTheDocument();
    expect(screen.getByText(textoCompleto(TEXTO_DO_QUARTO_CASO))).toBeInTheDocument();
  });

  // 1ª rodada do /gate da fatia 6: o quarto caso leva à tela de RF-29 / CA-1, sem pedir login
  it('RF-32 / CA-1, RF-29 / CA-1: o quarto caso é seguido do link "Esqueci minha senha", para /esqueci-minha-senha', async () => {
    await renderizar('equipe@tsugira.exemplo');

    const link = screen.getByRole('link', { name: 'Esqueci minha senha' });
    expect(link).toHaveAttribute('href', '/esqueci-minha-senha');
    const texto = screen.getByText(textoCompleto(TEXTO_DO_QUARTO_CASO));
    expect(Boolean(texto.compareDocumentPosition(link) & Node.DOCUMENT_POSITION_FOLLOWING)).toBe(true);
  });

  it('RF-32 / CA-1, RS-27: com CONTATO_EMAIL=equipe@tsugira.exemplo, mostra "E-mail da equipe:" com o link mailto', async () => {
    await renderizar('equipe@tsugira.exemplo');

    expect(screen.getByText(/E-mail da equipe:/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'equipe@tsugira.exemplo' })).toHaveAttribute('href', 'mailto:equipe@tsugira.exemplo');
    expect(screen.queryByText(RESERVA)).not.toBeInTheDocument();
  });

  it('RF-32 / CA-1: a página não tem campo de formulário nem botão de envio, e abri-la não faz requisição à API', async () => {
    const { container } = await renderizar('equipe@tsugira.exemplo');

    expect(container.querySelector('form, input, select, textarea')).toBeNull();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  // acompanhou o contrato (Fase 6, item 4; RF-32 / CA-1): a lista CASOS não tem mais "Cadastrei o e-mail errado"
  it.each([
    ['ausente', undefined],
    ['vazia', ''],
  ])('RF-32 / CA-2: com CONTATO_EMAIL %s, mostra o texto de reserva, sem link mailto e sem mensagem de erro', async (_caso, contato) => {
    const { container } = await renderizar(contato);

    expect(screen.getByRole('heading', { level: 1, name: TITULO })).toBeInTheDocument();
    expect(screen.getByText(textoCompleto(ABERTURA))).toBeInTheDocument();
    for (const [caso, texto] of CASOS) {
      expect(screen.getByText(textoCompleto(caso))).toBeInTheDocument();
      expect(screen.getByText(textoCompleto(texto))).toBeInTheDocument();
    }
    expect(screen.getByText(textoCompleto(RESERVA))).toBeInTheDocument();
    expect(container.querySelector('a[href^="mailto:"]')).toBeNull();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  // o julgamento do conteúdo é conferência manual (Fase 7); aqui, só a ausência dos temas proibidos nos textos fixos
  it('RF-32 / CA-3, RF-10: o texto não trata de saúde, esporte nem religião, não se dirige a menores de 18 anos e não pede documento', async () => {
    const { container } = await renderizar('equipe@tsugira.exemplo');

    const texto = container.textContent;
    expect(texto).not.toMatch(/saúde|esporte|religi|menores de 18|menor de idade/i);
    expect(texto).not.toMatch(/envie (seu|sua|o|a) (documento|senha|RG|CPF)/i);
  });
});

describe('AjudaPage, fatia 2', () => {
  it('RNF-10 / CA-14: o título da aba é "Ajuda · Tsugira", com um só <title>', async () => {
    await renderizar('equipe@tsugira.exemplo');

    expect(document.title).toBe('Ajuda · Tsugira');
    expect(document.querySelectorAll('title')).toHaveLength(1);
  });
});

// etapa acesso-e-ajuda: RF-32 / CA-4 a CA-6, RS-10, RS-48; tabela "Casos e links de cada perfil" de UC-42
describe('AjudaPage, por perfil (RF-32 / CA-4 a CA-6)', () => {
  it.each(PERFIS)(
    'RF-32 / CA-4, RS-10: %s vê os grupos na ordem e exatamente os casos do perfil, na ordem da tabela e com os textos exatos',
    async (_perfil, quem, resolve, escreva, temAbertura) => {
      comSessao(quem);
      await renderizar('equipe@tsugira.exemplo');

      const esperados = resolve.length ? [RESOLVE, ESCREVA] : [ESCREVA];
      expect(grupos().map((titulo) => titulo.textContent.trim())).toEqual(esperados);

      const visiveis = [...resolve.map((caso) => [caso, RESOLVE]), ...escreva.map((caso) => [caso, ESCREVA])];
      let anterior = screen.getByRole('heading', { level: 2, name: esperados[0] });
      for (const [{ titulo, texto }, grupo] of visiveis) {
        const elementoDoTitulo = screen.getByText(textoCompleto(titulo));
        const elementoDoTexto = screen.getByText(textoCompleto(texto));
        expect(grupoDe(elementoDoTitulo), `"${titulo}" fora do grupo "${grupo}"`).toBe(grupo);
        expect(segue(anterior, elementoDoTitulo), `"${titulo}" fora da ordem da tabela`).toBe(true);
        expect(segue(elementoDoTitulo, elementoDoTexto), `o texto de "${titulo}" não vem depois do título`).toBe(true);
        anterior = elementoDoTexto;
      }
      // o caso de e-mail ou data errados tem o mesmo título nos três perfis: a ausência é conferida pelo título
      for (const { titulo } of TODOS_OS_CASOS.filter((caso) => !visiveis.some(([visivel]) => visivel.titulo === caso.titulo))) {
        expect(screen.queryByText(textoCompleto(titulo)), `"${titulo}" não é caso deste perfil`).not.toBeInTheDocument();
      }

      if (temAbertura) {
        const abertura = screen.getByText(textoCompleto(ABERTURA));
        expect(grupoDe(abertura)).toBe(ESCREVA);
        expect(segue(screen.getByText(textoCompleto(CONTATO)), abertura)).toBe(true);
        if (escreva.length) expect(segue(abertura, screen.getByText(textoCompleto(escreva[0].titulo)))).toBe(true);
      } else {
        expect(screen.queryByText(textoCompleto(ABERTURA))).not.toBeInTheDocument();
      }
    },
  );

  it.each(PERFIS)('RF-32 / CA-4, CA-5: os links de %s são exatamente os dos casos da tabela e o mailto, cada um depois do texto do seu caso', async (_perfil, quem, resolve, escreva) => {
    comSessao(quem);
    await renderizar('equipe@tsugira.exemplo');

    const visiveis = [...resolve, ...escreva];
    const esperados = [...visiveis.flatMap(linksDe), ['equipe@tsugira.exemplo', 'mailto:equipe@tsugira.exemplo']];
    const links = screen.getAllByRole('link').map((link) => [link.textContent.trim(), link.getAttribute('href')]);
    expect(links.toSorted()).toEqual(esperados.toSorted());

    // acompanhou o contrato (Fase 6, item 4): CIDADAO e ORGANIZACAO passam a ter dois links "Excluir conta"; cada um é o do seu caso, na ordem
    // acompanhou o contrato (correção do /gate da Fase 6): no caso com mais de um link, eles vêm na ordem do fixture
    const anteriores = [];
    visiveis.forEach((caso, i) => {
      let anterior = screen.getByText(textoCompleto(caso.texto));
      for (const [nome, destino] of linksDe(caso)) {
        const mesmoNome = anteriores.filter((outro) => outro === nome).length;
        anteriores.push(nome);
        const link = screen.getAllByRole('link', { name: nome })[mesmoNome];
        expect(link).toHaveAttribute('href', destino);
        expect(segue(anterior, link), `o link "${nome}" não vem depois do texto do caso (ou do link anterior dele)`).toBe(true);
        const proximo = visiveis[i + 1];
        if (proximo) expect(segue(link, screen.getByText(textoCompleto(proximo.titulo))), `o link "${nome}" passou do caso seguinte`).toBe(true);
        anterior = link;
      }
    });
  });

  it.each(PERFIS)('RF-32 / CA-4: para %s, "E-mail da equipe: equipe@tsugira.exemplo" fica logo abaixo do título "Escreva para a equipe"', async (_perfil, quem) => {
    comSessao(quem);
    await renderizar('equipe@tsugira.exemplo');

    const titulo = screen.getByRole('heading', { level: 2, name: ESCREVA });
    const contato = screen.getByText(textoCompleto(CONTATO));
    expect(segue(titulo, contato)).toBe(true);
    expect(textoEntre(titulo, contato)).toBe('');
    expect(screen.getByRole('link', { name: 'equipe@tsugira.exemplo' })).toHaveAttribute('href', 'mailto:equipe@tsugira.exemplo');
  });

  it.each(LOGADOS)('RF-32 / CA-4, RF-04 / CA-13: %s não vê "Minha conta foi desativada", "Não recebo o e-mail para criar uma nova senha" nem o link "Esqueci minha senha"', async (_perfil, quem) => {
    comSessao(quem);
    await renderizar('equipe@tsugira.exemplo');

    await screen.findByRole('heading', { level: 2, name: RESOLVE });
    expect(screen.queryByText(textoCompleto(CASO.desativada.titulo))).not.toBeInTheDocument();
    expect(screen.queryByText(textoCompleto(CASO.semEmail.titulo))).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Esqueci minha senha' })).not.toBeInTheDocument();
  });

  it('RF-32 / CA-4, RS-48: o caso da trava de local e data, da ORGANIZACAO, não cita a recusa das inscrições aceitas', async () => {
    comSessao(usuario('ORGANIZACAO'));
    const { container } = await renderizar('equipe@tsugira.exemplo');

    expect(screen.getByText(textoCompleto(CASO.mudarLocal.texto))).toBeInTheDocument();
    expect(container.textContent).not.toMatch(/recus/i);
  });

  it.each(LOGADOS)('RF-32 / CA-2: sem CONTATO_EMAIL, %s vê o texto de reserva logo abaixo de "Escreva para a equipe", sem mailto e sem erro', async (_perfil, quem) => {
    comSessao(quem);
    const { container } = await renderizar(undefined);

    const titulo = screen.getByRole('heading', { level: 2, name: ESCREVA });
    const reserva = screen.getByText(textoCompleto(RESERVA));
    expect(segue(titulo, reserva)).toBe(true);
    expect(textoEntre(titulo, reserva)).toBe('');
    expect(screen.getByRole('heading', { level: 2, name: RESOLVE })).toBeInTheDocument();
    expect(container.querySelector('a[href^="mailto:"]')).toBeNull();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it.each(LOGADOS)('RF-32 / CA-3, RF-10: os textos de %s não tratam de saúde, esporte nem religião, não se dirigem a menores de 18 anos e não pedem senha nem documento', async (_perfil, quem) => {
    comSessao(quem);
    const { container } = await renderizar('equipe@tsugira.exemplo');

    await screen.findByRole('heading', { level: 2, name: RESOLVE });
    expect(container.textContent).not.toMatch(/saúde|esporte|religi|menores de 18|menor de idade/i);
    expect(container.textContent).not.toMatch(/envie (seu|sua|o|a) (documento|senha|RG|CPF)/i);
  });

  it.each(LOGADOS)('RF-32 / CA-1, RS-10: com %s, a página não tem formulário nem botão e não faz requisição própria: só a consulta de sessão que o site já faz', async (_perfil, quem) => {
    comSessao(quem);
    const { container } = await renderizar('equipe@tsugira.exemplo');

    await screen.findByRole('heading', { level: 2, name: RESOLVE });
    expect(container.querySelector('form, input, select, textarea')).toBeNull();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
    expect(usuarioService.buscarEu).toHaveBeenCalledOnce();
  });

  // UC-42, tabela dos links: os de "Meus dados" levam o fragmento e não levam state.focarTitulo; os outros levam state.focarTitulo
  it.each([
    ['CIDADAO', 'Trocar senha', '/meus-dados', '#trocar-senha', false, usuario('CIDADAO')],
    ['CIDADAO', 'Excluir conta', '/meus-dados', '#excluir-conta', false, usuario('CIDADAO')],
    ['ORGANIZACAO', 'Excluir conta', '/meus-dados', '#excluir-conta', false, usuario('ORGANIZACAO')],
    ['ADMIN', 'Trocar senha', '/meus-dados', '#trocar-senha', false, usuario('ADMIN')],
    ['CIDADAO', 'Minhas inscrições', '/minhas-inscricoes', '', true, usuario('CIDADAO')],
    ['ORGANIZACAO', 'Minhas oportunidades', '/minhas-oportunidades', '', true, usuario('ORGANIZACAO')],
    ['ORGANIZACAO', 'Minha organização', '/minha-organizacao', '', true, usuario('ORGANIZACAO')],
    ['visitante', 'Minha organização', '/minha-organizacao', '', true, null],
  ])('RF-32 / CA-5: %s escolhe "%s" e vai a %s%s (state.focarTitulo: %s)', async (_perfil, nome, caminho, fragmento, focarTitulo, quem) => {
    comSessao(quem);
    const user = userEvent.setup();
    await renderizar('equipe@tsugira.exemplo');

    // acompanhou o contrato (Fase 6, item 4): "Excluir conta" aparece também no caso de e-mail ou data errados; o primeiro é o do caso de excluir
    await user.click(screen.getAllByRole('link', { name: nome })[0]);

    const { pathname, hash, state } = navegacao();
    expect(pathname).toBe(caminho);
    expect(hash).toBe(fragmento);
    expect(Boolean(state?.focarTitulo)).toBe(focarTitulo);
  });

  it('RF-32 / CA-6: com a sessão ainda desconhecida, mostra o título, o contato e "Carregando..." anunciado no lugar dos grupos, sem nenhum caso', async () => {
    usuarioService.buscarEu.mockReturnValue(new Promise(() => {}));
    await renderizar('equipe@tsugira.exemplo', { esperarSessao: false });

    expect(screen.getByRole('heading', { level: 1, name: TITULO })).toBeInTheDocument();
    expect(screen.getByText(textoCompleto(CONTATO))).toBeInTheDocument();
    const carregando = screen.getByText('Carregando...');
    expect(carregando.closest('[role="status"], [aria-live="polite"]'), '"Carregando..." não é anunciado por leitor de tela').not.toBeNull();
    expect(grupos()).toHaveLength(0);
    for (const { titulo } of TODOS_OS_CASOS) expect(screen.queryByText(textoCompleto(titulo))).not.toBeInTheDocument();
    expect(screen.queryByText(textoCompleto(ABERTURA))).not.toBeInTheDocument();
    expect(screen.getAllByRole('link').map((link) => link.getAttribute('href'))).toEqual(['mailto:equipe@tsugira.exemplo']);
  });

  it('RF-32 / CA-6, CA-2: sem CONTATO_EMAIL e com a sessão ainda desconhecida, o texto de reserva aparece no lugar do e-mail', async () => {
    usuarioService.buscarEu.mockReturnValue(new Promise(() => {}));
    const { container } = await renderizar('', { esperarSessao: false });

    expect(screen.getByText(textoCompleto(RESERVA))).toBeInTheDocument();
    expect(screen.getByText('Carregando...')).toBeInTheDocument();
    expect(container.querySelector('a[href^="mailto:"]')).toBeNull();
    expect(grupos()).toHaveLength(0);
  });

  it('RF-32 / CA-6: quando a sessão responde, os grupos do perfil aparecem sem mover o foco, e o contato passa a ficar logo abaixo de "Escreva para a equipe"', async () => {
    let responder;
    usuarioService.buscarEu.mockReturnValue(new Promise((resolver) => (responder = resolver)));
    await renderizar('equipe@tsugira.exemplo', { esperarSessao: false });
    expect(screen.getByText('Carregando...')).toBeInTheDocument();
    expect(document.activeElement).toBe(document.body);

    await act(async () => responder(usuario('CIDADAO')));

    const titulo = await screen.findByRole('heading', { level: 2, name: ESCREVA });
    expect(screen.getByRole('heading', { level: 2, name: RESOLVE })).toBeInTheDocument();
    expect(screen.queryByText('Carregando...')).not.toBeInTheDocument();
    expect(textoEntre(titulo, screen.getByText(textoCompleto(CONTATO)))).toBe('');
    expect(document.activeElement).toBe(document.body);
  });
});

// /gate da etapa acesso-e-ajuda, rodada 1
describe('AjudaPage, gate da etapa (RF-32 / CA-4, CA-6)', () => {
  it.each(PERFIS)('RF-32 / CA-4: para %s, nenhuma lista da página fica sem itens (o ADMIN não tem <dl> vazio)', async (_perfil, quem) => {
    comSessao(quem);
    const { container } = await renderizar('equipe@tsugira.exemplo');

    await screen.findByRole('heading', { level: 2, name: ESCREVA });
    for (const lista of container.querySelectorAll('dl, ul, ol')) {
      expect(lista.querySelector('dt, dd, li'), `<${lista.tagName.toLowerCase()}> sem itens`).not.toBeNull();
    }
  });

  it('RF-32 / CA-6: com o foco no link do e-mail da equipe durante o "Carregando...", quando a sessão responde, o foco continua no mesmo link', async () => {
    let responder;
    usuarioService.buscarEu.mockReturnValue(new Promise((resolver) => (responder = resolver)));
    await renderizar('equipe@tsugira.exemplo', { esperarSessao: false });
    const link = screen.getByRole('link', { name: 'equipe@tsugira.exemplo' });
    act(() => link.focus());
    expect(link).toHaveFocus();

    await act(async () => responder(usuario('CIDADAO')));

    await screen.findByRole('heading', { level: 2, name: ESCREVA });
    expect(screen.getByRole('link', { name: 'equipe@tsugira.exemplo' })).toBe(link);
    expect(link).toHaveFocus();
  });
});

// Fase 6, item 4 de cenarios/fase-6.md (RF-32 / CA-4 revisto, RF-05 / CA-12, RS-10, RS-32; UC-42): o caso de e-mail ou data errados
const ID_DO_CASO = 'email-ou-data-errados';
const TITULO_DO_CASO = 'Cadastrei o e-mail ou a data de nascimento errados';
const COM_O_CASO = [
  ['visitante', null, CASO.emailOuDataVisitante],
  ['CIDADAO', usuario('CIDADAO'), CASO.emailOuDataCidadao],
  ['ORGANIZACAO', usuario('ORGANIZACAO'), CASO.emailOuDataOrganizacao],
];
// o trecho da página que vai do título do caso até o título seguinte (ou o fim da página)
function trechoDoCaso(titulo) {
  const seguintes = [...document.querySelectorAll('h2, h3, dt')].filter((el) => segue(titulo, el) && !titulo.contains(el));
  const trecho = document.createRange();
  trecho.setStartBefore(titulo);
  if (seguintes.length) trecho.setEndBefore(seguintes[0]);
  else trecho.setEndAfter(document.body.lastChild);
  return trecho;
}

describe('AjudaPage, Fase 6: e-mail ou data de nascimento errados (RF-32 / CA-4, RF-05 / CA-12, RS-10, RS-32)', () => {
  it.each(COM_O_CASO)(
    'RF-32 / CA-4, RF-05 / CA-12: para %s, o caso "Cadastrei o e-mail ou a data de nascimento errados" fica em "Você resolve aqui", com o id email-ou-data-errados e tabindex -1 no título, o texto do perfil e o link',
    async (_perfil, quem, caso) => {
      comSessao(quem);
      await renderizar('equipe@tsugira.exemplo');

      const titulo = await waitFor(() => {
        const elemento = document.getElementById(ID_DO_CASO);
        expect(elemento, 'o título do caso tem o id email-ou-data-errados').not.toBeNull();
        return elemento;
      });
      expect(titulo.textContent.replace(/\s+/g, ' ').trim()).toBe(TITULO_DO_CASO);
      expect(titulo).toHaveAttribute('tabindex', '-1');
      expect(grupoDe(titulo)).toBe(RESOLVE);
      const texto = screen.getByText(textoCompleto(caso.texto));
      expect(segue(titulo, texto)).toBe(true);
      for (const [nome, destino] of linksDe(caso)) {
        const link = screen.getAllByRole('link', { name: nome }).find((candidato) => segue(texto, candidato));
        expect(link).toHaveAttribute('href', destino);
      }
    },
  );

  // correção do /gate da Fase 6: o texto do visitante manda entrar na conta; o caso leva também o link "Entrar", além de "Criar conta"
  it('RF-32: para o visitante, o caso de e-mail ou data errados tem exatamente os links "Entrar" (/entrar) e "Criar conta" (/cadastro), nessa ordem', async () => {
    comSessao(null);
    await renderizar('equipe@tsugira.exemplo');

    const titulo = await waitFor(() => {
      const elemento = document.getElementById(ID_DO_CASO);
      expect(elemento, 'o título do caso tem o id email-ou-data-errados').not.toBeNull();
      return elemento;
    });
    const links = [...trechoDoCaso(titulo).cloneContents().querySelectorAll('a')].map((link) => [link.textContent.trim(), link.getAttribute('href')]);
    expect(links).toEqual([
      ['Entrar', '/entrar'],
      ['Criar conta', '/cadastro'],
    ]);
  });

  it('RF-32 / CA-4, RF-05 / CA-12: o ADMIN não vê o caso de e-mail ou data errados nem o id email-ou-data-errados', async () => {
    comSessao(usuario('ADMIN'));
    await renderizar('equipe@tsugira.exemplo');

    await screen.findByRole('heading', { level: 2, name: RESOLVE });
    expect(screen.queryByText(textoCompleto(TITULO_DO_CASO))).not.toBeInTheDocument();
    expect(document.getElementById(ID_DO_CASO)).toBeNull();
  });

  it.each(PERFIS)('RF-32 / CA-4: "Cadastrei o e-mail errado", que mandava escrever à equipe, não aparece para %s', async (_perfil, quem) => {
    comSessao(quem);
    const { container } = await renderizar('equipe@tsugira.exemplo');

    await screen.findByRole('heading', { level: 2, name: ESCREVA });
    expect(screen.queryByText(textoCompleto(EMAIL_ERRADO_SAIU[0]))).not.toBeInTheDocument();
    expect(container.textContent).not.toContain(EMAIL_ERRADO_SAIU[1]);
  });

  it.each(COM_O_CASO.slice(1))(
    'RS-32: a Ajuda não promete troca de e-mail nem de data de nascimento (%s): manda excluir a conta em Meus dados e cadastrar de novo, sem mailto nem "Escreva para a equipe" no caso',
    async (perfil, quem, caso) => {
      comSessao(quem);
      const { container } = await renderizar('equipe@tsugira.exemplo');

      const titulo = await screen.findByText(textoCompleto(TITULO_DO_CASO));
      expect(caso.texto).toMatch(/não podem ser trocados depois do cadastro, nem pela equipe\./);
      expect(caso.texto).toMatch(/Exclua a conta em Meus dados e cadastre/);
      expect(screen.getByText(textoCompleto(caso.texto))).toBeInTheDocument();
      expect(grupoDe(titulo)).toBe(RESOLVE);
      // nada no caso leva a escrever para a equipe
      const fragmento = trechoDoCaso(titulo).cloneContents();
      expect(fragmento.querySelector('a[href^="mailto:"]')).toBeNull();
      expect(fragmento.textContent).not.toMatch(/Escreva para a equipe|escreva/i);
      // nenhum texto da página diz que a equipe troca ou corrige o e-mail ou a data
      expect(container.textContent).not.toMatch(/equipe (pode )?(troca|trocar|corrige|corrigir|altera|alterar)/i);
      if (perfil === 'ORGANIZACAO') expect(caso.texto).toMatch(/excluir a conta tira do ar todas as oportunidades da organização/);
    },
  );

  it.each(PERFIS)('RS-10, RS-32: a Ajuda de %s não diz como o e-mail do ADMIN é definido', async (_perfil, quem) => {
    comSessao(quem);
    const { container } = await renderizar('equipe@tsugira.exemplo');

    await screen.findByRole('heading', { level: 2, name: ESCREVA });
    for (const proibido of ['ADMIN_EMAIL', 'ADMIN_SENHA', '.env']) expect(container.textContent).not.toContain(proibido);
    expect(container.textContent).not.toMatch(/variável de ambiente/i);
  });

  it.each(COM_O_CASO)('RF-05 / CA-12, RF-01 / CA-14: aberta em /ajuda#email-ou-data-errados por %s, o foco vai ao título do caso', async (_perfil, quem) => {
    comSessao(quem);
    await renderizar('equipe@tsugira.exemplo', { entrada: `/ajuda#${ID_DO_CASO}` });

    const titulo = await screen.findByText(textoCompleto(TITULO_DO_CASO));
    await waitFor(() => expect(document.activeElement).toBe(document.getElementById(ID_DO_CASO)));
    expect(titulo.closest(`#${ID_DO_CASO}`) ?? titulo).toBe(document.getElementById(ID_DO_CASO));
  });

  it('RF-05 / CA-12, RF-32 / CA-6: aberta em /ajuda#email-ou-data-errados com a sessão ainda desconhecida, o foco vai ao título do caso quando ele aparece', async () => {
    let responder;
    usuarioService.buscarEu.mockReturnValue(new Promise((resolver) => (responder = resolver)));
    await renderizar('equipe@tsugira.exemplo', { esperarSessao: false, entrada: `/ajuda#${ID_DO_CASO}` });
    expect(screen.getByText('Carregando...')).toBeInTheDocument();
    expect(document.getElementById(ID_DO_CASO)).toBeNull();

    await act(async () => responder(usuario('CIDADAO')));

    await screen.findByText(textoCompleto(TITULO_DO_CASO));
    await waitFor(() => expect(document.activeElement).toBe(document.getElementById(ID_DO_CASO)));
  });

  it.each([
    ['o ADMIN, que não tem o caso', usuario('ADMIN'), `/ajuda#${ID_DO_CASO}`],
    ['outro fragmento', usuario('CIDADAO'), '/ajuda#outro-caso'],
    ['sem fragmento', usuario('CIDADAO'), '/ajuda'],
  ])('RF-05 / CA-12: com %s, o foco não se move e nenhum erro aparece', async (_caso, quem, entrada) => {
    comSessao(quem);
    await renderizar('equipe@tsugira.exemplo', { entrada });

    await screen.findByRole('heading', { level: 2, name: RESOLVE });
    expect(document.activeElement).toBe(document.body);
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});
