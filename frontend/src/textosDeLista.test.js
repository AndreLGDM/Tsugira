import {
  MODALIDADE,
  MOTIVO_DENUNCIA,
  PERFIL,
  PUBLICO_PRIORITARIO,
  SITUACAO_DENUNCIA,
  SITUACAO_USUARIO,
  STATUS_INSCRICAO,
  STATUS_ORGANIZACAO,
} from './textosDeLista';

// RNF-10 / CA-6: cada código de lista fixa tem o texto de tela da tabela do requisito, na ordem da tabela.
// A API continua com os códigos; a tela lê, por exemplo, PERFIL[usuario.perfil].
describe('textosDeLista', () => {
  it.each([
    [
      'PUBLICO_PRIORITARIO',
      PUBLICO_PRIORITARIO,
      [
        ['GERAL', 'Público geral'],
        ['MULHERES', 'Mulheres'],
        ['PESSOAS_50_MAIS', 'Pessoas com 50 anos ou mais'],
        ['MIGRANTES', 'Pessoas migrantes'],
        ['DESEMPREGADOS', 'Pessoas desempregadas'],
        ['BAIXA_RENDA', 'Pessoas de baixa renda'],
        ['MORADORES_DE_PERIFERIA', 'Moradores de periferia'],
      ],
    ],
    [
      'MODALIDADE',
      MODALIDADE,
      [
        ['PRESENCIAL', 'Presencial'],
        ['ONLINE', 'Online'],
        ['HIBRIDA', 'Híbrida'],
      ],
    ],
    [
      'STATUS_ORGANIZACAO',
      STATUS_ORGANIZACAO,
      [
        ['PENDENTE', 'Pendente'],
        ['APROVADA', 'Aprovada'],
        ['REJEITADA', 'Rejeitada'],
      ],
    ],
    [
      'STATUS_INSCRICAO',
      STATUS_INSCRICAO,
      [
        ['PENDENTE', 'Pendente'],
        ['ACEITA', 'Aceita'],
        ['RECUSADA', 'Recusada'],
      ],
    ],
    [
      'PERFIL',
      PERFIL,
      [
        ['CIDADAO', 'Cidadão'],
        ['ORGANIZACAO', 'Organização'],
        ['ADMIN', 'Administrador'],
      ],
    ],
    [
      'SITUACAO_USUARIO',
      SITUACAO_USUARIO,
      [
        ['true', 'Ativo'],
        ['false', 'Inativo'],
      ],
    ],
    [
      'MOTIVO_DENUNCIA',
      MOTIVO_DENUNCIA,
      [
        ['PEDE_PAGAMENTO', 'Pede pagamento'],
        ['PARECE_GOLPE', 'Parece golpe'],
        ['INFORMACAO_FALSA', 'Informação falsa'],
        ['OUTRO', 'Outro'],
      ],
    ],
    [
      'SITUACAO_DENUNCIA',
      SITUACAO_DENUNCIA,
      [
        ['PENDENTE', 'Pendente'],
        ['ARQUIVADA', 'Arquivada'],
        ['RETIRADA', 'Oportunidade retirada do ar'],
      ],
    ],
  ])('RNF-10 / CA-6: %s tem exatamente os códigos da tabela, com os textos de tela, nesta ordem', (_nome, constante, pares) => {
    expect(Object.entries(constante)).toEqual(pares);
  });

  it('RNF-10 / CA-6: a situação do usuário é lida pelo booleano ativo da API', () => {
    expect(SITUACAO_USUARIO[true]).toBe('Ativo');
    expect(SITUACAO_USUARIO[false]).toBe('Inativo');
  });
});
