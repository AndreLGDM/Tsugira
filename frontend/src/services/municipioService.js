import apiClient from './apiClient';
import { UFS } from '../validarOrganizacao';

// classes.md, "O que a cidade pela lista do IBGE acrescentou": arquivo estático por UF, fora de /api (RS-57).
// Resolve só com lista não vazia de { codigo, nome }; nunca com lista vazia, para falha não parecer "cidade não encontrada".
const MSG_LISTA = 'A lista de cidades veio em formato inesperado.';
const valido = (lista) => Array.isArray(lista) && lista.length > 0 && lista.every((m) => m && Number.isInteger(m.codigo) && typeof m.nome === 'string' && m.nome);

export default {
  listarPorUf: async (uf) => {
    if (!UFS.includes(uf)) throw new Error(MSG_LISTA);
    const lista = await apiClient.get(`/municipios/${uf}.json`);
    if (!valido(lista)) throw new Error(MSG_LISTA);
    return lista;
  },
};
