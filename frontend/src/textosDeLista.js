// RNF-10 / CA-6: a API fala em códigos; a tela mostra estes textos (ex.: PERFIL[usuario.perfil]).
export const PUBLICO_PRIORITARIO = {
  GERAL: 'Público geral',
  MULHERES: 'Mulheres',
  PESSOAS_50_MAIS: 'Pessoas com 50 anos ou mais',
  MIGRANTES: 'Pessoas migrantes',
  DESEMPREGADOS: 'Pessoas desempregadas',
  BAIXA_RENDA: 'Pessoas de baixa renda',
  MORADORES_DE_PERIFERIA: 'Pessoas moradoras de periferia',
};

// RF-07 / CA-9, RF-12 / CA-7: o aviso do dado antigo, em um lugar só (junto do campo, no cartão e na análise do ADMIN)
export const AVISO_DE_CIDADE = 'Cidade fora da lista do IBGE.';
// RF-13 / CA-13: a dica da edição diz o que fazer; com a trava (inscrição aceita), vem o motivo e depois o caminho, o mesmo do caso da Ajuda (RF-32)
export const DICA_CIDADE_FORA_DA_LISTA = `${AVISO_DE_CIDADE} Escolha a cidade na lista para atualizar.`;
export const CAMINHO_DA_TRAVA = 'Para mudar, remova a oportunidade em Minhas oportunidades e publique outra com os dados certos.';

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

// RF-08 / CA-17, CA-19: a ordem é a das caixas da janela de aprovação e a das conferências no histórico.
export const CONFERENCIA_APROVACAO = {
  SITE_OU_REDE_SOCIAL: 'Site ou rede social conferido',
  CONTATO: 'Contato confirmado',
  DESCRICAO_COMPATIVEL: 'Descrição compatível com as categorias do Tsugira',
  NAO_SE_APRESENTA_COMO_ORGAO_PUBLICO: 'Não se apresenta como órgão público',
  CNPJ_CONFERIDO: 'CNPJ conferido na Receita: ativo e com nome compatível', // RS-52: só para organização com CNPJ
};
