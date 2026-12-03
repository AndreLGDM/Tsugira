import { cleanup, render, screen, waitFor } from '@testing-library/react';

// o medidor (zxcvbn-ts) é simulado: a nota e o retorno de cada senha vêm desta tabela, e cada check é guardado (RF-01 / CA-18, CA-20)
const medidor = vi.hoisted(() => ({ retornos: {}, opcoes: [], chamadas: [] }));
vi.mock('@zxcvbn-ts/core', () => ({
  ZxcvbnFactory: class {
    constructor(opcoes) {
      medidor.opcoes.push(opcoes);
    }

    check(senha, dadosPessoais) {
      medidor.chamadas.push([senha, dadosPessoais]);
      return medidor.retornos[senha] ?? { score: 0, feedback: { warning: null, suggestions: [] }, sequence: [] };
    }
  },
}));
// nos pacotes reais, cada chave do dicionário já traz o sufixo do pacote (passwords-common, commonWords-en,
// commonWords-pt-br...): nenhuma se repete entre eles, e a simulação segue o mesmo formato
vi.mock('@zxcvbn-ts/language-common', () => ({ adjacencyGraphs: { grafo: 'comum' }, dictionary: { 'passwords-common': ['123456'] } }));
vi.mock('@zxcvbn-ts/language-en', () => ({ dictionary: { 'commonWords-en': ['password'] }, translations: { idioma: 'en' } }));
vi.mock('@zxcvbn-ts/language-pt-br', () => ({
  dictionary: { 'commonWords-pt-br': ['saudade', 'fácil', 'coração'] },
  translations: { idioma: 'pt-br' },
}));

import RegrasDaSenha from './RegrasDaSenha';

const ITENS = ['Pelo menos 8 caracteres', 'Uma letra maiúscula', 'Uma letra minúscula', 'Um número', 'Um símbolo', 'Só letras sem acento, números e símbolos, sem espaços'];
const CARACTERES = 'Só letras sem acento, números e símbolos, sem espaços';
// o desenho de um ícone: os elementos de dentro do SVG, serializados (para comparar formatos, não cores)
const desenho = (svg) => [...svg.children].map((filho) => new XMLSerializer().serializeToString(filho)).join('');
const sem = { warning: null, suggestions: [] };
// sequence: os trechos que a biblioteca reconheceu na senha (pattern e, nos de dicionário, dictionaryName)
const bruteforce = [{ pattern: 'bruteforce', token: 'Tsugira#2026a' }];
const retorno = (score, feedback = sem, sequence = bruteforce) => ({ score, feedback, sequence });

const item = (texto) => {
  const encontrado = screen.getAllByRole('listitem').find((li) => li.textContent.includes(texto));
  if (!encontrado) throw new Error(`item "${texto}" não encontrado`);
  return encontrado;
};
const estado = (texto) => {
  const conteudo = item(texto).textContent;
  if (conteudo.includes('Não atendido')) return 'Não atendido';
  if (conteudo.includes('Atendido')) return 'Atendido';
  if (conteudo.includes('Pendente')) return 'Pendente';
  return undefined;
};

// A barra é decorativa (aria-hidden) e tem 3 segmentos; os preenchidos ficam à esquerda e têm a mesma aparência entre si,
// diferente da dos vazios. O nome da classe vem do CSS Module e não é conferido.
function barraDaForca(container) {
  const barras = [...container.querySelectorAll('[aria-hidden="true"]')].filter(
    (elemento) => elemento.tagName.toLowerCase() !== 'svg' && elemento.children.length === 3,
  );
  return barras.length === 1 ? barras[0] : null;
}
function segmentosPreenchidos(container) {
  const barra = barraDaForca(container);
  if (!barra) throw new Error('barra de 3 segmentos não encontrada');
  const [primeiro, ...resto] = [...barra.children];
  return 1 + resto.filter((segmento) => segmento.className === primeiro.className).length;
}

// espera o medidor simulado calcular esta senha (antes disso, a tela mostra o estado de carregamento)
const calculou = (senha) => waitFor(() => expect(medidor.chamadas.some(([s]) => s === senha)).toBe(true));

// o componente pode criar o medidor uma vez só por carga da página: as opções guardadas não são apagadas entre os testes
beforeEach(() => {
  medidor.retornos = {};
  medidor.chamadas = [];
});

describe('RegrasDaSenha', () => {
  it('RF-01 / CA-18, CA-20: enquanto o medidor carrega, a senha não vazia mostra 1 segmento e "fraca", sem motivo', () => {
    medidor.retornos = { 'Tsugira#2026a': retorno(4, { warning: 'topTen', suggestions: [] }) };

    // primeiro teste do arquivo: é a primeira montagem, e logo depois dela o import() dos pacotes ainda não terminou
    const { container } = render(<RegrasDaSenha senha="Tsugira#2026a" />);

    expect(screen.getByText('Força da senha: fraca')).toBeInTheDocument();
    expect(segmentosPreenchidos(container)).toBe(1);
    expect(screen.queryByText('Essa senha está entre as mais usadas e é fácil de adivinhar.')).not.toBeInTheDocument();
  });

  it('RF-01 / CA-15: com a senha vazia, mostra os seis itens, nesta ordem, todos "Pendente", sem ponto final e com ícone decorativo', () => {
    render(<RegrasDaSenha senha="" />);

    const itens = screen.getAllByRole('listitem');
    expect(itens).toHaveLength(6);
    ITENS.forEach((texto, posicao) => {
      expect(itens[posicao]).toHaveTextContent(texto);
      expect(estado(texto)).toBe('Pendente');
      expect(item(texto).textContent).not.toMatch(/\./);
      expect(item(texto).querySelector('[aria-hidden="true"]')).not.toBeNull();
    });
  });

  it.each([
    ['tsugira', ['Uma letra minúscula', 'Só letras sem acento, números e símbolos, sem espaços']],
    ['tsugira1', ['Pelo menos 8 caracteres', 'Uma letra minúscula', 'Um número', 'Só letras sem acento, números e símbolos, sem espaços']],
    ['Tsugira1', ['Pelo menos 8 caracteres', 'Uma letra maiúscula', 'Uma letra minúscula', 'Um número', 'Só letras sem acento, números e símbolos, sem espaços']],
    ['Tsugira#2026a', ITENS],
    ['Tsugirá#2026a', ['Pelo menos 8 caracteres', 'Uma letra maiúscula', 'Uma letra minúscula', 'Um número', 'Um símbolo']],
    ['TSUGIRá#2026', ['Pelo menos 8 caracteres', 'Uma letra maiúscula', 'Um número', 'Um símbolo']],
  ])('RF-01 / CA-15: com "%s", marca "Atendido" só nos itens cumpridos, em texto', (senha, atendidos) => {
    render(<RegrasDaSenha senha={senha} />);

    // PR 4: o item de caracteres com caractere proibido é "Não atendido", e não "Pendente"
    const proibido = /[^!-~]/.test(senha);
    for (const texto of ITENS) {
      const naoCumprido = texto === CARACTERES && proibido ? 'Não atendido' : 'Pendente';
      expect(estado(texto)).toBe(atendidos.includes(texto) ? 'Atendido' : naoCumprido);
    }
  });

  it.each(['Tsugirá#2026a', 'TSUGIRá#2026', 'Tsugira 2026!'])(
    'RF-01 / CA-15: com "%s", o item de caracteres mostra "Não atendido", com ícone e aparência de erro, diferentes de "Pendente" e de "Atendido"',
    (senha) => {
      render(<RegrasDaSenha senha={senha} />);

      const naoAtendido = item(CARACTERES);
      expect(naoAtendido).toHaveTextContent('Não atendido');
      expect(naoAtendido).not.toHaveTextContent('Pendente');
      const icone = naoAtendido.querySelector('svg[aria-hidden="true"]');
      expect(icone).not.toBeNull();

      // um item cumprido e um pendente da mesma senha, para comparar aparência e ícone
      const atendido = item('Um símbolo');
      cleanup();
      render(<RegrasDaSenha senha="" />);
      const pendente = item(CARACTERES);

      expect(naoAtendido.className).not.toBe(pendente.className);
      expect(naoAtendido.className).not.toBe(atendido.className);
      expect(desenho(icone)).not.toBe(desenho(pendente.querySelector('svg[aria-hidden="true"]')));
      expect(desenho(icone)).not.toBe(desenho(atendido.querySelector('svg[aria-hidden="true"]')));
    },
  );

  it('RF-01 / CA-15: com a senha vazia, o item de caracteres é "Pendente", não "Não atendido"', () => {
    render(<RegrasDaSenha senha="" />);

    expect(estado(CARACTERES)).toBe('Pendente');
  });

  it('RF-01 / CA-15: os itens são marcados em tempo real a cada senha nova', () => {
    const { rerender } = render(<RegrasDaSenha senha="tsugira" />);
    expect(estado('Uma letra maiúscula')).toBe('Pendente');

    rerender(<RegrasDaSenha senha="Tsugira" />);
    expect(estado('Uma letra maiúscula')).toBe('Atendido');

    rerender(<RegrasDaSenha senha="Tsugira 1" />);
    expect(estado('Só letras sem acento, números e símbolos, sem espaços')).toBe('Não atendido');
    expect(estado('Um número')).toBe('Atendido');
  });

  it('RF-01 / CA-9: a lista não cita o limite de 72 caracteres', () => {
    render(<RegrasDaSenha senha="" />);

    expect(screen.queryByText(/72/)).not.toBeInTheDocument();
  });

  it('RF-01 / CA-18: com a senha vazia, nem barra nem texto de força, nem depois de carregado o medidor', async () => {
    medidor.retornos = { 'Tsugira#2026a': retorno(4) };
    const { container, rerender } = render(<RegrasDaSenha senha="" />);
    expect(screen.queryByText(/Força da senha/)).not.toBeInTheDocument();
    expect(barraDaForca(container)).toBeNull();

    rerender(<RegrasDaSenha senha="Tsugira#2026a" />);
    expect(await screen.findByText('Força da senha: forte')).toBeInTheDocument();
    expect(barraDaForca(container)).not.toBeNull();

    rerender(<RegrasDaSenha senha="" />);
    expect(screen.queryByText(/Força da senha/)).not.toBeInTheDocument();
    expect(barraDaForca(container)).toBeNull();
  });

  it.each([
    [0, 'Força da senha: fraca', 1],
    [1, 'Força da senha: fraca', 1],
    [2, 'Força da senha: fraca', 1],
    [3, 'Força da senha: média', 2],
    [4, 'Força da senha: forte', 3],
  ])('RF-01 / CA-18: com a nota %i do medidor, mostra "%s" e %i segmento(s) preenchido(s) da barra de 3', async (nota, texto, segmentos) => {
    medidor.retornos = { 'Tsugira#2026a': retorno(nota) };

    const { container } = render(<RegrasDaSenha senha="Tsugira#2026a" />);
    await calculou('Tsugira#2026a');

    expect(await screen.findByText(texto)).toBeInTheDocument();
    expect(barraDaForca(container).children).toHaveLength(3);
    expect(segmentosPreenchidos(container)).toBe(segmentos);
  });

  it.each([
    [4, 'cavalocorretobateriagrampo'],
    [3, 'tsugira2026'],
  ])('RF-01 / CA-18, CA-20: com a nota %i e a senha "%s", que deixa item da lista pendente, mostra "fraca", 1 segmento e nenhum motivo', async (nota, senha) => {
    medidor.retornos = { [senha]: retorno(nota) };

    const { container } = render(<RegrasDaSenha senha={senha} />);
    await calculou(senha);

    expect(screen.getByText('Força da senha: fraca')).toBeInTheDocument();
    expect(screen.getAllByText(/Força da senha/)).toHaveLength(1);
    expect(segmentosPreenchidos(container)).toBe(1);
    const regiao = container.querySelector('[aria-live="polite"]');
    expect(regiao.textContent.replace('Força da senha: fraca', '').trim()).toBe('');
  });

  it('RF-01 / CA-18: com mais de 72 caracteres e os seis itens atendidos, a nota 4 mostra "fraca" e 1 segmento', async () => {
    const senha = 'Tsugira#2026a' + 'b'.repeat(60);
    medidor.retornos = { [senha]: retorno(4) };

    const { container } = render(<RegrasDaSenha senha={senha} />);
    await calculou(senha);

    expect(screen.getByText('Força da senha: fraca')).toBeInTheDocument();
    expect(screen.queryByText('Força da senha: forte')).not.toBeInTheDocument();
    expect(segmentosPreenchidos(container)).toBe(1);
    // a força cai pelo tamanho, não por item pendente
    for (const texto of ITENS) expect(estado(texto)).toBe('Atendido');
  });

  it('RF-01 / CA-18: a região aria-live="polite" do medidor existe vazia já na montagem e é a mesma que depois recebe o texto', async () => {
    medidor.retornos = { 'Tsugira#2026a': retorno(4) };
    const { container, rerender } = render(<RegrasDaSenha senha="" />);

    const regiao = container.querySelector('[aria-live="polite"]');
    expect(regiao).not.toBeNull();
    expect(regiao).toBeEmptyDOMElement();

    rerender(<RegrasDaSenha senha="Tsugira#2026a" />);

    // o leitor de tela só anuncia mudanças numa região que já estava na página
    await waitFor(() => expect(regiao).toHaveTextContent('Força da senha: forte'));
    expect(regiao).toBeInTheDocument();
    expect(container.querySelectorAll('[aria-live="polite"]')).toHaveLength(1);
  });

  it('RF-01 / CA-18: o medidor é atualizado a cada alteração da senha', async () => {
    medidor.retornos = { 'Abc#1234': retorno(0), 'Travessia#2027-longa': retorno(4) };
    const { container, rerender } = render(<RegrasDaSenha senha="Abc#1234" />);
    await calculou('Abc#1234');
    expect(screen.getByText('Força da senha: fraca')).toBeInTheDocument();

    rerender(<RegrasDaSenha senha="Travessia#2027-longa" />);

    expect(await screen.findByText('Força da senha: forte')).toBeInTheDocument();
    expect(screen.queryByText('Força da senha: fraca')).not.toBeInTheDocument();
    expect(segmentosPreenchidos(container)).toBe(3);
  });

  it('RF-01 / CA-18: check recebe os dados pessoais, e mudar os dados pessoais recalcula a nota', async () => {
    medidor.retornos = { 'Maria#2026': retorno(4) };
    const { rerender } = render(<RegrasDaSenha senha="Maria#2026" dadosPessoais={['Maria Silva', 'Maria', 'Silva']} />);
    await calculou('Maria#2026');
    expect(medidor.chamadas.at(-1)).toEqual(['Maria#2026', ['Maria Silva', 'Maria', 'Silva']]);

    medidor.retornos = { 'Maria#2026': retorno(1, { warning: 'userInputs', suggestions: [] }) };
    const dados = ['Maria Silva', 'Maria', 'Silva', 'maria@exemplo.com', 'maria'];
    rerender(<RegrasDaSenha senha="Maria#2026" dadosPessoais={dados} />);

    await waitFor(() => expect(medidor.chamadas.at(-1)).toEqual(['Maria#2026', dados]));
    expect(await screen.findByText('Força da senha: fraca')).toBeInTheDocument();
    expect(screen.getByText('Essa senha usa seu nome ou seu e-mail, que outras pessoas podem saber.')).toBeInTheDocument();
  });

  it('RF-01 / CA-18: sem dadosPessoais, check recebe a lista vazia', async () => {
    render(<RegrasDaSenha senha="Tsugira#2026a" />);

    await calculou('Tsugira#2026a');
    expect(medidor.chamadas.at(-1)).toEqual(['Tsugira#2026a', []]);
  });

  describe('motivo da força (RF-01 / CA-20, retorno simulado)', () => {
    it.each([
      ['aviso topTen e nota 0', 'Força da senha: fraca', 'Essa senha está entre as mais usadas e é fácil de adivinhar.', retorno(0, { warning: 'topTen', suggestions: [] })],
      ['aviso userInputs e nota 1', 'Força da senha: fraca', 'Essa senha usa seu nome ou seu e-mail, que outras pessoas podem saber.', retorno(1, { warning: 'userInputs', suggestions: [] })],
      [
        'sem aviso, sugestões anotherWord e capitalization, sem palavra na senha e nota 2',
        'Força da senha: fraca',
        'Essa senha tem maiúscula só na primeira letra, o jeito mais fácil de adivinhar.',
        retorno(2, { warning: null, suggestions: ['anotherWord', 'capitalization'] }, bruteforce),
      ],
      [
        'sem aviso, só a sugestão anotherWord, sequence só bruteforce e nota 1',
        'Força da senha: fraca',
        'Essa senha é curta e fácil de adivinhar.',
        retorno(1, { warning: null, suggestions: ['anotherWord'] }, bruteforce),
      ],
      [
        'sem aviso, sugestões anotherWord e capitalization, trecho de passwords-common e nota 0',
        'Força da senha: fraca',
        'Essa senha está entre as mais usadas e é fácil de adivinhar.',
        retorno(0, { warning: null, suggestions: ['anotherWord', 'capitalization'] }, [{ pattern: 'dictionary', dictionaryName: 'passwords-common', token: 'tsugira' }, ...bruteforce]),
      ],
      [
        'sem aviso, só a sugestão anotherWord, trecho de commonWords-pt-br e nota 2',
        'Força da senha: fraca',
        'Essa senha usa uma palavra comum e um padrão fácil de adivinhar.',
        retorno(2, { warning: null, suggestions: ['anotherWord'] }, [{ pattern: 'dictionary', dictionaryName: 'commonWords-pt-br', token: 'tsugira' }, ...bruteforce]),
      ],
    ])('RF-01 / CA-20: %s mostra "%s" e, abaixo, "%s"', async (_caso, forca, motivo, simulado) => {
      medidor.retornos = { 'Tsugira#2026a': simulado };

      const { container } = render(<RegrasDaSenha senha="Tsugira#2026a" />);

      expect(await screen.findByText(motivo)).toBeInTheDocument();
      expect(screen.getByText(forca)).toBeInTheDocument();
      // o motivo fica na mesma região anunciada do medidor, depois do texto da força
      const regiao = container.querySelector('[aria-live="polite"]');
      expect(regiao).toHaveTextContent(motivo);
      expect(regiao.textContent.indexOf(forca)).toBeLessThan(regiao.textContent.indexOf(motivo));
      // textos próprios, não os da tradução da biblioteca
      expect(medidor.opcoes.at(-1).translations).toBeUndefined();
    });

    it('RF-01 / CA-20: sem aviso nem sugestão e nota 3, força "média" e nenhum motivo', async () => {
      medidor.retornos = { 'Tsugira#2026a': retorno(3) };

      const { container } = render(<RegrasDaSenha senha="Tsugira#2026a" />);

      expect(await screen.findByText('Força da senha: média')).toBeInTheDocument();
      expect(container.querySelector('[aria-live="polite"]').textContent.trim()).toBe('Força da senha: média');
    });

    it('RF-01 / CA-20: aviso common e nota 4 com todos os itens atendidos, força "forte" e nenhum motivo', async () => {
      medidor.retornos = { 'Tsugira#2026a': retorno(4, { warning: 'common', suggestions: ['anotherWord'] }) };

      const { container } = render(<RegrasDaSenha senha="Tsugira#2026a" />);

      expect(await screen.findByText('Força da senha: forte')).toBeInTheDocument();
      expect(screen.queryByText('Essa senha está entre as mais usadas e é fácil de adivinhar.')).not.toBeInTheDocument();
      expect(container.querySelector('[aria-live="polite"]').textContent.trim()).toBe('Força da senha: forte');
    });

    it.each([
      ['Maria#2026', ['Maria Silva', 'Maria', 'Silva', 'maria@exemplo.com', 'maria']],
      ['Tsugira#sILVA1', ['Maria Silva', 'Maria', 'Silva']],
    ])('RF-01 / CA-20: a senha "%s" contém um dado pessoal de 3 caracteres ou mais: o motivo é o do nome, mesmo com o aviso commonNames', async (senha, dados) => {
      medidor.retornos = { [senha]: retorno(1, { warning: 'commonNames', suggestions: [] }) };

      const { container } = render(<RegrasDaSenha senha={senha} dadosPessoais={dados} />);
      await calculou(senha);

      expect(await screen.findByText('Essa senha usa seu nome ou seu e-mail, que outras pessoas podem saber.')).toBeInTheDocument();
      expect(screen.queryByText('Essa senha usa um nome ou sobrenome comum, fácil de adivinhar.')).not.toBeInTheDocument();
      expect(container.querySelector('[aria-live="polite"]')).toHaveTextContent('Essa senha usa seu nome ou seu e-mail, que outras pessoas podem saber.');
    });

    it('RF-01 / CA-20: com o nome "Ana Lu" e a senha Lu#Tsugira2026, a parte Lu, de 2 caracteres, não conta', async () => {
      medidor.retornos = { 'Lu#Tsugira2026': retorno(1, { warning: 'commonNames', suggestions: [] }) };

      render(<RegrasDaSenha senha="Lu#Tsugira2026" dadosPessoais={['Ana Lu', 'Ana', 'Lu']} />);
      await calculou('Lu#Tsugira2026');

      expect(await screen.findByText('Essa senha usa um nome ou sobrenome comum, fácil de adivinhar.')).toBeInTheDocument();
      expect(screen.queryByText('Essa senha usa seu nome ou seu e-mail, que outras pessoas podem saber.')).not.toBeInTheDocument();
    });

    it.each([
      ['aviso topTen e nota 0', 'Tsugira#2026a', [], retorno(0, { warning: 'topTen', suggestions: [] }), 'Essa senha está entre as mais usadas e é fácil de adivinhar.'],
      [
        'sem aviso, sugestão capitalization e nota 2',
        'Tsugira#2026a',
        [],
        retorno(2, { warning: null, suggestions: ['anotherWord', 'capitalization'] }),
        'Essa senha tem maiúscula só na primeira letra, o jeito mais fácil de adivinhar.',
      ],
      ['dado pessoal na senha', 'Maria#2026', ['Maria Silva', 'Maria', 'Silva'], retorno(1, { warning: 'commonNames', suggestions: [] }), 'Essa senha usa seu nome ou seu e-mail, que outras pessoas podem saber.'],
    ])('RF-01 / CA-20: com vazada (o balão de senha vazada na tela), nenhum motivo (%s); a lista, a barra e o texto da força continuam, e sem vazada o motivo volta', async (_caso, senha, dados, simulado, motivo) => {
      medidor.retornos = { [senha]: simulado };

      const { container, rerender } = render(<RegrasDaSenha senha={senha} dadosPessoais={dados} vazada />);
      await calculou(senha);

      expect(await screen.findByText('Força da senha: fraca')).toBeInTheDocument();
      expect(screen.queryByText(motivo)).not.toBeInTheDocument();
      expect(container.querySelector('[aria-live="polite"]').textContent.trim()).toBe('Força da senha: fraca');
      expect(segmentosPreenchidos(container)).toBe(1);
      expect(screen.getAllByRole('listitem')).toHaveLength(6);

      rerender(<RegrasDaSenha senha={senha} dadosPessoais={dados} vazada={false} />);

      expect(await screen.findByText(motivo)).toBeInTheDocument();
      expect(screen.getByText('Força da senha: fraca')).toBeInTheDocument();
    });

    it('RF-01 / CA-20: com o campo vazio, nenhum motivo', async () => {
      medidor.retornos = { '': retorno(0, { warning: 'topTen', suggestions: [] }), 'Tsugira#2026a': retorno(0, { warning: 'topTen', suggestions: [] }) };
      const { container, rerender } = render(<RegrasDaSenha senha="Tsugira#2026a" />);
      expect(await screen.findByText('Essa senha está entre as mais usadas e é fácil de adivinhar.')).toBeInTheDocument();

      rerender(<RegrasDaSenha senha="" />);

      expect(screen.queryByText('Essa senha está entre as mais usadas e é fácil de adivinhar.')).not.toBeInTheDocument();
      expect(container.querySelector('[aria-live="polite"]')).toBeEmptyDOMElement();
    });
  });

  it('RF-01 / CA-18, ADR-032: o medidor usa os dicionários comum, inglês e pt-br, mais as palavras do pt-br sem acento, sem a tradução da biblioteca', async () => {
    render(<RegrasDaSenha senha="Tsugira#2026a" />);

    await calculou('Tsugira#2026a');
    expect(medidor.opcoes.length).toBeGreaterThan(0);
    const opcoes = medidor.opcoes.at(-1);
    // as listas dos três pacotes chegam ao dictionary com as próprias chaves
    expect(opcoes.dictionary['passwords-common']).toEqual(['123456']);
    expect(opcoes.dictionary['commonWords-en']).toEqual(['password']);
    expect(opcoes.dictionary['commonWords-pt-br']).toEqual(['saudade', 'fácil', 'coração']);
    // "fácil" vira facil, numa lista a mais, derivada do pt-br, na mesma ordem
    const pacotes = ['passwords-common', 'commonWords-en', 'commonWords-pt-br'];
    const aMais = Object.entries(opcoes.dictionary).filter(([chave]) => !pacotes.includes(chave));
    expect(aMais).toHaveLength(1);
    expect(aMais[0][1]).toEqual(['saudade', 'facil', 'coracao']);
    expect(opcoes.graphs).toEqual({ grafo: 'comum' });
    expect(opcoes.translations).toBeUndefined();
  });

  it('RS-46: calcular a força enquanto a senha ou os dados pessoais mudam não faz requisição', async () => {
    const fetch = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('{}'));
    try {
      const { rerender } = render(<RegrasDaSenha senha="T" dadosPessoais={['Maria']} />);
      for (const senha of ['Ts', 'Tsu', 'Tsugira#2026a']) rerender(<RegrasDaSenha senha={senha} dadosPessoais={['Maria']} />);
      rerender(<RegrasDaSenha senha="Tsugira#2026a" dadosPessoais={['Maria Silva', 'Maria', 'Silva']} />);
      await calculou('Tsugira#2026a');

      expect(fetch).not.toHaveBeenCalled();
    } finally {
      fetch.mockRestore();
    }
  });
});
