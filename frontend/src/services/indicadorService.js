import apiClient from './apiClient';

export default {
  consultar: () => apiClient.get('/api/indicadores'),
};
