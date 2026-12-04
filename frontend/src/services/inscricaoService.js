import apiClient from './apiClient';

// classes.md, "Frontend da fatia 5": cada função faz uma chamada ao apiClient (UC-19 a UC-24, endpoints 26 a 31).
export default {
  criar: (dados) => apiClient.post('/api/inscricoes', dados),
  listarMinhas: (parametros) => apiClient.get('/api/inscricoes/minhas', parametros),
  atualizarMensagem: (id, dados) => apiClient.put(`/api/inscricoes/${id}`, dados),
  cancelar: (id) => apiClient.delete(`/api/inscricoes/${id}`),
  listarPorOportunidade: (parametros) => apiClient.get('/api/inscricoes', parametros),
  alterarStatus: (id, dados) => apiClient.put(`/api/inscricoes/${id}/status`, dados),
};
