import apiClient from './apiClient';

// classes.md, "Frontend: páginas, serviços e chamadas": cada função faz uma chamada ao apiClient.
// RF-09 / CA-6: a remoção leva o motivo no corpo, por isso é POST em /remocao e não DELETE.
export default {
  listar: () => apiClient.get('/api/categorias'),
  criar: (dados) => apiClient.post('/api/categorias', dados),
  atualizar: (id, dados) => apiClient.put(`/api/categorias/${id}`, dados),
  remover: (id, dados) => apiClient.post(`/api/categorias/${id}/remocao`, dados),
};
