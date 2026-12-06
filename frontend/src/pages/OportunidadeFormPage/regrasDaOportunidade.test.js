import { validarOportunidade } from './regrasDaOportunidade';

// classes.md, "O que a cidade pela lista do IBGE acrescentou": validarOportunidade(valores, hoje, modo) perde a regra dos caracteres da
// cidade, e a cidade vazia só é erro fora da modalidade ONLINE. Quem diz se a cidade é da lista é o CampoDeCidade (naLista) e o servidor.
const HOJE = new Date(2026, 11, 1, 10, 0);
const VALIDOS = {
  titulo: 'Curso gratuito de informática básica',
  descricao: 'Aulas de computador para quem nunca usou, com apostila gratuita.',
  categoriaId: '4',
  publicoPrioritario: 'PESSOAS_50_MAIS',
  modalidade: 'PRESENCIAL',
  cidade: 'Recife',
  uf: 'PE',
  local: 'Rua da Aurora, 100 — Boa Vista',
  prazo: { dia: '31', mes: '12', ano: '2026' },
  inicio: { dia: '05', mes: '01', ano: '2027', hora: '14', minuto: '00' },
  vagas: '30',
  link: '',
};
const CARACTERES = 'O nome da cidade só pode ter letras, espaço, hífen e apóstrofo. Apague números e outros símbolos.';

describe('validarOportunidade, cidade (RF-11 / CA-11, CA-19)', () => {
  it('RF-11 / CA-19: com a modalidade ONLINE, a cidade vazia (ou só com espaços) não é erro, e a UF continua obrigatória', () => {
    expect(validarOportunidade({ ...VALIDOS, modalidade: 'ONLINE', cidade: '' }, HOJE, 'criar')).toEqual({});
    expect(validarOportunidade({ ...VALIDOS, modalidade: 'ONLINE', cidade: '   ' }, HOJE, 'criar')).toEqual({});
    expect(validarOportunidade({ ...VALIDOS, modalidade: 'ONLINE', cidade: '', uf: '' }, HOJE, 'criar')).toHaveProperty('uf');
  });

  it.each(['PRESENCIAL', 'HIBRIDA'])('RF-11 / CA-19, RS-17: com a modalidade %s, a cidade vazia é "Informe a cidade."', (modalidade) => {
    expect(validarOportunidade({ ...VALIDOS, modalidade, cidade: '' }, HOJE, 'criar').cidade).toBe('Informe a cidade.');
    expect(validarOportunidade({ ...VALIDOS, modalidade, cidade: '​ ' }, HOJE, 'editar').cidade).toBe('Informe a cidade.');
  });

  it.each(['Recife 2', '81 99999-0000', 'PIX: Recife'])(
    'RF-11 / CA-11: a regra dos caracteres sai da tela: "%s" não recebe a mensagem antiga (quem recusa é a lista e o servidor)',
    (cidade) => {
      const erros = validarOportunidade({ ...VALIDOS, cidade }, HOJE, 'criar');

      expect(Object.values(erros)).not.toContain(CARACTERES);
      expect(erros).not.toHaveProperty('cidade');
    },
  );
});
