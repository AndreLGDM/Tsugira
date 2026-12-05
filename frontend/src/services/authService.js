import apiClient from './apiClient';

export default {
  entrar: (credenciais) => apiClient.post('/api/auth/login', credenciais),
  sair: () => apiClient.post('/api/auth/logout'),
  consultarVazamento: (dados) => apiClient.post('/api/auth/senha/vazamento', dados), // RS-47: dados = { senha }
  pedirRedefinicao: (dados) => apiClient.post('/api/auth/senha/pedido', dados), // UC-36: dados = { email }
  redefinirSenha: (dados) => apiClient.post('/api/auth/senha/redefinicao', dados), // UC-37: dados = { token, senha }
};
