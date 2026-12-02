import {
  avisoDeCaractere,
  avisoDaSenha,
  validarSenha,
  itensDaRegra,
  textoDaForca,
  dadosPessoais,
  motivoDaForca,
  conferirConfirmacao,
  avisoDaConfirmacao,
} from './regraDaSenha';

const ESPACOS = 'A senha não pode ter espaços.';
const ACENTOS = 'A senha não pode ter acentos.';
const ESPACOS_E_ACENTOS = 'A senha não pode ter espaços nem acentos.';
const OUTRO_CARACTERE = 'Use só letras sem acento, números e símbolos do teclado.';
const MINIMO = 'A senha deve ter pelo menos 8 caracteres.';
const MAXIMO = 'A senha pode ter até 72 caracteres.';
const COMPOSICAO = 'A senha deve ter pelo menos uma letra maiúscula, uma minúscula, um número e um símbolo.';

// os 32 símbolos da lista da OWASP: os caracteres de ! a ~ que não são letra nem algarismo
const SIMBOLOS = '!"#$%&\'()*+,-./:;<=>?@[\\]^_`{|}~';
// 72 caracteres de ! a ~, com maiúscula, minúscula, número e símbolo
const SENHA_72 = 'Aa1!' + 'b'.repeat(68);

describe('regraDaSenha', () => {
  describe('avisoDeCaractere', () => {
    it.each([
      ['Tsugira 2026!', ESPACOS],
      ['Tsugira\t2026!', ESPACOS],
      ['Tsugira 2026!', ESPACOS],
      ['Tsugirá#2026', ACENTOS],
      ['Coraçao#2026', ACENTOS],
      ['Tsugirá 2026!', ESPACOS_E_ACENTOS],
      ['Tsugira#2026€', OUTRO_CARACTERE],
      ['Tsugirá#2026€', OUTRO_CARACTERE],
      ['Abcd123#º', OUTRO_CARACTERE],
      ['Abcd123#\u{1F600}', OUTRO_CARACTERE],
    ])('RF-01 / CA-16, RS-02: "%s" recebe "%s"', (senha, mensagem) => {
      expect(avisoDeCaractere(senha)).toBe(mensagem);
    });

    it.each(['Tsugira#2026a', 'abcdefg1', 'a', '', SENHA_72 + 'c'])(
      'RF-01 / CA-16: só caracteres de ! a ~ ("%s") não têm aviso, qualquer que seja o tamanho',
      (senha) => {
        expect(avisoDeCaractere(senha)).toBeUndefined();
      },
    );
  });

  describe('avisoDaSenha', () => {
    it.each([
      ['Tsugira 2026!', ESPACOS],
      ['Tsugirá#2026', ACENTOS],
      ['Coraçao#2026', ACENTOS],
      ['Tsugirá 2026!', ESPACOS_E_ACENTOS],
      ['Tsugira#2026€', OUTRO_CARACTERE],
      ['Tsugirá#2026€', OUTRO_CARACTERE],
    ])('RF-01 / CA-16, RF-04 / CA-9, RS-02: "%s" recebe na hora "%s"', (senha, mensagem) => {
      expect(avisoDaSenha(senha)).toBe(mensagem);
    });

    it('RF-01 / CA-9, RF-04 / CA-9, RS-02: com 73 caracteres aceitos, avisa "A senha pode ter até 72 caracteres."', () => {
      expect(avisoDaSenha(SENHA_72 + 'c')).toBe(MAXIMO);
    });

    it('RF-01 / CA-9: com 72 caracteres, não há aviso', () => {
      expect(avisoDaSenha(SENHA_72)).toBeUndefined();
    });

    it('RF-01 / CA-9: com caractere fora do conjunto e mais de 72 caracteres, vale a mensagem do caractere', () => {
      expect(avisoDaSenha(SENHA_72 + 'á')).toBe(ACENTOS);
      expect(avisoDaSenha(SENHA_72 + 'c ')).toBe(ESPACOS);
    });

    it.each(['', 'a', 'abcdefg1', 'Abc#123', 'Tsugira#2026a'])(
      'RF-01 / CA-9, RF-04 / CA-10: "%s" não tem aviso: o aviso imediato não confere tamanho mínimo nem composição',
      (senha) => {
        expect(avisoDaSenha(senha)).toBeUndefined();
      },
    );
  });

  describe('validarSenha', () => {
    it.each([
      ['Aç 1', 'caractere antes do mínimo', ESPACOS_E_ACENTOS],
      [SENHA_72 + 'á', 'caractere antes do máximo', ACENTOS],
      ['', 'vazia', MINIMO],
      ['Abc#123', '7 caracteres', MINIMO],
      [SENHA_72 + 'c', '73 caracteres válidos', MAXIMO],
      ['Aa1' + 'b'.repeat(70), 'máximo antes da composição', MAXIMO],
      ['12345678', 'sem letra nem símbolo', COMPOSICAO],
      ['abcdefgh', 'sem maiúscula, número nem símbolo', COMPOSICAO],
      ['abcdefg1', 'sem maiúscula nem símbolo', COMPOSICAO],
      ['abcdef1!', 'sem maiúscula', COMPOSICAO],
      ['ABCDEF1!', 'sem minúscula', COMPOSICAO],
      ['Abcdefg!', 'sem número', COMPOSICAO],
      ['Abcdefg1', 'sem símbolo', COMPOSICAO],
      ['Tsugira 2026!', 'espaço', ESPACOS],
      ['Tsugirá#2026€', 'acento e outro caractere', OUTRO_CARACTERE],
    ])('RF-01 / CA-7, CA-15, RS-02: "%s" (%s) recebe a primeira regra que falha', (senha, _caso, mensagem) => {
      expect(validarSenha(senha)).toBe(mensagem);
    });

    it.each(['Abcdef1!', 'Abcdef1_', 'Abcdef1-', 'Tsugira#2026a', SENHA_72])('RF-01 / CA-7, RS-02: "%s" é aceita', (senha) => {
      expect(validarSenha(senha)).toBeUndefined();
    });

    it('RS-02: cada um dos 32 símbolos conta como símbolo', () => {
      expect([...SIMBOLOS]).toHaveLength(32);
      for (const simbolo of SIMBOLOS) {
        expect(validarSenha('Abcdef1' + simbolo)).toBeUndefined();
      }
    });
  });

  describe('itensDaRegra', () => {
    // ordem: 8 caracteres, maiúscula, minúscula, número, símbolo, só letras sem acento, números e símbolos, sem espaços
    it.each([
      ['', [false, false, false, false, false, false]],
      ['tsugira', [false, false, true, false, false, true]],
      ['tsugira1', [true, false, true, true, false, true]],
      ['Tsugira1', [true, true, true, true, false, true]],
      ['Tsugira#2026a', [true, true, true, true, true, true]],
      ['Tsugirá#2026a', [true, true, true, true, true, false]],
      ['TSUGIRá#2026', [true, true, false, true, true, false]],
    ])('RF-01 / CA-15: com "%s", os seis itens ficam atendidos ou pendentes nesta ordem', (senha, esperados) => {
      const itens = itensDaRegra(senha);

      expect(itens).toHaveLength(6);
      expect(itens.map((item) => item.atendido)).toEqual(esperados);
    });

    it('RF-01 / CA-15: os seis itens têm estes textos, nesta ordem', () => {
      expect(itensDaRegra('').map((item) => item.texto)).toEqual([
        'Pelo menos 8 caracteres',
        'Uma letra maiúscula',
        'Uma letra minúscula',
        'Um número',
        'Um símbolo',
        'Só letras sem acento, números e símbolos, sem espaços',
      ]);
    });

    it('RF-01 / CA-9, CA-15: 73 caracteres contam como "Pelo menos 8 caracteres": o limite de 72 não aparece na lista', () => {
      expect(itensDaRegra(SENHA_72 + 'c')[0].atendido).toBe(true);
    });
  });

  it.each([
    [0, 'Força da senha: fraca'],
    [1, 'Força da senha: fraca'],
    [2, 'Força da senha: fraca'],
    [3, 'Força da senha: média'],
    [4, 'Força da senha: forte'],
  ])('RF-01 / CA-18: a nota %i do medidor vira "%s"', (nota, texto) => {
    expect(textoDaForca(nota)).toBe(texto);
  });

  describe('dadosPessoais', () => {
    it('RF-01 / CA-18: com "Maria Souza" e maria@exemplo.com, devolve o nome inteiro, cada parte, o e-mail e a parte antes do @, nessa ordem', () => {
      expect(dadosPessoais('Maria Souza', 'maria@exemplo.com')).toEqual(['Maria Souza', 'Maria', 'Souza', 'maria@exemplo.com', 'maria']);
    });

    it('RF-01 / CA-18: tira os espaços das pontas e não guarda textos vazios', () => {
      expect(dadosPessoais('  Maria   Silva  ', '  maria@exemplo.com ')).toEqual(['Maria   Silva', 'Maria', 'Silva', 'maria@exemplo.com', 'maria']);
    });

    it('RF-01 / CA-18: nome e e-mail vazios dão a lista vazia', () => {
      expect(dadosPessoais('', '')).toEqual([]);
      expect(dadosPessoais('   ', ' ')).toEqual([]);
    });

    it('RF-01 / CA-18: só o nome, sem e-mail, entra sem texto vazio', () => {
      expect(dadosPessoais('Maria Silva', '')).toEqual(['Maria Silva', 'Maria', 'Silva']);
    });
  });

  describe('motivoDaForca', () => {
    const vazio = { warning: null, suggestions: [] };

    it.each([
      ['straightRow', 'Essa senha usa letras seguidas do teclado, como qwerty, fáceis de adivinhar.'],
      ['keyPattern', 'Essa senha segue um desenho no teclado, fácil de adivinhar.'],
      ['simpleRepeat', 'Essa senha repete o mesmo caractere, como aaa, e fica fácil de adivinhar.'],
      ['extendedRepeat', 'Essa senha repete um grupo de caracteres, como abcabc, e fica fácil de adivinhar.'],
      ['sequences', 'Essa senha tem uma sequência, como abc ou 123, fácil de adivinhar.'],
      ['recentYears', 'Essa senha tem um ano recente, fácil de adivinhar.'],
      ['dates', 'Essa senha tem uma data, fácil de adivinhar.'],
      ['topTen', 'Essa senha está entre as mais usadas e é fácil de adivinhar.'],
      ['topHundred', 'Essa senha está entre as mais usadas e é fácil de adivinhar.'],
      ['common', 'Essa senha está entre as mais usadas e é fácil de adivinhar.'],
      ['similarToCommon', 'Essa senha é muito parecida com uma das senhas mais usadas.'],
      ['wordByItself', 'Essa senha é quase só uma palavra, fácil de adivinhar.'],
      ['namesByThemselves', 'Essa senha é quase só um nome ou sobrenome, fácil de adivinhar.'],
      ['commonNames', 'Essa senha usa um nome ou sobrenome comum, fácil de adivinhar.'],
      ['userInputs', 'Essa senha usa seu nome ou seu e-mail, que outras pessoas podem saber.'],
    ])('RF-01 / CA-20: o aviso "%s" vira "%s"', (chave, texto) => {
      expect(motivoDaForca({ warning: chave, suggestions: [] })).toBe(texto);
    });

    it.each([
      ['l33t', 'Essa senha troca letras por símbolos de um jeito previsível, como @ no lugar de a.'],
      ['reverseWords', 'Essa senha usa uma palavra comum escrita de trás para frente, fácil de adivinhar.'],
      ['allUppercase', 'Essa senha está toda em maiúsculas, o que não a deixa mais difícil de adivinhar.'],
      ['capitalization', 'Essa senha tem maiúscula só na primeira letra, o jeito mais fácil de adivinhar.'],
      ['dates', 'Essa senha tem uma data, fácil de adivinhar.'],
      ['recentYears', 'Essa senha tem um ano recente, fácil de adivinhar.'],
      ['associatedYears', 'Essa senha tem um ano que pode estar ligado a você.'],
      ['sequences', 'Essa senha tem uma sequência, como abc ou 123, fácil de adivinhar.'],
      ['repeated', 'Essa senha repete palavras ou caracteres e fica fácil de adivinhar.'],
      ['longerKeyboardPattern', 'Essa senha segue um desenho no teclado, fácil de adivinhar.'],
      ['anotherWord', 'Essa senha usa uma palavra comum e um padrão fácil de adivinhar.'],
      ['useWords', 'Essa senha é previsível e fácil de adivinhar.'],
      ['noNeed', 'Essa senha é previsível e fácil de adivinhar.'],
    ])('RF-01 / CA-20: sem aviso, a sugestão "%s" vira "%s"', (chave, texto) => {
      expect(motivoDaForca({ warning: null, suggestions: [chave] })).toBe(texto);
    });

    it('RF-01 / CA-20: com aviso e sugestões, vale o aviso', () => {
      expect(motivoDaForca({ warning: 'topTen', suggestions: ['capitalization', 'anotherWord'] })).toBe('Essa senha está entre as mais usadas e é fácil de adivinhar.');
    });

    it('RF-01 / CA-20: sem aviso, vale a primeira sugestão', () => {
      expect(motivoDaForca({ warning: null, suggestions: ['capitalization', 'anotherWord'] })).toBe(
        'Essa senha tem maiúscula só na primeira letra, o jeito mais fácil de adivinhar.',
      );
    });

    it('RF-01 / CA-20: sem aviso e sem sugestão, não há motivo', () => {
      expect(motivoDaForca(vazio)).toBeUndefined();
      expect(motivoDaForca({ warning: '', suggestions: [] })).toBeUndefined();
    });

    it('RF-01 / CA-20: chave fora da tabela, inclusive as de senha vazada da biblioteca, não dá motivo', () => {
      expect(motivoDaForca({ warning: 'pwned', suggestions: [] })).toBeUndefined();
      expect(motivoDaForca({ warning: null, suggestions: ['pwned'] })).toBeUndefined();
      expect(motivoDaForca({ warning: 'chaveDesconhecida', suggestions: [] })).toBeUndefined();
    });
  });

  describe('conferirConfirmacao', () => {
    it('RF-01 / CA-12: confirmação vazia devolve "Confirme a senha."', () => {
      expect(conferirConfirmacao('Tsugira#2026a', '')).toBe('Confirme a senha.');
    });

    it('RF-01 / CA-12: confirmação diferente devolve "As senhas ainda não são iguais."', () => {
      expect(conferirConfirmacao('Tsugira#2026a', 'Tsugira#2026b')).toBe('As senhas ainda não são iguais.');
    });

    it('RF-01 / CA-12: confirmação igual não tem erro', () => {
      expect(conferirConfirmacao('Tsugira#2026a', 'Tsugira#2026a')).toBeUndefined();
    });
  });

  describe('avisoDaConfirmacao', () => {
    it.each([
      ['', false],
      ['', true],
    ])('RF-01 / CA-12: confirmação vazia não tem aviso (conferida = %s)', (confirmacao, conferida) => {
      expect(avisoDaConfirmacao('Tsugira#2026a', confirmacao, conferida)).toBeUndefined();
    });

    it('RF-01 / CA-12: com o foco e menos caracteres que a senha, ainda não conferida, não tem aviso', () => {
      expect(avisoDaConfirmacao('Tsugira#2026a', 'Tsugira#2026', false)).toBeUndefined();
    });

    it('RF-01 / CA-12: conferida (a pessoa saiu do campo), menor e diferente mostra "As senhas ainda não são iguais."', () => {
      expect(avisoDaConfirmacao('Tsugira#2026a', 'Tsugira#2026', true)).toBe('As senhas ainda não são iguais.');
    });

    it('RF-01 / CA-12: do mesmo tamanho da senha e diferente mostra "As senhas ainda não são iguais.", mesmo sem ter saído do campo', () => {
      expect(avisoDaConfirmacao('Tsugira#2026a', 'Tsugira#2026b', false)).toBe('As senhas ainda não são iguais.');
    });

    it('RF-01 / CA-12: maior que a senha mostra "As senhas ainda não são iguais."', () => {
      expect(avisoDaConfirmacao('Tsugira#2026a', 'Tsugira#2026ab', false)).toBe('As senhas ainda não são iguais.');
    });

    it.each([false, true])('RF-01 / CA-12: iguais mostram "As senhas são iguais." (conferida = %s)', (conferida) => {
      expect(avisoDaConfirmacao('Tsugira#2026a', 'Tsugira#2026a', conferida)).toBe('As senhas são iguais.');
    });
  });
});
