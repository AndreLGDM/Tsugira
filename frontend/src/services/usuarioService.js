import apiClient from './apiClient';

export default {
  cadastrarCidadao: (dados) => apiClient.post('/api/usuarios', dados),
  buscarEu: () => apiClient.get('/api/usuarios/eu'),
};
