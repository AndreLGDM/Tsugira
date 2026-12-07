import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RouterProvider, createMemoryRouter, useLocation } from 'react-router';

const authService = vi.hoisted(() => ({ entrar: vi.fn(), sair: vi.fn(), pedirRedefinicao: vi.fn(), redefinirSenha: vi.fn(), consultarVazamento: vi.fn() }));
vi.mock('../../services/authService', () => ({ default: authService, ...authService }));
// UC-37: depois do 200, a página chama esquecer() do SessaoProvider (a resposta já apagou o cookie)
const sessao = vi.hoisted(() => ({
  usuario: null,
  carregando: false,
  temRascunho: false,
  guardarRascunho: vi.fn(),
  retomarRascunho: vi.fn(() => null),
  formularioAlterado: false,
  marcarFormularioAlterado: vi.fn(),
  sair: vi.fn(),
  esquecer: vi.fn(),
}));
vi.mock('../../SessaoProvider', () => ({ default: ({ children }) => children, useSessao: () => sessao }));
// o medidor de força é simulado como no cadastro: guarda as chamadas para o teste ver os dados pessoais recebidos
const medidor = vi.hoisted(() => ({ chamadas: [] }));
vi.mock('@zxcvbn-ts/core', () => ({
  ZxcvbnFactory: class {
    check(senha, dadosPessoais = []) {
      medidor.chamadas.push([senha, dadosPessoais]);
      return { score: 0, feedback: { warning: null, suggestions: [] }, sequence: [] };
    }
  },
}));
vi.mock('@zxcvbn-ts/language-common', () => ({ adjacencyGraphs: {}, dictionary: {} }));
vi.mock('@zxcvbn-ts/language-en', () => ({ dictionary: {}, translations: {} }));
vi.mock('@zxcvbn-ts/language-pt-br', () => ({ dictionary: {}, translations: {} }));

import NovaSenhaPage from './NovaSenhaPage';

// 43 caracteres de Base64 para URL, como o token do RS-42 (fictício)
const TOKEN = 'k3Jx9Qw2-Lm7Tz5_'.repeat(3).slice(0, 43);
const TITULO = 'Criar nova senha';
const SEM_TOKEN = 'Abra de novo o link que enviamos para o seu e-mail ou peça um novo.';
const LINK_VENCIDO = 'Este link não vale mais. Peça um novo.';
const SEM_CONFIRMACAO = 'Não sabemos se a senha foi alterada. Tente entrar com a nova senha. Se não der certo, peça um novo link.';
const SENHA_ALTERADA = 'Senha alterada. Entre com a nova senha.';
const IGUAL_ANTERIOR = 'A nova senha é igual à anterior. Você pode mantê-la, mas é mais seguro escolher outra.';
const AINDA_DIFERENTES = 'As senhas ainda não são iguais.';
const IGUAIS = 'As senhas são iguais.';
const COMPOSICAO = 'A senha deve ter pelo menos uma letra maiúscula, uma minúscula, um número e um símbolo.';
const MAXIMO = 'A senha pode ter até 72 caracteres.';
const AVISO_COLAR = 'Digite a senha de novo para confirmar.';
const AVISO_VAZADA = 'Esta senha já apareceu em vazamentos de dados. Recomendamos escolher outra.';
const DICA_ANTIGA = 'Mínimo de 8 caracteres, com letra maiúscula, letra minúscula, número e símbolo.';
const ITENS = ['Pelo menos 8 caracteres', 'Uma letra maiúscula', 'Uma letra minúscula', 'Um número', 'Um símbolo', 'Só letras sem acento, números e símbolos, sem espaços'];
const SENHA_73 = 'Aa1!' + 'b'.repeat(69);

const erroApi = (status, mensagem, campos) => Object.assign(new Error(mensagem), { status, mensagem, campos });
const textoCompleto = (texto) => (_conteudo, elemento) =>
  elemento.textContent.replace(/\s+/g, ' ').trim() === texto &&
  ![...elemento.children].some((filho) => filho.textContent.replace(/\s+/g, ' ').trim() === texto);

const campo = {
  senha: () => screen.getByLabelText(/^Nova senha/),
  confirmacao: () => screen.getByLabelText(/^Confirmar nova senha/),
  salvar: () => screen.getByRole('button', { name: 'Salvar nova senha' }),
};

// a tela de login de mentira mostra o estado que a NovaSenhaPage manda (RF-29 / CA-4, CA-12)
function TelaDeLogin() {
  const { state } = useLocation();
  return (
    <>
      <h1>Tela de login</h1>
      <pre aria-label="Estado da navegação">{JSON.stringify(state ?? null)}</pre>
    </>
  );
}

let roteador;
function renderizar(entrada = `/nova-senha#token=${TOKEN}`) {
  roteador = createMemoryRouter(
    [
      { path: '/nova-senha', element: <NovaSenhaPage /> },
      { path: '/entrar', element: <TelaDeLogin /> },
      { path: '/esqueci-minha-senha', element: <h1>Tela Esqueci minha senha</h1> },
    ],
    { initialEntries: [entrada] },
  );
  return render(<RouterProvider router={roteador} />);
}
const local = () => roteador.state.location;
const estadoDoLogin = () => JSON.parse(screen.getByLabelText('Estado da navegação').textContent);

async function preencher(user, senha = 'Travessia#2027', confirmacao = senha) {
  await user.type(campo.senha(), senha);
  await user.type(campo.confirmacao(), confirmacao);
}

function adiada() {
  let resolve;
  let reject;
  const promise = new Promise((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

beforeEach(() => {
  vi.resetAllMocks();
  medidor.chamadas = [];
  authService.consultarVazamento.mockResolvedValue({ vazada: false });
});

describe('NovaSenhaPage', () => {
  it('RF-29 / CA-4, RS-41, RS-37: ao abrir, tira o token da barra de endereço, trocando a entrada do histórico, e não chama a API', async () => {
    renderizar();

    await screen.findByRole('heading', { level: 1, name: TITULO });
    await waitFor(() => expect(local().hash).toBe(''));
    expect(local().pathname).toBe('/nova-senha');
    expect(roteador.state.historyAction).toBe('REPLACE');
    expect(authService.redefinirSenha).not.toHaveBeenCalled();
    expect(authService.pedirRedefinicao).not.toHaveBeenCalled();
  });

  it('RF-29 / CA-10, RNF-10 / CA-7, CA-14: com token, mostra "Criar nova senha", os dois campos, "Salvar nova senha" e "Voltar para entrar", sem "Cancelar"', async () => {
    renderizar();

    expect(await screen.findByRole('heading', { level: 1, name: TITULO })).toBeInTheDocument();
    expect(campo.senha()).toHaveAttribute('type', 'password');
    expect(campo.senha()).toHaveAttribute('autocomplete', 'new-password');
    expect(campo.confirmacao()).toHaveAttribute('type', 'password');
    expect(campo.confirmacao()).toHaveAttribute('autocomplete', 'new-password');
    expect(campo.salvar()).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Voltar para entrar' })).toHaveAttribute('href', '/entrar');
    expect(screen.queryByRole('button', { name: 'Cancelar' })).not.toBeInTheDocument();
    expect(document.title).toBe('Criar nova senha · Tsugira');
  });

  it('RF-29 / CA-10: "Voltar para entrar" leva ao login sem chamar a API e sem gastar o link', async () => {
    const user = userEvent.setup();
    renderizar();

    await user.type(await screen.findByLabelText(/^Nova senha/), 'Travessia#2027');
    await user.click(screen.getByRole('link', { name: 'Voltar para entrar' }));

    expect(await screen.findByRole('heading', { name: 'Tela de login' })).toBeInTheDocument();
    expect(authService.redefinirSenha).not.toHaveBeenCalled();
    // sem a janela "Sair sem salvar?" (RNF-10 / CA-7)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('RF-29 / CA-10: aberta sem token no endereço, mostra a orientação com o link "Esqueci minha senha", sem os campos e sem chamar a API', async () => {
    renderizar('/nova-senha');

    expect(await screen.findByText(textoCompleto(SEM_TOKEN))).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Esqueci minha senha' })).toHaveAttribute('href', '/esqueci-minha-senha');
    expect(screen.queryByLabelText(/^Nova senha/)).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Salvar nova senha' })).not.toBeInTheDocument();
    expect(authService.redefinirSenha).not.toHaveBeenCalled();
  });

  it('RF-29 / CA-10, CA-11, RF-05 / CA-7: "Nova senha" não tem dica em texto e tem a lista de regras do cadastro desde o início', async () => {
    renderizar();

    await screen.findByLabelText(/^Nova senha/);
    expect(document.body.textContent).not.toContain(DICA_ANTIGA);
    for (const item of ITENS) expect(screen.getAllByText(item, { exact: false }).length).toBeGreaterThan(0);
  });

  it('RF-29 / CA-11: o medidor de força não recebe nome nem e-mail (a tela não tem dados pessoais)', async () => {
    const user = userEvent.setup();
    renderizar();
    await act(() => vi.dynamicImportSettled());

    await user.type(campo.senha(), 'Travessia#2027');

    await waitFor(() => expect(medidor.chamadas.length).toBeGreaterThan(0));
    medidor.chamadas.forEach(([, dadosPessoais]) => expect(dadosPessoais).toEqual([]));
  });

  it('RF-29 / CA-11, RF-01 / CA-9: com 73 caracteres em "Nova senha", mostra na hora "A senha pode ter até 72 caracteres.", sem cortar', async () => {
    const user = userEvent.setup();
    renderizar();

    await user.click(await screen.findByLabelText(/^Nova senha/));
    await user.paste(SENHA_73);

    expect(screen.getByText(MAXIMO)).toBeInTheDocument();
    expect(campo.senha()).toHaveValue(SENHA_73);
  });

  it('RF-29 / CA-6, RF-01 / CA-12: com senhas diferentes, mostra "As senhas ainda não são iguais." e, ao enviar, não chama a API', async () => {
    const user = userEvent.setup();
    renderizar();

    await screen.findByLabelText(/^Nova senha/);
    await preencher(user, 'Travessia#2027', 'Travessia#2028');
    await user.tab();

    expect(await screen.findByText(AINDA_DIFERENTES)).toBeInTheDocument();
    await user.click(campo.salvar());
    expect(authService.redefinirSenha).not.toHaveBeenCalled();
  });

  it('RF-29 / CA-6: com as duas iguais, mostra "As senhas são iguais."', async () => {
    const user = userEvent.setup();
    renderizar();

    await screen.findByLabelText(/^Nova senha/);
    await preencher(user);

    expect(await screen.findByText(IGUAIS)).toBeInTheDocument();
  });

  it('RF-29 / CA-11, RS-17: com Travessia2027 nos dois campos, mostra a regra de composição junto de "Nova senha" e não chama a API', async () => {
    const user = userEvent.setup();
    renderizar();

    await screen.findByLabelText(/^Nova senha/);
    await preencher(user, 'Travessia2027');
    await user.click(campo.salvar());

    await waitFor(() => expect(campo.senha()).toHaveAccessibleDescription(expect.stringContaining(COMPOSICAO)));
    expect(authService.redefinirSenha).not.toHaveBeenCalled();
  });

  it('RNF-09 / CA-5, RS-46: colar funciona em "Nova senha" e é bloqueado em "Confirmar nova senha", com o aviso', async () => {
    const user = userEvent.setup();
    renderizar();

    await user.click(await screen.findByLabelText(/^Nova senha/));
    await user.paste('Travessia#2027');
    expect(campo.senha()).toHaveValue('Travessia#2027');

    await user.click(campo.confirmacao());
    await user.paste('Travessia#2027');
    expect(campo.confirmacao()).toHaveValue('');
    expect(screen.getByText(AVISO_COLAR)).toBeInTheDocument();
  });

  it('RNF-09 / CA-5, RS-46: os dois campos não deixam copiar nem recortar', async () => {
    renderizar();

    for (const elemento of [await screen.findByLabelText(/^Nova senha/), campo.confirmacao()]) {
      fireEvent.change(elemento, { target: { value: 'Travessia#2027' } });
      expect(fireEvent.copy(elemento)).toBe(false);
      expect(fireEvent.cut(elemento)).toBe(false);
      expect(elemento).toHaveValue('Travessia#2027');
    }
  });

  it('RF-29 / CA-4, RS-41, RS-40: com o 200, envia o token só no corpo, esquece a sessão e vai ao login com "Senha alterada. Entre com a nova senha."', async () => {
    authService.redefinirSenha.mockResolvedValue({ senhaIgualAnterior: false });
    const user = userEvent.setup();
    renderizar();

    await screen.findByLabelText(/^Nova senha/);
    await preencher(user);
    await user.click(campo.salvar());

    expect(await screen.findByRole('heading', { name: 'Tela de login' })).toBeInTheDocument();
    expect(authService.redefinirSenha).toHaveBeenCalledOnce();
    // "Confirmar nova senha" é conferência da tela (P-17): só o token e a senha vão para a API
    expect(authService.redefinirSenha.mock.calls[0][0]).toEqual({ token: TOKEN, senha: 'Travessia#2027' });
    expect(sessao.esquecer).toHaveBeenCalledOnce();
    expect(sessao.sair).not.toHaveBeenCalled();
    expect(estadoDoLogin()).toEqual(expect.objectContaining({ mensagem: SENHA_ALTERADA }));
    expect(estadoDoLogin().aviso).toBeUndefined();
    expect(local().pathname + local().search + local().hash).toBe('/entrar');
  });

  it('RF-29 / CA-12, RS-47: com senhaIgualAnterior verdadeiro, o login recebe também state.aviso', async () => {
    authService.redefinirSenha.mockResolvedValue({ senhaIgualAnterior: true });
    const user = userEvent.setup();
    renderizar();

    await screen.findByLabelText(/^Nova senha/);
    await preencher(user, 'Tsugira#2026a');
    await user.click(campo.salvar());

    await screen.findByRole('heading', { name: 'Tela de login' });
    expect(estadoDoLogin()).toEqual(expect.objectContaining({ mensagem: SENHA_ALTERADA, aviso: IGUAL_ANTERIOR }));
  });

  it('RF-29 / CA-5, CA-13: com o 400 do link, os campos e o botão dão lugar ao aviso com o link "Esqueci minha senha", que recebe o foco', async () => {
    authService.redefinirSenha.mockRejectedValue(erroApi(400, LINK_VENCIDO, { token: LINK_VENCIDO }));
    const user = userEvent.setup();
    renderizar();

    await screen.findByLabelText(/^Nova senha/);
    await preencher(user);
    await user.click(campo.salvar());

    const aviso = await screen.findByRole('alert');
    expect(aviso).toHaveTextContent(LINK_VENCIDO);
    expect(within(aviso).getByRole('link', { name: 'Esqueci minha senha' })).toHaveAttribute('href', '/esqueci-minha-senha');
    await waitFor(() => expect(aviso).toHaveFocus());
    expect(screen.queryByLabelText(/^Nova senha/)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/^Confirmar nova senha/)).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Salvar nova senha' })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Voltar para entrar' })).toBeInTheDocument();
    expect(sessao.esquecer).not.toHaveBeenCalled();
  });

  it('RF-29 / CA-13, CA-6: o 400 da senha fora da regra não troca os campos: a mensagem fica junto de "Nova senha"', async () => {
    authService.redefinirSenha.mockRejectedValue(erroApi(400, 'Dados inválidos.', { senha: COMPOSICAO }));
    const user = userEvent.setup();
    renderizar();

    await screen.findByLabelText(/^Nova senha/);
    await preencher(user);
    await user.click(campo.salvar());

    await waitFor(() => expect(campo.senha()).toHaveAccessibleDescription(expect.stringContaining(COMPOSICAO)));
    expect(campo.salvar()).toBeInTheDocument();
    expect(screen.queryByText(LINK_VENCIDO)).not.toBeInTheDocument();
  });

  it.each([
    ['falha de rede', 0],
    ['20 s sem resposta', 0],
    ['resposta 500', 500],
  ])('RF-29 / CA-14, RNF-10 / CA-16: com %s, mostra o aviso de resultado desconhecido junto do botão, com o foco, e esvazia as senhas', async (_caso, status) => {
    authService.redefinirSenha.mockRejectedValue(erroApi(status, 'Não foi possível conectar. Verifique sua internet e tente de novo.'));
    const user = userEvent.setup();
    renderizar();

    await screen.findByLabelText(/^Nova senha/);
    await preencher(user);
    await user.click(campo.salvar());

    const aviso = await screen.findByText(textoCompleto(SEM_CONFIRMACAO));
    const caixa = aviso.closest('[role="alert"]') ?? aviso;
    expect(within(caixa).getByRole('link', { name: 'entrar' })).toHaveAttribute('href', '/entrar');
    expect(within(caixa).getByRole('link', { name: 'peça um novo link' })).toHaveAttribute('href', '/esqueci-minha-senha');
    await waitFor(() => expect(caixa).toHaveFocus());
    expect(campo.senha()).toHaveValue('');
    expect(campo.confirmacao()).toHaveValue('');
    // junto do botão: o aviso e "Salvar nova senha" no mesmo formulário
    expect(caixa.closest('form')).toContainElement(campo.salvar());
    expect(document.body.textContent).not.toContain('Não foi possível conectar.');
    expect(sessao.esquecer).not.toHaveBeenCalled();
  });

  // Fase 7 (RNF-10 / CA-23; classes.md, "O que a Fase 7 acrescentou"): o aviso passa de Alert tipo="erro" a tipo="alerta" (triângulo,
  // data-icone="alerta" no svg do IconeDoAviso); o texto e o foco não mudam
  it('RNF-10 / CA-23: o aviso "Não sabemos se a senha foi alterada." é do tipo alerta, com role alert e o ícone de alerta', async () => {
    authService.redefinirSenha.mockRejectedValue(erroApi(0, 'Não foi possível conectar. Verifique sua internet e tente de novo.'));
    const user = userEvent.setup();
    renderizar();

    await screen.findByLabelText(/^Nova senha/);
    await preencher(user);
    await user.click(campo.salvar());

    const aviso = await screen.findByText(textoCompleto(SEM_CONFIRMACAO));
    const caixa = aviso.closest('[role="alert"]');
    expect(caixa).not.toBeNull();
    expect(caixa.querySelector('svg[aria-hidden="true"]')).toHaveAttribute('data-icone', 'alerta');
  });

  // ADR-040: a redefinição não tem mais 429; se um chegar, é uma falha como outra, sem bloqueio nem texto próprio
  it('RF-29 / CA-8 removido: a tela não trata 429', async () => {
    const MENSAGEM_DA_API = 'Muitas tentativas. Aguarde 15 minutos e tente de novo.';
    authService.redefinirSenha.mockRejectedValue(erroApi(429, MENSAGEM_DA_API));
    const user = userEvent.setup();
    renderizar();

    await screen.findByLabelText(/^Nova senha/);
    await preencher(user);
    await user.click(campo.salvar());

    expect(await screen.findByRole('alert')).toHaveTextContent(MENSAGEM_DA_API);
    expect(screen.queryByText(LINK_VENCIDO)).not.toBeInTheDocument();
    expect(screen.queryByText(textoCompleto(SEM_CONFIRMACAO))).not.toBeInTheDocument();
    expect(campo.senha()).toHaveValue('Travessia#2027');
    expect(campo.salvar()).toBeEnabled();
    expect(sessao.esquecer).not.toHaveBeenCalled();
  });

  it('RS-41, RS-07, RS-33: o token não vai para localStorage, sessionStorage, console nem endereço', async () => {
    const setItem = vi.spyOn(Storage.prototype, 'setItem');
    const metodos = ['log', 'info', 'warn', 'error', 'debug'];
    const espioes = metodos.map((metodo) => vi.spyOn(console, metodo));
    authService.redefinirSenha.mockResolvedValue({ senhaIgualAnterior: false });
    const user = userEvent.setup();
    try {
      renderizar();
      await screen.findByLabelText(/^Nova senha/);
      await waitFor(() => expect(local().hash).toBe(''));
      await preencher(user);
      await user.click(campo.salvar());
      await screen.findByRole('heading', { name: 'Tela de login' });

      expect(setItem).not.toHaveBeenCalled();
      expect(localStorage.length).toBe(0);
      expect(sessionStorage.length).toBe(0);
      espioes.forEach((espiao) => expect(espiao).not.toHaveBeenCalled());
      expect(JSON.stringify(roteador.state.location)).not.toContain(TOKEN);
    } finally {
      espioes.forEach((espiao) => espiao.mockRestore());
      setItem.mockRestore();
    }
  });

  it('RNF-09 / CA-2: enquanto a API não responde, "Salvar nova senha" fica desabilitado, com aria-busy, e um segundo clique não envia de novo', async () => {
    const resposta = adiada();
    authService.redefinirSenha.mockReturnValue(resposta.promise);
    const user = userEvent.setup();
    renderizar();

    await screen.findByLabelText(/^Nova senha/);
    await preencher(user);
    await user.click(campo.salvar());

    const botao = screen.getByRole('button', { name: /Salvar nova senha|Salvando/ });
    // Fase 7 (RNF-09, F7-17): o Button no carregando continua focável: aria-disabled no lugar do atributo disabled
    expect(botao).toHaveAttribute('aria-disabled', 'true');
    expect(botao).not.toHaveAttribute('disabled');
    expect(botao).toHaveAttribute('aria-busy', 'true');
    await user.click(botao);
    expect(authService.redefinirSenha).toHaveBeenCalledOnce();

    await act(async () => resposta.resolve({ senhaIgualAnterior: false }));
    expect(await screen.findByRole('heading', { name: 'Tela de login' })).toBeInTheDocument();
  });

  describe('senha vazada (RF-29 / CA-12, RS-46, RS-47), com o relógio simulado', () => {
    let user;

    // como no cadastro: o medidor é carregado com o relógio de verdade e só então o relógio passa a ser simulado
    async function montar() {
      renderizar();
      await screen.findByLabelText(/^Nova senha/);
      await act(() => vi.dynamicImportSettled());
      vi.useFakeTimers({ shouldClearNativeTimers: true });
      globalThis.jest = { advanceTimersByTime: (ms) => vi.advanceTimersByTime(ms) };
      user = userEvent.setup({ advanceTimers: (ms) => vi.advanceTimersByTime(ms) });
    }

    afterEach(() => {
      delete globalThis.jest;
      vi.useRealTimers();
    });

    const avancar = (ms) =>
      act(async () => {
        vi.advanceTimersByTime(ms);
      });
    const consultas = () => authService.consultarVazamento.mock.calls.map(([dados]) => dados);

    it('RS-47 (a): Senha123@x digitada e parada: 1 consulta, só com a senha, depois de 500 ms, e o balão abaixo de "Nova senha"', async () => {
      authService.consultarVazamento.mockResolvedValue({ vazada: true });
      await montar();

      await user.type(campo.senha(), 'Senha123@x');
      await avancar(499);
      expect(authService.consultarVazamento).not.toHaveBeenCalled();
      await avancar(1);

      // sem o token: a consulta não gasta o link nem depende dele
      expect(consultas()).toEqual([{ senha: 'Senha123@x' }]);
      expect(screen.getByText(AVISO_VAZADA)).toBeInTheDocument();
      expect(campo.senha()).toHaveAccessibleDescription(expect.stringContaining(AVISO_VAZADA));
    });

    it('RS-47 (c): apagando o x e digitando-o de novo em menos de 500 ms, continua 1 consulta e o balão volta', async () => {
      authService.consultarVazamento.mockResolvedValue({ vazada: true });
      await montar();

      await user.type(campo.senha(), 'Senha123@x');
      await avancar(500);
      expect(screen.getByText(AVISO_VAZADA)).toBeInTheDocument();

      await user.type(campo.senha(), '{Backspace}');
      await avancar(200);
      await user.type(campo.senha(), 'x');
      await avancar(500);

      expect(consultas()).toEqual([{ senha: 'Senha123@x' }]);
      expect(screen.getByText(AVISO_VAZADA)).toBeInTheDocument();
    });

    it('RS-47 (g): com o aviso de senha vazada, a redefinição segue com a mesma senha', async () => {
      authService.consultarVazamento.mockResolvedValue({ vazada: true });
      authService.redefinirSenha.mockResolvedValue({ senhaIgualAnterior: false });
      await montar();

      await user.type(campo.senha(), 'Senha123@x');
      await avancar(500);
      await user.type(campo.confirmacao(), 'Senha123@x');
      await user.click(campo.salvar());

      await waitFor(() => expect(authService.redefinirSenha).toHaveBeenCalledOnce());
      expect(authService.redefinirSenha.mock.calls[0][0]).toEqual({ token: TOKEN, senha: 'Senha123@x' });
    });

    it('RS-47 (h): sem resposta do serviço (503), nenhum balão aparece e a redefinição segue', async () => {
      authService.consultarVazamento.mockRejectedValue(erroApi(503, 'A consulta de senha vazada está indisponível agora.'));
      authService.redefinirSenha.mockResolvedValue({ senhaIgualAnterior: false });
      await montar();

      await user.type(campo.senha(), 'Senha123@x');
      await avancar(500);
      expect(screen.queryByText(AVISO_VAZADA)).not.toBeInTheDocument();
      await user.type(campo.confirmacao(), 'Senha123@x');
      await user.click(campo.salvar());

      await waitFor(() => expect(authService.redefinirSenha).toHaveBeenCalledOnce());
    });

    it('RS-46: digitar a senha no cadastro só chama a consulta do RS-47, depois da pausa', async () => {
      await montar();

      for (const [posicao, tecla] of [...'Tsugira#2026a'].entries()) {
        if (posicao > 0) await avancar(300);
        await user.type(campo.senha(), tecla);
      }
      expect(authService.consultarVazamento).not.toHaveBeenCalled();

      await avancar(500);
      expect(consultas()).toEqual([{ senha: 'Tsugira#2026a' }]);
      expect(authService.redefinirSenha).not.toHaveBeenCalled();
      expect(authService.pedirRedefinicao).not.toHaveBeenCalled();
    });
  });
});

// Etapa acesso-e-ajuda (RF-29 / CA-16 e CA-17, RF-04 / CA-5 com a exceção desta tela, RS-41, RS-22, RS-30, RS-07; UC-37):
// o link do e-mail aberto num navegador com uma conta aberta, que pode ser de outra pessoa
describe('NovaSenhaPage, com sessão ativa', () => {
  const MARIA = { id: 1, nome: 'Maria Souza', email: 'maria@exemplo.com', dataNascimento: '1990-05-10', perfil: 'CIDADAO' };
  const CONTA_ABERTA = 'Há uma conta aberta neste navegador. Para criar a nova senha, saia dessa conta.';
  const SAIU = 'Você saiu da sua conta.';
  const NAO_SAIU = 'Não foi possível sair. A conta continua aberta neste navegador. Tente sair de novo.';
  const titulo = () => screen.getByRole('heading', { level: 1, name: TITULO });
  const sair = () => screen.getByRole('button', { name: 'Sair' });

  // o sessao simulado não é reativo: esquecer() o esvazia, e a página se desenha de novo pelo próprio estado (o fim do "Saindo...")
  beforeEach(() => {
    sessao.usuario = MARIA;
    sessao.carregando = false;
    sessao.esquecer.mockImplementation(() => {
      sessao.usuario = null;
    });
  });
  afterEach(() => {
    sessao.usuario = null;
    sessao.carregando = false;
  });

  function semDadosDaConta() {
    const texto = document.body.textContent;
    expect(texto).not.toContain('Maria');
    expect(texto).not.toContain('maria@exemplo.com');
    expect(texto).not.toMatch(/CIDADAO|Cidadão/i);
  }

  function semFormulario() {
    expect(screen.queryByLabelText(/^Nova senha/)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/^Confirmar nova senha/)).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Salvar nova senha' })).not.toBeInTheDocument();
  }

  it.each([
    ['ainda carregando', { usuario: null, carregando: true }],
    ['ativa', { usuario: MARIA, carregando: false }],
  ])('RS-41: com sessão ativa ou ainda carregando, a página de nova senha tira o token do endereço no primeiro desenho (sessão %s)', async (_caso, estado) => {
    Object.assign(sessao, estado);
    renderizar();

    await waitFor(() => expect(local().hash).toBe(''));
    expect(local().pathname).toBe('/nova-senha');
    expect(roteador.state.historyAction).toBe('REPLACE');
    expect(JSON.stringify(local().state ?? null)).not.toContain(TOKEN);
    semFormulario();
    // RF-29 / CA-16: carregando, só "Carregando..."; com a sessão conhecida, o aviso de conta aberta
    if (estado.carregando) {
      expect(screen.getByText('Carregando...')).toBeInTheDocument();
      expect(screen.queryByText(CONTA_ABERTA)).not.toBeInTheDocument();
    } else {
      expect(screen.getByText(CONTA_ABERTA)).toBeInTheDocument();
    }
    expect(authService.sair).not.toHaveBeenCalled();
    expect(authService.redefinirSenha).not.toHaveBeenCalled();
  });

  it('RS-41, RS-22: com sessão ativa, a página de nova senha mostra o aviso de conta aberta, sem nome nem e-mail, e não mostra o formulário', async () => {
    renderizar();

    expect(await screen.findByRole('heading', { level: 1, name: TITULO })).toBeInTheDocument();
    const aviso = screen.getByText(CONTA_ABERTA);
    // RF-29 / CA-16: aviso informativo, não de erro
    expect(aviso.closest('[role]')).toHaveAttribute('role', 'status');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.getAllByRole('button')).toEqual([sair()]);
    expect(screen.queryByRole('link', { name: 'Voltar para entrar' })).not.toBeInTheDocument();
    expect(screen.queryByText(SEM_TOKEN)).not.toBeInTheDocument();
    semFormulario();
    semDadosDaConta();
    expect(authService.sair).not.toHaveBeenCalled();
    expect(authService.redefinirSenha).not.toHaveBeenCalled();
    expect(authService.consultarVazamento).not.toHaveBeenCalled();
  });

  it('RF-29 / CA-16: aberta sem token e com sessão ativa, mostra o mesmo aviso e o mesmo "Sair"; depois da saída, a orientação da tela sem token', async () => {
    authService.sair.mockResolvedValue(undefined);
    const user = userEvent.setup();
    renderizar('/nova-senha');

    expect(await screen.findByText(CONTA_ABERTA)).toBeInTheDocument();
    expect(screen.queryByText(SEM_TOKEN)).not.toBeInTheDocument();
    semFormulario();

    await user.click(sair());

    expect(await screen.findByText(SEM_TOKEN)).toBeInTheDocument();
    expect(screen.queryByText(CONTA_ABERTA)).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Esqueci minha senha' })).toBeInTheDocument();
    semFormulario();
  });

  it('RF-29 / CA-17, RF-04 / CA-5: enquanto a saída não responde, o botão mostra "Saindo...", desabilitado e com aria-busy, e o formulário não aparece', async () => {
    const resposta = adiada();
    authService.sair.mockReturnValue(resposta.promise);
    const user = userEvent.setup();
    renderizar();

    await user.click(await screen.findByRole('button', { name: 'Sair' }));

    const botao = screen.getByRole('button', { name: 'Saindo...' });
    // Fase 7 (RNF-09, F7-17): o Button no carregando continua focável: aria-disabled no lugar do atributo disabled
    expect(botao).toHaveAttribute('aria-disabled', 'true');
    expect(botao).not.toHaveAttribute('disabled');
    expect(botao).toHaveAttribute('aria-busy', 'true');
    await user.click(botao);
    expect(authService.sair).toHaveBeenCalledOnce();
    expect(sessao.esquecer).not.toHaveBeenCalled();
    semFormulario();
    expect(screen.getByText(CONTA_ABERTA)).toBeInTheDocument();

    await act(async () => resposta.resolve(undefined));
    expect(await screen.findByLabelText(/^Nova senha/)).toBeInTheDocument();
  });

  it('RS-41: Sair na página de nova senha mantém o token só em memória e mostra o formulário só depois do 204', async () => {
    const setItem = vi.spyOn(Storage.prototype, 'setItem');
    authService.sair.mockResolvedValue(undefined);
    authService.redefinirSenha.mockResolvedValue({ senhaIgualAnterior: false });
    const user = userEvent.setup();
    try {
      renderizar();
      await user.click(await screen.findByRole('button', { name: 'Sair' }));

      // RF-29 / CA-17: continua em /nova-senha, sem navegar, com o aviso passageiro e o foco no título
      expect(await screen.findByLabelText(/^Nova senha/)).toBeInTheDocument();
      expect(authService.sair).toHaveBeenCalledOnce();
      expect(sessao.esquecer).toHaveBeenCalledOnce();
      expect(sessao.sair).not.toHaveBeenCalled();
      expect(local().pathname + local().search + local().hash).toBe('/nova-senha');
      expect(JSON.stringify(local().state ?? null)).not.toContain(TOKEN);
      expect(screen.queryByText(CONTA_ABERTA)).not.toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'Sair' })).not.toBeInTheDocument();
      const mensagem = screen.getByText(SAIU);
      expect(mensagem.closest('[role="status"]')).toHaveAttribute('aria-live', 'polite');
      expect(screen.getByRole('button', { name: 'Fechar aviso' })).toBeInTheDocument();
      await waitFor(() => expect(titulo()).toHaveFocus());
      expect(setItem).not.toHaveBeenCalled();
      expect(localStorage.length).toBe(0);
      expect(sessionStorage.length).toBe(0);

      // RF-29 / CA-17: a redefinição segue CA-4, com o mesmo token do link
      await preencher(user);
      await user.click(campo.salvar());

      expect(await screen.findByRole('heading', { name: 'Tela de login' })).toBeInTheDocument();
      expect(authService.redefinirSenha.mock.calls[0][0]).toEqual({ token: TOKEN, senha: 'Travessia#2027' });
      expect(estadoDoLogin()).toEqual(expect.objectContaining({ mensagem: SENHA_ALTERADA }));
    } finally {
      setItem.mockRestore();
    }
  });

  it.each([
    ['falha de rede', erroApi(0, 'Não foi possível conectar ao servidor. Confira sua internet e tente de novo.')],
    ['resposta 500', erroApi(500, 'Erro interno no servidor.')],
  ])('RS-41: quando a saída falha na página de nova senha, a conta continua aberta e a tela diz isso (%s)', async (_caso, erro) => {
    authService.sair.mockRejectedValueOnce(erro).mockResolvedValueOnce(undefined);
    const user = userEvent.setup();
    renderizar();

    await user.click(await screen.findByRole('button', { name: 'Sair' }));

    // RF-29 / CA-17: "Saindo..." volta a "Sair", o aviso fixo de erro recebe o foco, uma mensagem só
    const alerta = await screen.findByRole('alert');
    expect(alerta).toHaveTextContent(NAO_SAIU);
    await waitFor(() => expect(alerta).toHaveFocus());
    expect(screen.queryByText(erro.message)).not.toBeInTheDocument();
    expect(sair()).toBeEnabled();
    expect(sair()).not.toHaveAttribute('aria-busy');
    expect(sessao.esquecer).not.toHaveBeenCalled();
    expect(sessao.sair).not.toHaveBeenCalled();
    expect(sessao.usuario).toBe(MARIA);
    semFormulario();
    semDadosDaConta();
    expect(screen.queryByText(SAIU)).not.toBeInTheDocument();
    expect(local().pathname + local().hash).toBe('/nova-senha');

    // a nova tentativa que recebe o 204 segue o caso de sucesso, com o mesmo token
    authService.redefinirSenha.mockResolvedValue({ senhaIgualAnterior: false });
    await user.click(sair());

    expect(await screen.findByLabelText(/^Nova senha/)).toBeInTheDocument();
    expect(authService.sair).toHaveBeenCalledTimes(2);
    expect(sessao.esquecer).toHaveBeenCalledOnce();
    expect(screen.queryByText(NAO_SAIU)).not.toBeInTheDocument();
    await preencher(user);
    await user.click(campo.salvar());
    await screen.findByRole('heading', { name: 'Tela de login' });
    expect(authService.redefinirSenha.mock.calls[0][0]).toEqual({ token: TOKEN, senha: 'Travessia#2027' });
  });
});

// Fase 6 (item 5 de cenarios/fase-6.md): resumo de erros em "Criar nova senha" (RNF-10 / CA-21, RF-29 / CA-10; RS-17; UC-37)
describe('NovaSenhaPage, resumo de erros (Fase 6; RNF-10 / CA-21)', () => {
  const resumo = () => screen.queryByRole('group', { name: /^Corrija \d+ campos? para continuar\.$/ });
  const linksDoResumo = () => within(resumo()).getAllByRole('link').map((link) => link.textContent.trim());

  it('RNF-10 / CA-21: com os dois campos vazios, não chama a API e mostra "Corrija 2 campos para continuar." com o foco no aviso', async () => {
    const user = userEvent.setup();
    renderizar();
    await screen.findByLabelText(/^Nova senha/);

    await user.click(campo.salvar());

    await waitFor(() => expect(resumo()).toHaveFocus());
    expect(resumo()).toHaveAccessibleName('Corrija 2 campos para continuar.');
    expect(linksDoResumo()).toEqual(['Nova senha', 'Confirmar nova senha']);
    expect(campo.salvar().closest('form')).toContainElement(resumo());
    expect(Boolean(resumo().compareDocumentPosition(campo.senha()) & Node.DOCUMENT_POSITION_FOLLOWING)).toBe(true);
    expect(authService.redefinirSenha).not.toHaveBeenCalled();

    await user.click(within(resumo()).getByRole('link', { name: 'Confirmar nova senha' }));
    expect(campo.confirmacao()).toHaveFocus();
    expect(local().pathname).toBe('/nova-senha');
  });

  it('RNF-10 / CA-21, CA-4: com só a confirmação vazia, não há resumo e o foco vai para "Confirmar nova senha"', async () => {
    const user = userEvent.setup();
    renderizar();
    await screen.findByLabelText(/^Nova senha/);

    await user.type(campo.senha(), 'Travessia#2027');
    await user.click(campo.salvar());

    await waitFor(() => expect(campo.confirmacao()).toHaveFocus());
    expect(resumo()).not.toBeInTheDocument();
  });

  it('RS-41: a página de nova senha não tem campo de usuário e ignora e-mail vindo no endereço', async () => {
    const VITIMA = 'vitima@example.com';
    authService.redefinirSenha.mockResolvedValue({ senhaIgualAnterior: false });
    const user = userEvent.setup();
    const { container } = renderizar(`/nova-senha?email=${VITIMA}#token=${TOKEN}`);
    await screen.findByLabelText(/^Nova senha/);

    const campos = [...container.querySelectorAll('input, select, textarea')];
    expect(campos).toHaveLength(2);
    expect(container.querySelector('[autocomplete="username"], input[type="email"]')).toBeNull();
    expect(container.textContent).not.toContain(VITIMA);
    for (const elemento of campos) expect(elemento.value).not.toContain(VITIMA);

    await preencher(user);
    await user.click(campo.salvar());

    await waitFor(() => expect(authService.redefinirSenha).toHaveBeenCalledOnce());
    expect(authService.redefinirSenha.mock.calls[0]).toEqual([{ token: TOKEN, senha: 'Travessia#2027' }]);
  });
});
