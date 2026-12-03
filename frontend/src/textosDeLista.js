// RNF-10 / CA-6: a API fala em códigos; a tela mostra estes textos (ex.: PERFIL[usuario.perfil]).
export const PUBLICO_PRIORITARIO = {
  GERAL: 'Público geral',
  MULHERES: 'Mulheres',
  PESSOAS_50_MAIS: 'Pessoas com 50 anos ou mais',
  MIGRANTES: 'Pessoas migrantes',
  DESEMPREGADOS: 'Pessoas desempregadas',
  BAIXA_RENDA: 'Pessoas de baixa renda',
  MORADORES_DE_PERIFERIA: 'Moradores de periferia',
};

export const MODALIDADE = { PRESENCIAL: 'Presencial', ONLINE: 'Online', HIBRIDA: 'Híbrida' };

export const STATUS_ORGANIZACAO = { PENDENTE: 'Pendente', APROVADA: 'Aprovada', REJEITADA: 'Rejeitada' };

export const STATUS_INSCRICAO = { PENDENTE: 'Pendente', ACEITA: 'Aceita', RECUSADA: 'Recusada' };

export const PERFIL = { CIDADAO: 'Cidadão', ORGANIZACAO: 'Organização', ADMIN: 'Administrador' };

// A API devolve o booleano `ativo`; a chave vira "true" ou "false".
export const SITUACAO_USUARIO = { true: 'Ativo', false: 'Inativo' };

export const MOTIVO_DENUNCIA = {
  PEDE_PAGAMENTO: 'Pede pagamento',
  PARECE_GOLPE: 'Parece golpe',
  INFORMACAO_FALSA: 'Informação falsa',
  OUTRO: 'Outro',
};

export const SITUACAO_DENUNCIA = { PENDENTE: 'Pendente', ARQUIVADA: 'Arquivada', RETIRADA: 'Oportunidade retirada do ar' };
