// Texto único da falha de rede: o apiClient e o SessaoProvider mostram a mesma frase.
export const MSG_REDE = 'Não foi possível conectar. Verifique sua internet e tente de novo.';
// RNF-10 / CA-8: a mesma frase em toda tela de dados que falha ao carregar.
export const MSG_CARREGAR_FALHOU = 'Não foi possível carregar. Verifique sua conexão e tente de novo.';
// RF-09 / CA-16, RF-11 / CA-16: falha de rede, 5xx ou 20 s sem resposta (status 0): não se sabe se o servidor gravou.
// RF-01 / CA-24: o cadastro sem resposta confirmada; a página mostra este texto num aviso de alerta, com o link "Entrar" (sem levar o e-mail).
export const SEM_CONFIRMACAO_DA_CONTA = 'Não sabemos se a conta foi criada. Tente entrar com este e-mail antes de enviar de novo.';
export const semConfirmacao = (erro) => erro.status === 0 || erro.status >= 500;
