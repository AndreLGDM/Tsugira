import apiClient from './apiClient';

export default {
  cadastrarCidadao: (dados) => apiClient.post('/api/usuarios', dados),
  buscarEu: () => apiClient.get('/api/usuarios/eu'),
  atualizarEu: (dados) => apiClient.put('/api/usuarios/eu', dados),
  alterarSenha: (dados) => apiClient.put('/api/usuarios/eu/senha', dados),
  excluirConta: (dados) => apiClient.post('/api/usuarios/eu/exclusao', dados),
  // RS-33: o termo da busca vai só no corpo; o caminho leva só a página (UC-31)
  listar: (filtros, page) => apiClient.post(`/api/usuarios/busca?page=${page}`, filtros),
  alterarSituacao: (id, dados) => apiClient.put(`/api/usuarios/${id}/situacao`, dados),
};
