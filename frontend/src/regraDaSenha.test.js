import {
  DICA_DA_SENHA,
  avisoDeCaractere,
  validarSenha,
  itensDaRegra,
  textoDaForca,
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
  it('RF-01 / CA-9: a dica é exatamente "Mínimo de 8 caracteres, com letra maiúscula, letra minúscula, número e símbolo."', () => {
    expect(DICA_DA_SENHA).toBe('Mínimo de 8 caracteres, com letra maiúscula, letra minúscula, número e símbolo.');
    expect(DICA_DA_SENHA).not.toMatch(/72/);
  });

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
    // ordem: 8 caracteres, maiúscula, minúscula, número, símbolo, sem espaços ou acentos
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

    it('RF-01 / CA-9, CA-15: 73 caracteres contam como "Pelo menos 8 caracteres": o limite de 72 não aparece na lista', () => {
      expect(itensDaRegra(SENHA_72 + 'c')[0].atendido).toBe(true);
    });
  });

  it.each([
    [0, 'Força da senha: fraca'],
    [1, 'Força da senha: fraca'],
    [2, 'Força da senha: média'],
    [3, 'Força da senha: forte'],
    [4, 'Força da senha: forte'],
  ])('RF-01 / CA-18: a nota %i do medidor vira "%s"', (nota, texto) => {
    expect(textoDaForca(nota)).toBe(texto);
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
