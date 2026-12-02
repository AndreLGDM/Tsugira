import apiClient from './apiClient';

export default {
  entrar: (credenciais) => apiClient.post('/api/auth/login', credenciais),
  sair: () => apiClient.post('/api/auth/logout'),
};
