import apiClient from './apiClient';

// classes.md, "Frontend: páginas, serviços e chamadas": cada função faz uma chamada ao apiClient.
export default {
  cadastrar: (dados) => apiClient.post('/api/organizacoes', dados),
  buscarMinha: () => apiClient.get('/api/organizacoes/minha'),
  atualizarMinha: (dados) => apiClient.put('/api/organizacoes/minha', dados),
  listar: (parametros) => apiClient.get('/api/organizacoes', parametros),
  listarMinhasOportunidades: (parametros) => apiClient.get('/api/organizacoes/minha/oportunidades', parametros),
  aprovar: (id, dados) => apiClient.post(`/api/organizacoes/${id}/aprovacao`, dados),
  rejeitar: (id, dados) => apiClient.post(`/api/organizacoes/${id}/rejeicao`, dados),
  listarDecisoes: (id) => apiClient.get(`/api/organizacoes/${id}/decisoes`),
  consultarAnalise: (id) => apiClient.get(`/api/organizacoes/${id}/analise`),
};
