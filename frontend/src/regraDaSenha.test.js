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
      ['straightRow', 'Evite letras seguidas no teclado, como qwerty.'],
      ['keyPattern', 'Evite padrões do teclado.'],
      ['simpleRepeat', 'Evite repetir o mesmo caractere, como aaa.'],
      ['extendedRepeat', 'Evite repetir grupos de caracteres, como abcabc.'],
      ['sequences', 'Evite sequências e datas.'],
      ['recentYears', 'Evite sequências e datas.'],
      ['dates', 'Evite sequências e datas.'],
      ['topTen', 'Essa senha é muito comum.'],
      ['topHundred', 'Essa senha é muito comum.'],
      ['common', 'Essa senha é muito comum.'],
      ['similarToCommon', 'Essa senha é parecida com uma senha muito comum.'],
      ['wordByItself', 'Uma palavra sozinha é fácil de adivinhar.'],
      ['namesByThemselves', 'Nomes e sobrenomes sozinhos são fáceis de adivinhar.'],
      ['commonNames', 'Nomes e sobrenomes comuns são fáceis de adivinhar.'],
      ['userInputs', 'Não use seu nome nem seu e-mail na senha.'],
    ])('RF-01 / CA-20: o aviso "%s" vira "%s"', (chave, texto) => {
      expect(motivoDaForca({ warning: chave, suggestions: [] })).toBe(texto);
    });

    it.each([
      ['l33t', 'Evite trocas previsíveis, como @ no lugar de a.'],
      ['reverseWords', 'Evite palavras comuns escritas de trás para frente.'],
      ['allUppercase', 'Use só algumas letras maiúsculas, não todas.'],
      ['capitalization', 'Use letras maiúsculas também fora do começo.'],
      ['dates', 'Evite datas e anos ligados a você.'],
      ['recentYears', 'Evite anos recentes.'],
      ['associatedYears', 'Evite anos ligados a você.'],
      ['sequences', 'Evite sequências, como abc ou 123.'],
      ['repeated', 'Evite repetir palavras e caracteres.'],
      ['longerKeyboardPattern', 'Evite padrões do teclado.'],
      ['anotherWord', 'Acrescente mais palavras pouco comuns.'],
      ['useWords', 'Use várias palavras, sem formar uma frase conhecida.'],
      ['noNeed', 'Uma senha mais longa fica mais forte.'],
    ])('RF-01 / CA-20: sem aviso, a sugestão "%s" vira "%s"', (chave, texto) => {
      expect(motivoDaForca({ warning: null, suggestions: [chave] })).toBe(texto);
    });

    it('RF-01 / CA-20: com aviso e sugestões, vale o aviso', () => {
      expect(motivoDaForca({ warning: 'topTen', suggestions: ['capitalization', 'anotherWord'] })).toBe('Essa senha é muito comum.');
    });

    it('RF-01 / CA-20: sem aviso, vale a primeira sugestão', () => {
      expect(motivoDaForca({ warning: null, suggestions: ['capitalization', 'anotherWord'] })).toBe(
        'Use letras maiúsculas também fora do começo.',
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
