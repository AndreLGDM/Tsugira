import apiClient from './apiClient';

export default {
  entrar: (credenciais) => apiClient.post('/api/auth/login', credenciais),
  sair: () => apiClient.post('/api/auth/logout'),
  consultarVazamento: (dados) => apiClient.post('/api/auth/senha/vazamento', dados), // RS-47: dados = { senha }
};
