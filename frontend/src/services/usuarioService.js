import apiClient from './apiClient';

export default {
  cadastrarCidadao: (dados) => apiClient.post('/api/usuarios', dados),
  buscarEu: () => apiClient.get('/api/usuarios/eu'),
  atualizarEu: (dados) => apiClient.put('/api/usuarios/eu', dados),
  alterarSenha: (dados) => apiClient.put('/api/usuarios/eu/senha', dados),
  excluirConta: (dados) => apiClient.post('/api/usuarios/eu/exclusao', dados),
  listar: (parametros) => apiClient.get('/api/usuarios', parametros),
  alterarSituacao: (id, dados) => apiClient.put(`/api/usuarios/${id}/situacao`, dados),
};
