import apiClient from './apiClient';

// classes.md, "Frontend: páginas, serviços e chamadas": cada função faz uma chamada ao apiClient.
// RF-14 / CA-1, RS-50: a remoção leva o motivo no corpo (só o ADMIN), por isso é POST em /remocao e não DELETE.
export default {
  buscar: (parametros) => apiClient.get('/api/oportunidades', parametros),
  sugerirCidades: (termo) => apiClient.get('/api/oportunidades/cidades', { termo }),
  detalhar: (id) => apiClient.get(`/api/oportunidades/${id}`),
  criar: (dados) => apiClient.post('/api/oportunidades', dados),
  atualizar: (id, dados) => apiClient.put(`/api/oportunidades/${id}`, dados),
  remover: (id, dados) => apiClient.post(`/api/oportunidades/${id}/remocao`, dados),
};
