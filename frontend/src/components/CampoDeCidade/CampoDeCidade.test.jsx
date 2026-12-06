import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import CampoDeCidade from './CampoDeCidade';

// classes.md, "O que a cidade pela lista do IBGE acrescentou": CampoDeCidade({ uf, valor, aoMudar, erro, aviso, opcional, desativado }),
// combobox do APG sem biblioteca, que chama municipioService.listarPorUf(uf). Aqui o caminho é o de verdade (componente, serviço e
// apiClient) e só o fetch é simulado, para conferir o pedido ao arquivo estático (RS-57). Textos de RF-03 / CA-17 e CA-18.
const ESCOLHA_O_ESTADO = 'Escolha primeiro o estado.';
// /gate da cidade pelo IBGE, rodada 1: as mensagens não citam a sigla (a pessoa acabou de escolher o estado pelo nome)
const CARREGANDO = 'Carregando as cidades do estado.';
const FALHA = 'Não foi possível carregar as cidades do estado. Confira sua internet e tente de novo.';
const NENHUMA =
  'Nenhuma cidade com esse nome nesse estado. Bairros e distritos não aparecem: escolha o município. No Distrito Federal, escolha Brasília.';
const ESCOLHA_DA_LISTA = 'Escolha uma cidade da lista.';
const NAO_E_DE = 'Essa cidade não fica nesse estado. Escolha uma cidade da lista.';
const CONTINUE = 'Continue digitando para ver menos.';
const AVISO_ANTIGO = 'Cidade fora da lista do IBGE.';

const contem = (texto) => new RegExp(texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));

// recortes das listas de frontend/public/municipios (nomes e códigos públicos do IBGE); em PE, nenhuma palavra começa por "a"
const LISTAS = {
  PE: [
    { codigo: 2611606, nome: 'Recife' },
    { codigo: 2609600, nome: 'Olinda' },
    { codigo: 2602308, nome: 'Bonito' },
    { codigo: 2607901, nome: 'Jaboatão dos Guararapes' },
    { codigo: 2604106, nome: 'Caruaru' },
  ],
  SP: [
    { codigo: 3550308, nome: 'São Paulo' },
    { codigo: 3545803, nome: "Santa Bárbara d'Oeste" },
    { codigo: 3515103, nome: 'Embu-Guaçu' },
    { codigo: 3505708, nome: 'Barueri' },
    { codigo: 3505500, nome: 'Barretos' },
    { codigo: 3548708, nome: 'São Bernardo do Campo' },
    { codigo: 3548807, nome: 'São Caetano do Sul' },
    { codigo: 3548906, nome: 'São Carlos' },
    { codigo: 3549904, nome: 'São José dos Campos' },
    { codigo: 3549805, nome: 'São José do Rio Preto' },
    { codigo: 3551009, nome: 'São Vicente' },
    { codigo: 3550704, nome: 'São Sebastião' },
    { codigo: 3550605, nome: 'São Roque' },
  ],
  MS: [
    { codigo: 5002209, nome: 'Bonito' },
    { codigo: 5002704, nome: 'Campo Grande' },
  ],
};

const json = (corpo) => new Response(JSON.stringify(corpo), { status: 200, headers: { 'Content-Type': 'application/json' } });
const FALHAS = {
  'erro de rede': () => Promise.reject(new TypeError('Failed to fetch')),
  'status 404': () => Promise.resolve(new Response('Not Found', { status: 404 })),
  '200 trazendo HTML': () => Promise.resolve(new Response('<!doctype html><html><body>Tsugira</body></html>', { status: 200, headers: { 'Content-Type': 'text/html' } })),
};

// cada UF responde com a sua lista; o teste troca a resposta de uma UF em `respostas`
let respostas;
let fetchMock;
const ufDoPedido = (url) => /^\/municipios\/([A-Z]{2})\.json$/.exec(String(url))?.[1];
const pedidos = () => fetchMock.mock.calls.map(([url]) => String(url));

const aoMudar = vi.fn();
const aoEnviar = vi.fn((evento) => evento.preventDefault());

// quem usa o campo guarda o texto (`valor`) e escolhe a UF: aqui, um formulário mínimo com um seletor de estado
function Formulario({ ufInicial = '', valorInicial = '', ...props }) {
  const [uf, setUf] = useState(ufInicial);
  const [valor, setValor] = useState(valorInicial);
  return (
    <form onSubmit={aoEnviar}>
      <label htmlFor="uf-do-teste">Estado (UF)</label>
      <select id="uf-do-teste" value={uf} onChange={(evento) => setUf(evento.target.value)}>
        <option value="">Escolha o estado</option>
        {['PE', 'SP', 'MS'].map((sigla) => (
          <option key={sigla} value={sigla}>
            {sigla}
          </option>
        ))}
      </select>
      <CampoDeCidade
        id="cidade"
        uf={uf}
        valor={valor}
        aoMudar={(cidade, naLista) => {
          aoMudar(cidade, naLista);
          setValor(cidade);
        }}
        {...props}
      />
      <button type="submit">Enviar</button>
    </form>
  );
}

const cidade = () => screen.getByRole('combobox', { name: /^Cidade/ });
const estado = () => screen.getByLabelText('Estado (UF)');
// só as opções da lista do combobox: o <select> de estado do Formulario também tem <option>
const opcoes = () => screen.queryAllByRole('option').filter((opcao) => opcao.closest('select') === null);
const nomes = () => opcoes().map((opcao) => opcao.textContent);
const ultimaChamada = () => aoMudar.mock.calls.at(-1);

// abre o formulário com a UF já escolhida e espera a lista chegar
async function carregado(uf, props = {}) {
  render(<Formulario ufInicial={uf} {...props} />);
  await waitFor(() => expect(pedidos()).toContain(`/municipios/${uf}.json`));
  await waitFor(() => expect(cidade()).not.toHaveAccessibleDescription(contem(CARREGANDO)));
}

beforeEach(() => {
  vi.resetAllMocks();
  aoEnviar.mockImplementation((evento) => evento.preventDefault());
  respostas = {};
  fetchMock = vi.fn((url) => {
    const uf = ufDoPedido(url);
    if (respostas[uf]) return respostas[uf]();
    return Promise.resolve(LISTAS[uf] ? json(LISTAS[uf]) : new Response('Not Found', { status: 404 }));
  });
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => vi.unstubAllGlobals());

describe('CampoDeCidade, estado e carregamento (RF-03 / CA-17; RS-57)', () => {
  it('RF-03 / CA-17: sem estado, o campo continua focável, mostra "Escolha primeiro o estado." ligado a ele e não pede lista', async () => {
    const user = userEvent.setup();
    render(<Formulario />);

    expect(cidade()).toBeEnabled();
    expect(cidade()).toHaveAccessibleDescription(contem(ESCOLHA_O_ESTADO));
    await user.click(cidade());
    expect(cidade()).toHaveFocus();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('RF-03 / CA-17, RS-57: ao escolher PE, pede só o arquivo /municipios/PE.json, nenhuma chamada à API, e mostra "Carregando as cidades do estado." até ele chegar', async () => {
    respostas.PE = () => new Promise(() => {});
    const user = userEvent.setup();
    render(<Formulario />);

    await user.selectOptions(estado(), 'PE');

    await waitFor(() => expect(cidade()).toHaveAccessibleDescription(contem(CARREGANDO)));
    expect(pedidos()).toEqual(['/municipios/PE.json']);
    expect(cidade()).not.toHaveAccessibleDescription(contem(ESCOLHA_O_ESTADO));
  });

  it.each(Object.keys(FALHAS))(
    'RS-57: arquivo de municípios que falha (%s) não vira lista vazia: o campo mostra a falha com "Tentar de novo", e não a mensagem de cidade não encontrada',
    async (falha) => {
      respostas.PE = FALHAS[falha];
      const user = userEvent.setup();
      render(<Formulario ufInicial="PE" />);

      expect(await screen.findByRole('button', { name: 'Tentar de novo' })).toBeInTheDocument();
      expect(cidade()).toHaveAccessibleDescription(contem(FALHA));
      expect(pedidos()).toEqual(['/municipios/PE.json']);

      await user.type(cidade(), 'Recife');

      expect(cidade()).not.toHaveAccessibleDescription(contem(NENHUMA));
      expect(opcoes()).toHaveLength(0);
      expect(ultimaChamada()).toEqual(['Recife', undefined]);
    },
  );

  it('RF-03 / CA-17: "Tentar de novo" pede só o arquivo de PE outra vez e, quando ele chega, a falha some e as sugestões aparecem', async () => {
    let tentativas = 0;
    respostas.PE = () => (++tentativas === 1 ? FALHAS['erro de rede']() : Promise.resolve(json(LISTAS.PE)));
    const user = userEvent.setup();
    render(<Formulario ufInicial="PE" />);

    await user.click(await screen.findByRole('button', { name: 'Tentar de novo' }));

    await waitFor(() => expect(cidade()).not.toHaveAccessibleDescription(contem(FALHA)));
    expect(pedidos()).toEqual(['/municipios/PE.json', '/municipios/PE.json']);
    expect(screen.queryByRole('button', { name: 'Tentar de novo' })).not.toBeInTheDocument();
    await user.type(cidade(), 'rec');
    expect(nomes()).toEqual(['Recife']);
  });
});

describe('CampoDeCidade, combobox e sugestões (RF-03 / CA-18)', () => {
  it('RF-03 / CA-18: segue o combobox do APG: role="combobox", aria-expanded, aria-controls apontando a lista e as opções com role="option"', async () => {
    const user = userEvent.setup();
    await carregado('PE');
    expect(cidade()).toHaveAttribute('aria-expanded', 'false');

    await user.type(cidade(), 'rec');

    expect(cidade()).toHaveAttribute('aria-expanded', 'true');
    const lista = document.getElementById(cidade().getAttribute('aria-controls'));
    expect(lista).toHaveAttribute('role', 'listbox');
    expect([...lista.querySelectorAll('[role="option"]')].map((opcao) => opcao.textContent)).toEqual(['Recife']);
  });

  it('RF-03 / CA-18: as sugestões vêm da chave aplicada ao começo de qualquer palavra do nome, e as que começam pelo texto vêm primeiro', async () => {
    const user = userEvent.setup();
    await carregado('SP');

    await user.type(cidade(), 'bar');

    expect(nomes()).toHaveLength(3);
    expect(nomes().slice(0, 2).sort()).toEqual(['Barretos', 'Barueri']);
    expect(nomes()[2]).toBe("Santa Bárbara d'Oeste");
  });

  it.each([
    ['barbara d’o', "Santa Bárbara d'Oeste"],
    ['BARBARA D\'O', "Santa Bárbara d'Oeste"],
    ['embu gu', 'Embu-Guaçu'],
    ['bernardo', 'São Bernardo do Campo'],
  ])('RF-03 / CA-18: "%s" sugere "%s", pela chave, sem acento, maiúscula, espaço, hífen nem apóstrofo', async (texto, sugestao) => {
    const user = userEvent.setup();
    await carregado('SP');

    await user.type(cidade(), texto);

    expect(nomes()).toEqual([sugestao]);
  });

  it('RF-03 / CA-18: mostra no máximo 8 sugestões, com "Continue digitando para ver menos." quando há mais', async () => {
    const user = userEvent.setup();
    await carregado('SP');

    await user.type(cidade(), 'sao');

    expect(opcoes()).toHaveLength(8);
    expect(screen.getByText(CONTINUE)).toBeInTheDocument();

    await user.type(cidade(), ' j');

    expect(nomes().sort()).toEqual(['São José do Rio Preto', 'São José dos Campos']);
    expect(screen.queryByText(CONTINUE)).not.toBeInTheDocument();
  });

  it('RF-03 / CA-18: uma região role="status" anuncia quantas sugestões há', async () => {
    const user = userEvent.setup();
    await carregado('SP');

    await user.type(cidade(), 'bar');
    await waitFor(() => expect(screen.getAllByRole('status').some((regiao) => /\b3\b/.test(regiao.textContent))).toBe(true));

    await user.type(cidade(), 'r');
    await waitFor(() => expect(screen.getAllByRole('status').some((regiao) => /\b1\b/.test(regiao.textContent))).toBe(true));
  });

  it('RF-03 / CA-18: a seta para baixo marca a primeira sugestão por aria-activedescendant, e Enter a escolhe sem enviar o formulário', async () => {
    const user = userEvent.setup();
    await carregado('PE');
    await user.type(cidade(), 'jab');

    await user.keyboard('{ArrowDown}');

    const marcada = document.getElementById(cidade().getAttribute('aria-activedescendant'));
    expect(marcada).toHaveAttribute('role', 'option');
    expect(marcada).toHaveTextContent('Jaboatão dos Guararapes');
    expect(marcada).toHaveAttribute('aria-selected', 'true');

    await user.keyboard('{Enter}');

    expect(cidade()).toHaveValue('Jaboatão dos Guararapes');
    expect(cidade()).toHaveAttribute('aria-expanded', 'false');
    expect(ultimaChamada()).toEqual(['Jaboatão dos Guararapes', true]);
    expect(aoEnviar).not.toHaveBeenCalled();
  });

  it('RF-03 / CA-18: Enter com a lista aberta e nenhuma sugestão marcada também não envia o formulário', async () => {
    const user = userEvent.setup();
    await carregado('PE');
    await user.type(cidade(), 'rec');

    await user.keyboard('{Enter}');

    expect(aoEnviar).not.toHaveBeenCalled();
  });

  it('RF-03 / CA-18: Esc só fecha a lista: o texto continua como foi digitado e nada é escolhido', async () => {
    const user = userEvent.setup();
    await carregado('PE');
    await user.type(cidade(), 'jab');

    await user.keyboard('{Escape}');

    expect(cidade()).toHaveAttribute('aria-expanded', 'false');
    expect(opcoes()).toHaveLength(0);
    expect(cidade()).toHaveValue('jab');
    expect(ultimaChamada()[0]).toBe('jab');
    expect(aoEnviar).not.toHaveBeenCalled();
  });

  it('RF-03 / CA-18: tocar (clicar) numa sugestão a escolhe, mesmo com o foco saindo do campo no toque', async () => {
    const user = userEvent.setup();
    await carregado('PE');
    await user.type(cidade(), 'jab');

    await user.click(screen.getByRole('option', { name: 'Jaboatão dos Guararapes' }));

    expect(cidade()).toHaveValue('Jaboatão dos Guararapes');
    expect(cidade()).toHaveAttribute('aria-expanded', 'false');
    expect(ultimaChamada()).toEqual(['Jaboatão dos Guararapes', true]);
  });

  it.each([
    ['sao paulo', 'São Paulo'],
    ['SAO PAULO ', 'São Paulo'],
    ['santa barbara d’oeste', "Santa Bárbara d'Oeste"],
  ])('RF-03 / CA-18: ao sair do campo, "%s", cuja chave é a de uma cidade da UF, é escolhido sozinho e vira "%s"', async (texto, oficial) => {
    const user = userEvent.setup();
    await carregado('SP');
    await user.type(cidade(), texto);

    await user.tab();

    await waitFor(() => expect(cidade()).toHaveValue(oficial));
    expect(ultimaChamada()).toEqual([oficial, true]);
    expect(cidade()).not.toHaveAccessibleDescription(contem(ESCOLHA_DA_LISTA));
  });

  it('RF-03 / CA-18: com a lista carregada, o texto que não casa recebe naLista false e, ao sair do campo, mostra "Escolha uma cidade da lista." ligado a ele', async () => {
    const user = userEvent.setup();
    await carregado('PE');
    await user.type(cidade(), 'Reci');
    expect(ultimaChamada()).toEqual(['Reci', false]);

    await user.tab();

    await waitFor(() => expect(cidade()).toHaveAccessibleDescription(contem(ESCOLHA_DA_LISTA)));
    expect(cidade()).toHaveAttribute('aria-invalid', 'true');
    expect(cidade()).toHaveValue('Reci');
    expect(ultimaChamada()).toEqual(['Reci', false]);
  });

  // /gate, rodada 1: enquanto a pessoa digita, a falta de sugestão é orientação neutra (sem aria-invalid nem o prefixo "Erro:"); ao sair, vira erro
  it('RF-03 / CA-18: com "Capão Redondo", nenhuma sugestão aparece e, durante a digitação, a mensagem de bairros e distritos é neutra, sem aria-invalid nem "Erro:"', async () => {
    const user = userEvent.setup();
    await carregado('SP');

    await user.type(cidade(), 'Capão Redondo');

    expect(opcoes()).toHaveLength(0);
    await waitFor(() => expect(cidade()).toHaveAccessibleDescription(contem(NENHUMA)));
    expect(cidade()).not.toHaveAccessibleDescription(contem(ESCOLHA_DA_LISTA));
    expect(cidade()).not.toHaveAttribute('aria-invalid', 'true');
    expect(cidade()).not.toHaveAccessibleDescription(/Erro:/);
  });

  it('RF-03 / CA-18: ao sair do campo com "Capão Redondo", a mesma mensagem de bairros e distritos vira erro, com aria-invalid, e não "Escolha uma cidade da lista."', async () => {
    const user = userEvent.setup();
    await carregado('SP');
    await user.type(cidade(), 'Capão Redondo');

    await user.tab();

    await waitFor(() => expect(cidade()).toHaveAttribute('aria-invalid', 'true'));
    expect(cidade()).toHaveAccessibleDescription(contem(NENHUMA));
    expect(cidade()).not.toHaveAccessibleDescription(contem(ESCOLHA_DA_LISTA));
  });

  it('RF-03 / CA-18: durante a digitação de "Reci", que tem sugestão, o campo não mostra erro nem a mensagem de bairros e distritos', async () => {
    const user = userEvent.setup();
    await carregado('PE');

    await user.type(cidade(), 'Reci');

    expect(nomes()).toEqual(['Recife']);
    expect(cidade()).not.toHaveAttribute('aria-invalid', 'true');
    expect(cidade()).not.toHaveAccessibleDescription(contem(NENHUMA));
    expect(cidade()).not.toHaveAccessibleDescription(contem(ESCOLHA_DA_LISTA));
  });

  it('RF-03 / CA-18: o campo mostra uma mensagem por vez: depois de sair com "Capão Redondo", não aparecem as duas mensagens juntas', async () => {
    const user = userEvent.setup();
    await carregado('SP');
    await user.type(cidade(), 'Capão Redondo');

    await user.tab();

    await waitFor(() => expect(cidade()).toHaveAccessibleDescription(/.+/));
    const descricao = cidade().getAttribute('aria-describedby').split(' ').map((id) => document.getElementById(id)?.textContent ?? '').join(' ');
    expect([NENHUMA, ESCOLHA_DA_LISTA].filter((mensagem) => descricao.includes(mensagem))).toHaveLength(1);
  });

  it('RF-03 / CA-18: aoMudar recebe naLista true quando a lista da UF chega e o texto é de uma cidade dela', async () => {
    render(<Formulario ufInicial="PE" valorInicial="Recife" />);

    await waitFor(() => expect(aoMudar).toHaveBeenCalledWith('Recife', true));
    expect(cidade()).toHaveValue('Recife');
  });

  it('RF-03 / CA-18: sem lista (sem estado), aoMudar recebe naLista undefined ao digitar', async () => {
    const user = userEvent.setup();
    render(<Formulario />);

    await user.type(cidade(), 'Recife');

    expect(ultimaChamada()).toEqual(['Recife', undefined]);
  });
});

describe('CampoDeCidade, troca de estado (RF-03 / CA-18)', () => {
  it('RF-03 / CA-18: com "Bonito" escolhido em PE, trocar para MS mantém "Bonito", sem mensagem', async () => {
    const user = userEvent.setup();
    await carregado('PE', { valorInicial: 'Bonito' });

    await user.selectOptions(estado(), 'MS');

    await waitFor(() => expect(pedidos()).toContain('/municipios/MS.json'));
    await waitFor(() => expect(cidade()).not.toHaveAccessibleDescription(contem(CARREGANDO)));
    expect(cidade()).toHaveValue('Bonito');
    expect(ultimaChamada()).toEqual(['Bonito', true]);
    expect(cidade()).not.toHaveAccessibleDescription(contem('Essa cidade não fica nesse estado'));
  });

  it('RF-03 / CA-18: com "Recife" escolhido em PE, trocar para SP deixa o texto e mostra "Essa cidade não fica nesse estado. Escolha uma cidade da lista."', async () => {
    const user = userEvent.setup();
    await carregado('PE', { valorInicial: 'Recife' });

    await user.selectOptions(estado(), 'SP');

    await waitFor(() => expect(cidade()).toHaveAccessibleDescription(contem(NAO_E_DE)));
    expect(cidade()).toHaveValue('Recife');
    expect(ultimaChamada()).toEqual(['Recife', false]);
  });
});

describe('CampoDeCidade, props de quem usa (RF-03 / CA-18; RF-07 / CA-9; RF-11 / CA-19; RF-13 / CA-8, CA-11)', () => {
  it('RF-03 / CA-18: o erro recebido (validação do envio ou 400 da API) aparece no mesmo lugar das mensagens do campo, com aria-invalid', async () => {
    await carregado('PE', { valorInicial: 'Recife 2', erro: ESCOLHA_DA_LISTA });

    expect(cidade()).toHaveAccessibleDescription(contem(ESCOLHA_DA_LISTA));
    expect(cidade()).toHaveAttribute('aria-invalid', 'true');
  });

  it('RF-03 / CA-18: com o erro "Informe a cidade." e sem estado, o campo mostra só o erro, uma mensagem por vez', () => {
    render(<Formulario erro="Informe a cidade." />);

    expect(cidade()).toHaveAccessibleDescription(contem('Informe a cidade.'));
    expect(cidade()).not.toHaveAccessibleDescription(contem(ESCOLHA_O_ESTADO));
  });

  it('RF-11 / CA-19: com opcional, o rótulo é "Cidade (opcional)" e o campo não é obrigatório; sem ele, é obrigatório', () => {
    const { unmount } = render(<Formulario opcional />);
    expect(screen.getByRole('combobox', { name: 'Cidade (opcional)' })).not.toHaveAttribute('aria-required', 'true');
    unmount();

    render(<Formulario />);
    expect(cidade()).toHaveAttribute('aria-required', 'true');
    expect(screen.queryByRole('combobox', { name: /opcional/ })).not.toBeInTheDocument();
  });

  it('RF-13 / CA-8: com desativado, o campo abre desativado', async () => {
    await carregado('PE', { valorInicial: 'Recife', desativado: true });

    expect(cidade()).toBeDisabled();
    expect(cidade()).toHaveValue('Recife');
  });

  it('RF-07 / CA-9, RF-13 / CA-11: o aviso do dado antigo aparece junto do campo desde a abertura, ligado como descrição, e o texto gravado não é trocado', async () => {
    await carregado('PE', { valorInicial: 'Recif', aviso: AVISO_ANTIGO });

    expect(cidade()).toHaveAccessibleDescription(contem(AVISO_ANTIGO));
    expect(cidade()).toHaveValue('Recif');
    expect(aoMudar.mock.calls.every(([texto]) => texto === 'Recif')).toBe(true);
  });
});

describe('CampoDeCidade, texto como texto (RS-57, RS-20)', () => {
  it('RS-57, RS-20: o campo de cidade trata como texto o que a pessoa digita', async () => {
    const user = userEvent.setup();
    await carregado('PE');

    for (const texto of ['.*', '(a+)+$', '[', '\\']) {
      await user.clear(cidade());
      await user.click(cidade());
      await user.paste(texto);
      expect(opcoes()).toHaveLength(0);
    }

    await user.clear(cidade());
    await user.type(cidade(), 'rec');
    expect(nomes()).toEqual(['Recife']);
  });

  it('RS-57, RS-20: as opções são texto: um nome com marcação HTML aparece como texto e nenhum img é criado', async () => {
    const nome = '<img src=x onerror=alert(1)>';
    respostas.PE = () => Promise.resolve(json([...LISTAS.PE, { codigo: 2699999, nome }]));
    const user = userEvent.setup();
    await carregado('PE');

    await user.type(cidade(), 'img');

    expect(nomes()).toEqual([nome]);
    expect(document.querySelector('img')).toBeNull();
  });
});

// /gate da cidade pelo IBGE, rodada 1 (RF-03 / CA-17, CA-18): teclado, foco e anúncios do combobox
describe('CampoDeCidade, teclado, foco e anúncios (RF-03 / CA-17, CA-18)', () => {
  const original = Element.prototype.scrollIntoView;
  let rolar;
  beforeEach(() => {
    rolar = vi.fn();
    Element.prototype.scrollIntoView = rolar;
  });
  afterEach(() => {
    Element.prototype.scrollIntoView = original;
  });
  const ativa = () => document.getElementById(cidade().getAttribute('aria-activedescendant'));

  it('RF-03 / CA-18: a opção marcada pelas setas fica visível: a cada movimento, scrollIntoView com block "nearest" é chamado na opção ativa', async () => {
    const user = userEvent.setup();
    await carregado('SP');
    await user.type(cidade(), 'sao');
    rolar.mockClear();

    await user.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}');

    expect(ativa()).toBe(opcoes()[2]);
    expect(rolar).toHaveBeenCalledWith(expect.objectContaining({ block: 'nearest' }));
    expect(rolar.mock.contexts.at(-1)).toBe(ativa());

    await user.keyboard('{ArrowUp}');

    expect(rolar.mock.contexts.at(-1)).toBe(opcoes()[1]);
    expect(rolar.mock.calls.at(-1)[0]).toEqual(expect.objectContaining({ block: 'nearest' }));
  });

  it('RF-03 / CA-18: a lista não abre só porque o campo recebeu foco pelo clique, mesmo com texto que tem sugestões; abre com a seta para baixo', async () => {
    const user = userEvent.setup();
    await carregado('PE', { valorInicial: 'Rec' });

    await user.click(cidade());

    expect(cidade()).toHaveFocus();
    expect(cidade()).toHaveAttribute('aria-expanded', 'false');
    expect(opcoes()).toHaveLength(0);

    await user.keyboard('{ArrowDown}');

    expect(cidade()).toHaveAttribute('aria-expanded', 'true');
    expect(nomes()).toEqual(['Recife']);
  });

  it('RF-03 / CA-18: o foco movido por código (como depois de um erro de envio) não abre a lista; digitar abre', async () => {
    const user = userEvent.setup();
    await carregado('PE', { valorInicial: 'Rec', erro: ESCOLHA_DA_LISTA });

    act(() => cidade().focus());

    expect(cidade()).toHaveFocus();
    expect(cidade()).toHaveAttribute('aria-expanded', 'false');
    expect(opcoes()).toHaveLength(0);

    await user.type(cidade(), 'i');

    expect(cidade()).toHaveAttribute('aria-expanded', 'true');
    expect(nomes()).toEqual(['Recife']);
  });

  it('RF-03 / CA-18: Enter com uma única sugestão a escolhe: "sao paulo" em SP vira "São Paulo", sem enviar o formulário', async () => {
    const user = userEvent.setup();
    await carregado('SP');
    await user.type(cidade(), 'sao paulo');
    expect(nomes()).toEqual(['São Paulo']);

    await user.keyboard('{Enter}');

    expect(cidade()).toHaveValue('São Paulo');
    expect(cidade()).toHaveAttribute('aria-expanded', 'false');
    expect(ultimaChamada()).toEqual(['São Paulo', true]);
    expect(aoEnviar).not.toHaveBeenCalled();
  });

  it('RF-03 / CA-18: com mais de 8 sugestões, a região role="status" anuncia também "Continue digitando para ver menos."', async () => {
    const user = userEvent.setup();
    await carregado('SP');

    await user.type(cidade(), 'sao');

    await waitFor(() => expect(screen.getAllByRole('status').some((regiao) => regiao.textContent.includes(CONTINUE))).toBe(true));

    await user.type(cidade(), ' j');

    await waitFor(() => expect(screen.getAllByRole('status').some((regiao) => regiao.textContent.includes(CONTINUE))).toBe(false));
  });

  it('RF-03 / CA-17: depois de "Tentar de novo" dar certo, o foco volta ao campo Cidade', async () => {
    let tentativas = 0;
    respostas.PE = () => (++tentativas === 1 ? FALHAS['erro de rede']() : Promise.resolve(json(LISTAS.PE)));
    const user = userEvent.setup();
    render(<Formulario ufInicial="PE" />);

    await user.click(await screen.findByRole('button', { name: 'Tentar de novo' }));

    await waitFor(() => expect(cidade()).not.toHaveAccessibleDescription(contem(FALHA)));
    await waitFor(() => expect(cidade()).toHaveFocus());
  });
});

describe('CampoDeCidade, troca de estado com o dado antigo (RF-03 / CA-18; RF-07 / CA-8)', () => {
  it('RF-07 / CA-8: com o dado antigo "Recif" carregado em PE, trocar para SP mostra "Essa cidade não fica nesse estado. Escolha uma cidade da lista." como erro', async () => {
    const user = userEvent.setup();
    await carregado('PE', { valorInicial: 'Recif' });

    await user.selectOptions(estado(), 'SP');

    await waitFor(() => expect(cidade()).toHaveAccessibleDescription(contem(NAO_E_DE)));
    expect(cidade()).toHaveAttribute('aria-invalid', 'true');
    expect(cidade()).toHaveValue('Recif');
  });

  it('RF-07 / CA-8: com o dado antigo "Recif" em PE, trocar para SP e voltar para PE tira o erro do campo', async () => {
    const user = userEvent.setup();
    await carregado('PE', { valorInicial: 'Recif' });
    await user.selectOptions(estado(), 'SP');
    await waitFor(() => expect(cidade()).toHaveAccessibleDescription(contem(NAO_E_DE)));

    await user.selectOptions(estado(), 'PE');

    await waitFor(() => expect(cidade()).not.toHaveAccessibleDescription(contem(NAO_E_DE)));
    expect(cidade()).not.toHaveAttribute('aria-invalid', 'true');
    expect(cidade()).toHaveValue('Recif');
  });
});

// etapa acesso-e-ajuda (P3 do PR #39 e item 8): o retorno "Nenhuma cidade com esse nome nesse estado. …" durante a digitação é dica neutra; o que
// barra o envio ou falhou continua aviso de erro, com ícone e cor. No Vitest o CSS Module vira "_nome_hash": as classes de alerta do FormField
// são as de erro, aviso e balão.
describe('CampoDeCidade, dica neutra e aviso de erro (RNF-10 / CA-20)', () => {
  const temClasseDeAlerta = (elemento) => elemento.className.split(/\s+/).some((classe) => /^_(erro|aviso|balao)_/.test(classe));
  // o elemento da descrição do campo (aria-describedby) que tem o texto
  const descricaoCom = (texto) =>
    (cidade().getAttribute('aria-describedby') ?? '')
      .split(' ')
      .map((id) => document.getElementById(id))
      .find((elemento) => elemento?.textContent.includes(texto));

  it('RNF-10 / CA-20, RF-03 / CA-18: durante a digitação de "Capão Redondo", a mensagem de bairros e distritos é dica neutra: sem ícone de alerta, sem a classe de alerta, sem "Erro:" e sem aria-invalid', async () => {
    const user = userEvent.setup();
    await carregado('SP');

    await user.type(cidade(), 'Capão Redondo');

    await waitFor(() => expect(cidade()).toHaveAccessibleDescription(contem(NENHUMA)));
    const dica = descricaoCom(NENHUMA);
    expect(dica.querySelector('svg')).toBeNull();
    expect(temClasseDeAlerta(dica)).toBe(false);
    expect(dica).not.toHaveTextContent('Erro:');
    expect(cidade()).not.toHaveAttribute('aria-invalid', 'true');
  });

  it('RNF-10 / CA-20, RF-03 / CA-18: ao sair do campo com "Capão Redondo", a mesma mensagem vira aviso de erro, com o ícone de alerta e a classe de alerta', async () => {
    const user = userEvent.setup();
    await carregado('SP');
    await user.type(cidade(), 'Capão Redondo');

    await user.tab();

    await waitFor(() => expect(cidade()).toHaveAttribute('aria-invalid', 'true'));
    const erro = descricaoCom(NENHUMA);
    expect(erro.querySelector('svg[aria-hidden="true"]')).not.toBeNull();
    expect(temClasseDeAlerta(erro)).toBe(true);
  });

  it('RNF-10 / CA-20, RF-03 / CA-17: a falha ao carregar as cidades do estado continua aviso de erro, com o ícone de alerta e a classe de alerta', async () => {
    respostas.PE = FALHAS['erro de rede'];
    render(<Formulario ufInicial="PE" />);

    await waitFor(() => expect(cidade()).toHaveAccessibleDescription(contem(FALHA)));
    const aviso = descricaoCom(FALHA);
    expect(aviso.querySelector('svg[aria-hidden="true"]')).not.toBeNull();
    expect(temClasseDeAlerta(aviso)).toBe(true);
  });
});

// /gate da etapa acesso-e-ajuda, rodada 1 (WCAG 4.1.3; NBR 17225): a dica neutra que muda durante a digitação continua anunciada. O texto
// entra numa região viva que já estava na página antes de ele aparecer (W3C ARIA22), e numa região só, para não ser lido duas vezes.
describe('CampoDeCidade, dica neutra anunciada (RNF-10 / CA-20)', () => {
  const regioesVivas = () => [...document.querySelectorAll('[aria-live="polite"], [aria-live="assertive"], [role="status"], [role="alert"]')];

  it('RNF-10 / CA-20, RF-03 / CA-18: durante a digitação de "Capão Redondo", a mensagem de bairros e distritos entra numa região viva que já existia, e numa só', async () => {
    const user = userEvent.setup();
    await carregado('SP');
    await user.click(cidade());
    const antes = regioesVivas();

    await user.type(cidade(), 'Capão Redondo');

    await waitFor(() => expect(cidade()).toHaveAccessibleDescription(contem(NENHUMA)));
    const comOTexto = regioesVivas().filter((regiao) => regiao.textContent.includes(NENHUMA));
    expect(comOTexto, 'a mensagem não está numa região viva, ou está em mais de uma').toHaveLength(1);
    expect(antes, 'a região viva da mensagem não existia antes de o texto aparecer').toContain(comOTexto[0]);
    expect(cidade()).not.toHaveAttribute('aria-invalid', 'true');
  });
});
