import validarCadastro, { montarData, validarData } from './validacao';

const MSG_IDADE = 'É preciso ter 18 anos ou mais para se cadastrar.';
const MSG_SEM_DATA = 'Informe a data de nascimento.';
const MSG_ANO = 'Informe o ano com 4 números, como 1990.';
const MSG_DATA_INVALIDA = 'Informe uma data válida.';
const MSG_TAMANHO_NOME = 'O nome deve ter de 2 a 120 caracteres.';

const VALIDOS = { nome: 'Maria Souza', email: 'maria@exemplo.com', senha: 'Tsugira#2026a', dia: '10', mes: '5', ano: '1990', aceitePrivacidade: true };

// RF-01 / CA-13 (UC-01, tabela "Na tela"): a data vai à API como aaaa-mm-dd, montada dos três campos.
describe('montarData', () => {
  it.each([
    [['10', '5', '1990'], '1990-05-10'],
    [['05', '05', '1990'], '1990-05-05'],
    [['1', '1', '2000'], '2000-01-01'],
    [['31', '12', '1990'], '1990-12-31'],
    [['30', '4', '1990'], '1990-04-30'],
    // ano bissexto: divisível por 4 (2024) e por 400 (2000)
    [['29', '2', '2024'], '2024-02-29'],
    [['29', '2', '2000'], '2000-02-29'],
  ])('RF-01 / CA-13: dia, mês e ano %j viram "%s"', ([dia, mes, ano], esperado) => {
    expect(montarData(dia, mes, ano)).toBe(esperado);
  });

  it.each([
    ['31 de fevereiro', ['31', '2', '1990']],
    ['29 de fevereiro em ano não bissexto', ['29', '2', '2023']],
    ['29 de fevereiro em ano de século não bissexto (1900)', ['29', '2', '1900']],
    ['dia 31 em abril, mês de 30 dias', ['31', '4', '1990']],
    ['dia 31 em junho, mês de 30 dias', ['31', '6', '1990']],
    ['dia 0', ['0', '5', '1990']],
    ['dia 32', ['32', '1', '1990']],
    ['mês 0', ['10', '0', '1990']],
    ['mês 13', ['10', '13', '1990']],
    ['ano com 2 números', ['10', '5', '90']],
    ['ano com 3 números', ['10', '5', '990']],
    ['ano com 5 números', ['10', '5', '19900']],
    ['dia com letra', ['1a', '5', '1990']],
    ['mês com letra', ['10', 'maio', '1990']],
    ['ano com letra', ['10', '5', '199O']],
    ['dia com espaço', [' 10', '5', '1990']],
    ['dia com sinal', ['-1', '5', '1990']],
    ['dia vazio', ['', '5', '1990']],
    ['mês vazio', ['10', '', '1990']],
    ['ano vazio', ['10', '5', '']],
    ['os três vazios', ['', '', '']],
  ])('RF-01 / CA-13: %s não monta data (undefined)', (_caso, [dia, mes, ano]) => {
    expect(montarData(dia, mes, ano)).toBeUndefined();
  });
});

describe('validarCadastro', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 11, 1, 12, 0, 0));
  });

  afterEach(() => vi.useRealTimers());

  it('RF-01 / CA-13: com dia 10, mês 5 e ano 1990 e os demais dados válidos, não há erro', () => {
    expect(validarCadastro(VALIDOS)).toEqual({});
  });

  it.each([
    ['os três vazios', { dia: '', mes: '', ano: '' }, MSG_SEM_DATA],
    ['ano "90" (2 números)', { ano: '90' }, MSG_ANO],
    ['ano "990" (3 números)', { ano: '990' }, MSG_ANO],
    ['31 de fevereiro', { dia: '31', mes: '2', ano: '1990' }, MSG_DATA_INVALIDA],
    ['29 de fevereiro de 2023, ano não bissexto', { dia: '29', mes: '2', ano: '2023' }, MSG_DATA_INVALIDA],
    ['31 de abril, mês de 30 dias', { dia: '31', mes: '4', ano: '1990' }, MSG_DATA_INVALIDA],
    ['mês 13', { mes: '13' }, MSG_DATA_INVALIDA],
    // revisão de experiência do PR 4: uma mensagem por parte vazia; o envio usa as mesmas
    ['dia vazio com mês e ano', { dia: '' }, 'Informe o dia.'],
    ['mês vazio com dia e ano', { mes: '' }, 'Informe o mês.'],
    ['ano vazio com dia e mês', { ano: '' }, 'Informe o ano.'],
    ['dia e ano vazios', { dia: '', ano: '' }, 'Informe o dia e o ano.'],
    ['dia e mês vazios', { dia: '', mes: '' }, 'Informe o dia e o mês.'],
    ['mês e ano vazios', { mes: '', ano: '' }, 'Informe o mês e o ano.'],
    ['dia com letra', { dia: 'dez' }, MSG_DATA_INVALIDA],
    ['menor de 18 anos (2008-12-02)', { dia: '2', mes: '12', ano: '2008' }, MSG_IDADE],
    ['data futura', { dia: '1', mes: '1', ano: '2027' }, MSG_IDADE],
  ])('RF-01 / CA-13, RF-02 / CA-6: %s dá o erro "%s" na chave dataNascimento', (_caso, data, mensagem) => {
    expect(validarCadastro({ ...VALIDOS, ...data })).toEqual({ dataNascimento: mensagem });
  });

  it('RF-01 / CA-13: o ano sem 4 números vem antes da data inexistente', () => {
    expect(validarCadastro({ ...VALIDOS, dia: '31', mes: '2', ano: '90' }).dataNascimento).toBe(MSG_ANO);
  });

  it('RF-01 / CA-13, RS-34: 29 de fevereiro de 2000 (bissexto) é data válida de maior de idade', () => {
    expect(validarCadastro({ ...VALIDOS, dia: '29', mes: '2', ano: '2000' })).toEqual({});
  });

  it('RF-02 / CA-6: quem completa 18 anos hoje (2008-12-01) não tem erro', () => {
    expect(validarCadastro({ ...VALIDOS, dia: '1', mes: '12', ano: '2008' })).toEqual({});
  });

  it.each([
    ['"  M  " (1 caractere depois de aparado)', '  M  ', MSG_TAMANHO_NOME],
    ['" A " (1 caractere depois de aparado)', ' A ', MSG_TAMANHO_NOME],
    ['só espaços', '   ', 'Informe o nome.'],
    ['121 caracteres', 'M'.repeat(121), MSG_TAMANHO_NOME],
  ])('RF-01 / CA-21, RS-17: nome %s dá o erro "%s"', (_caso, nome, mensagem) => {
    expect(validarCadastro({ ...VALIDOS, nome })).toEqual({ nome: mensagem });
  });

  it.each([
    ['"  Maria Souza  "', '  Maria Souza  '],
    ['"  Mi  " (2 caracteres depois de aparado)', '  Mi  '],
    ['120 caracteres com espaços nas pontas', '  ' + 'M'.repeat(120) + '  '],
  ])('RF-01 / CA-21: nome %s é conferido sem os espaços das pontas e não tem erro', (_caso, nome) => {
    expect(validarCadastro({ ...VALIDOS, nome })).toEqual({});
  });
});

// ajuste do usuário do PR 4 (classes.md, "Data em três campos"): validarData é exportação nomeada, usada ao sair do grupo e
// pelo validarCadastro; a primeira mensagem que se aplicar, nesta ordem, ou undefined
describe('validarData', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 11, 1, 12, 0, 0));
  });

  afterEach(() => vi.useRealTimers());

  it.each([
    ['só o dia vazio', '', '5', '1990', 'Informe o dia.'],
    ['só o mês vazio', '10', '', '1990', 'Informe o mês.'],
    ['só o ano vazio', '10', '5', '', 'Informe o ano.'],
    ['só o dia vazio e o ano "90" (o vazio vem antes)', '', '5', '90', 'Informe o dia.'],
    ['só o mês vazio e o dia 31 (o vazio vem antes)', '31', '', '1990', 'Informe o mês.'],
  ])('RF-01 / CA-13: %s dá a mensagem só daquela parte', (_caso, dia, mes, ano, mensagem) => {
    expect(validarData(dia, mes, ano)).toBe(mensagem);
  });

  // 4ª rodada do portão de qualidade do PR 4: duas partes vazias têm mensagem própria; só as três dão a mensagem geral
  it.each([
    ['dia e mês vazios', 'Informe o dia e o mês.', '', '', '1990'],
    ['dia e ano vazios', 'Informe o dia e o ano.', '', '5', ''],
    ['mês e ano vazios', 'Informe o mês e o ano.', '10', '', ''],
    ['dia e mês vazios com o ano "90" (os vazios vêm antes)', 'Informe o dia e o mês.', '', '', '90'],
    ['mês e ano vazios com o dia 31 (os vazios vêm antes)', 'Informe o mês e o ano.', '31', '', ''],
  ])('RF-01 / CA-13: %s dá "%s"', (_caso, mensagem, dia, mes, ano) => {
    expect(validarData(dia, mes, ano)).toBe(mensagem);
  });

  it('RF-01 / CA-13: só os três vazios dão "Informe a data de nascimento."', () => {
    expect(validarData('', '', '')).toBe(MSG_SEM_DATA);
  });

  it.each([
    ['90', '10', '5', '90'],
    ['990', '10', '5', '990'],
    ['90 com o dia 31 de fevereiro (o ano vem antes)', '31', '2', '90'],
  ])('RF-01 / CA-13: ano %s dá "Informe o ano com 4 números, como 1990."', (_caso, dia, mes, ano) => {
    expect(validarData(dia, mes, ano)).toBe(MSG_ANO);
  });

  it.each([
    ['31 de fevereiro', '31', '2', '1990'],
    ['29 de fevereiro de 2023', '29', '2', '2023'],
    ['mês 13', '10', '13', '1990'],
    ['dia 0', '0', '5', '1990'],
  ])('RF-01 / CA-13: %s dá "Informe uma data válida."', (_caso, dia, mes, ano) => {
    expect(validarData(dia, mes, ano)).toBe(MSG_DATA_INVALIDA);
  });

  it.each([
    ['menor de 18 anos (2008-12-02)', '2', '12', '2008'],
    ['data futura', '1', '1', '2027'],
  ])('RF-01 / CA-13, RF-02 / CA-6: %s dá "É preciso ter 18 anos ou mais para se cadastrar."', (_caso, dia, mes, ano) => {
    expect(validarData(dia, mes, ano)).toBe(MSG_IDADE);
  });

  it.each([
    ['10/5/1990', '10', '5', '1990'],
    ['07/12/2000, com zeros à esquerda', '07', '12', '2000'],
    ['quem completa 18 anos hoje (2008-12-01)', '1', '12', '2008'],
  ])('RF-01 / CA-13: data válida de maior de idade (%s) não dá mensagem', (_caso, dia, mes, ano) => {
    expect(validarData(dia, mes, ano)).toBeUndefined();
  });

  it('RF-01 / CA-13: validarCadastro usa a mesma mensagem de validarData na chave dataNascimento', () => {
    expect(validarCadastro({ ...VALIDOS, dia: '10', mes: '', ano: '1990' }).dataNascimento).toBe(validarData('10', '', '1990'));
  });
});

// Fase 7 (F7-12 e F7-23 de cenarios/fase-7.md; classes.md, "O que a Fase 7 (verificação) acrescentou", validarData): a data é comparada
// como número com hoje menos 18 e menos 121 anos (dia levado ao último do mês quando não existe), com a mesma frase do servidor para os
// 120 anos; quem nasceu em 29/02 completa os anos em 1º/03 (Lei 810/1949, art. 3º; FV-8 para os 121)
describe('validarData, Fase 7 (RF-02 / CA-9, CA-10)', () => {
  const MSG_120_ANOS = 'A data indica mais de 120 anos. Confira o ano de nascimento.';

  afterEach(() => vi.useRealTimers());
  const hoje = (ano, mes, dia) => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(ano, mes - 1, dia, 12, 0, 0));
  };

  it.each([
    ['1/12/1905 (completa 121 anos hoje)', '1', '12', '1905', MSG_120_ANOS],
    ['10/5/1890', '10', '5', '1890', MSG_120_ANOS],
    ['10/5/0001', '10', '5', '0001', MSG_120_ANOS],
    ['2/12/1905 (120 anos)', '2', '12', '1905', undefined],
    ['10/5/9999', '10', '5', '9999', MSG_IDADE],
    ['10/5/9982', '10', '5', '9982', MSG_IDADE],
  ])(
    'RF-02 / CA-10: validarData devolve a frase dos 120 anos para 1/12/1905, 1890 e 0001, nenhuma para 2/12/1905, e a dos 18 anos para 9999 e 9982 (%s)',
    (_caso, dia, mes, ano, mensagem) => {
      hoje(2026, 12, 1);

      expect(validarData(dia, mes, ano)).toBe(mensagem);
    },
  );

  it('RF-02 / CA-9: com o relógio em 2026-02-28, 29/02/2008 recebe a mensagem dos 18 anos; em 2026-03-01, nenhuma', () => {
    hoje(2026, 2, 28);
    expect(validarData('29', '2', '2008')).toBe(MSG_IDADE);

    hoje(2026, 3, 1);
    expect(validarData('29', '2', '2008')).toBeUndefined();
  });

  it('RF-02 / CA-9, CA-10: quem nasceu em 29/02/1904 completa 121 anos em 1º/03/2025 (FV-8)', () => {
    hoje(2025, 2, 28);
    expect(validarData('29', '2', '1904')).toBeUndefined();

    hoje(2025, 3, 1);
    expect(validarData('29', '2', '1904')).toBe(MSG_120_ANOS);
  });

  it('RF-02 / CA-10: validarCadastro usa a frase dos 120 anos na chave dataNascimento', () => {
    hoje(2026, 12, 1);

    expect(validarCadastro({ ...VALIDOS, dia: '10', mes: '5', ano: '1890' }).dataNascimento).toBe(MSG_120_ANOS);
  });
});
