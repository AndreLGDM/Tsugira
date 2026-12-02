import { render, screen, waitFor } from '@testing-library/react';

// o medidor (zxcvbn-ts) é simulado: a nota de cada senha vem desta tabela (RF-01 / CA-18)
const medidor = vi.hoisted(() => ({ notas: {}, opcoes: [] }));
vi.mock('@zxcvbn-ts/core', () => ({
  ZxcvbnFactory: class {
    constructor(opcoes) {
      medidor.opcoes.push(opcoes);
    }

    check(senha) {
      return { score: medidor.notas[senha] ?? 0 };
    }
  },
}));
vi.mock('@zxcvbn-ts/language-common', () => ({ adjacencyGraphs: { grafo: 'comum' }, dictionary: { comum: ['senha'] } }));
vi.mock('@zxcvbn-ts/language-pt-br', () => ({ dictionary: { ptBr: ['saudade'] }, translations: { idioma: 'pt-br' } }));

import RegrasDaSenha from './RegrasDaSenha';

const ITENS = ['Pelo menos 8 caracteres', 'Uma letra maiúscula', 'Uma letra minúscula', 'Um número', 'Um símbolo', 'Sem espaços ou acentos'];

const item = (texto) => {
  const encontrado = screen.getAllByRole('listitem').find((li) => li.textContent.includes(texto));
  if (!encontrado) throw new Error(`item "${texto}" não encontrado`);
  return encontrado;
};
const estado = (texto) => {
  const conteudo = item(texto).textContent;
  if (conteudo.includes('Atendido')) return 'Atendido';
  if (conteudo.includes('Pendente')) return 'Pendente';
  return undefined;
};

// o componente pode criar o medidor uma vez só por carga da página: as opções guardadas não são apagadas entre os testes
beforeEach(() => {
  medidor.notas = {};
});

describe('RegrasDaSenha', () => {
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
    ['tsugira', ['Uma letra minúscula', 'Sem espaços ou acentos']],
    ['tsugira1', ['Pelo menos 8 caracteres', 'Uma letra minúscula', 'Um número', 'Sem espaços ou acentos']],
    ['Tsugira1', ['Pelo menos 8 caracteres', 'Uma letra maiúscula', 'Uma letra minúscula', 'Um número', 'Sem espaços ou acentos']],
    ['Tsugira#2026a', ITENS],
    ['Tsugirá#2026a', ['Pelo menos 8 caracteres', 'Uma letra maiúscula', 'Uma letra minúscula', 'Um número', 'Um símbolo']],
    ['TSUGIRá#2026', ['Pelo menos 8 caracteres', 'Uma letra maiúscula', 'Um número', 'Um símbolo']],
  ])('RF-01 / CA-15: com "%s", marca "Atendido" só nos itens cumpridos, em texto', (senha, atendidos) => {
    render(<RegrasDaSenha senha={senha} />);

    for (const texto of ITENS) {
      expect(estado(texto)).toBe(atendidos.includes(texto) ? 'Atendido' : 'Pendente');
    }
  });

  it('RF-01 / CA-15: os itens são marcados em tempo real a cada senha nova', () => {
    const { rerender } = render(<RegrasDaSenha senha="tsugira" />);
    expect(estado('Uma letra maiúscula')).toBe('Pendente');

    rerender(<RegrasDaSenha senha="Tsugira" />);
    expect(estado('Uma letra maiúscula')).toBe('Atendido');

    rerender(<RegrasDaSenha senha="Tsugira 1" />);
    expect(estado('Sem espaços ou acentos')).toBe('Pendente');
    expect(estado('Um número')).toBe('Atendido');
  });

  it('RF-01 / CA-9: a lista não cita o limite de 72 caracteres', () => {
    render(<RegrasDaSenha senha="" />);

    expect(screen.queryByText(/72/)).not.toBeInTheDocument();
  });

  it('RF-01 / CA-18: com a senha vazia, o medidor não aparece, nem depois de carregado', async () => {
    const { rerender } = render(<RegrasDaSenha senha="" />);
    expect(screen.queryByText(/Força da senha/)).not.toBeInTheDocument();

    rerender(<RegrasDaSenha senha="Tsugira#2026a" />);
    expect(await screen.findByText(/Força da senha/)).toBeInTheDocument();

    rerender(<RegrasDaSenha senha="" />);
    expect(screen.queryByText(/Força da senha/)).not.toBeInTheDocument();
  });

  it.each([
    [0, 'Força da senha: fraca'],
    [1, 'Força da senha: fraca'],
    [2, 'Força da senha: média'],
    [3, 'Força da senha: forte'],
    [4, 'Força da senha: forte'],
  ])('RF-01 / CA-18: com a nota %i do medidor, mostra "%s" em texto', async (nota, texto) => {
    medidor.notas = { 'Tsugira#2026a': nota };

    render(<RegrasDaSenha senha="Tsugira#2026a" />);

    expect(await screen.findByText(texto)).toBeInTheDocument();
  });

  it.each([
    [4, 'cavalocorretobateriagrampo', 'Força da senha: fraca'],
    [2, 'tsugira2026', 'Força da senha: fraca'],
    [4, 'Tsugira#2026a', 'Força da senha: forte'],
  ])('RF-01 / CA-18: com a nota %i e a senha "%s", mostra "%s": com item da lista pendente, a força fica em fraca', async (nota, senha, texto) => {
    medidor.notas = { [senha]: nota };

    render(<RegrasDaSenha senha={senha} />);

    expect(await screen.findByText(texto)).toBeInTheDocument();
    expect(screen.getAllByText(/Força da senha/)).toHaveLength(1);
  });

  it('RF-01 / CA-18: a região aria-live="polite" do medidor existe vazia já na montagem e é a mesma que depois recebe o texto', async () => {
    medidor.notas = { 'Tsugira#2026a': 4 };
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
    medidor.notas = { abc: 0, 'Travessia#2027-longa': 4 };
    const { rerender } = render(<RegrasDaSenha senha="abc" />);
    expect(await screen.findByText('Força da senha: fraca')).toBeInTheDocument();

    rerender(<RegrasDaSenha senha="Travessia#2027-longa" />);

    expect(await screen.findByText('Força da senha: forte')).toBeInTheDocument();
    expect(screen.queryByText('Força da senha: fraca')).not.toBeInTheDocument();
  });

  it('RF-01 / CA-18, ADR-032: o medidor usa o dicionário em português do Brasil, junto do comum', async () => {
    render(<RegrasDaSenha senha="Tsugira#2026a" />);

    await screen.findByText(/Força da senha/);
    expect(medidor.opcoes.length).toBeGreaterThan(0);
    const opcoes = medidor.opcoes.at(-1);
    expect(opcoes.dictionary).toMatchObject({ ptBr: ['saudade'], comum: ['senha'] });
    expect(opcoes.translations).toEqual({ idioma: 'pt-br' });
    expect(opcoes.graphs).toEqual({ grafo: 'comum' });
  });

  it('RS-46: calcular a força enquanto a senha muda não faz requisição', async () => {
    const fetch = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('{}'));
    try {
      const { rerender } = render(<RegrasDaSenha senha="T" />);
      for (const senha of ['Ts', 'Tsu', 'Tsugira#2026a']) rerender(<RegrasDaSenha senha={senha} />);
      await screen.findByText(/Força da senha/);

      expect(fetch).not.toHaveBeenCalled();
    } finally {
      fetch.mockRestore();
    }
  });
});
