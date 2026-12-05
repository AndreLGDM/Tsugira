import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';

const TITULO = 'Ajuda';
const ABERTURA =
  'Se alguma das situações abaixo aconteceu com você, escreva para a equipe do Tsugira. Conte o que aconteceu e informe o e-mail da sua conta. Não envie senha nem foto de documento.';
const CASOS = [
  ['Minha conta foi desativada', 'Se você não consegue entrar e acha que sua conta foi desativada, escreva contando o que aconteceu.'],
  ['Cadastrei o e-mail errado', 'O e-mail não pode ser trocado depois do cadastro. Escreva contando qual e-mail foi cadastrado e qual é o certo.'],
  [
    'Minha organização foi rejeitada e eu discordo',
    'Primeiro, veja o motivo em Minha organização: você pode corrigir os dados e salvar para pedir uma nova análise. Se ainda discordar, escreva explicando por quê.',
  ],
];
// o quarto caso entra na fatia 6, com o RF-29 (UC-42)
const QUARTO_CASO = 'Não recebo o e-mail para criar uma nova senha';
const TEXTO_DO_QUARTO_CASO =
  'Confira se digitou o e-mail certo e olhe a caixa de spam. Se pediu mais de uma vez, use só o e-mail mais recente. Se depois de alguns minutos o e-mail ainda não chegou, escreva informando o e-mail da sua conta.';
const RESERVA = 'O e-mail da equipe ainda não está disponível. Enquanto isso, procure a organização ou o local onde você conheceu o Tsugira.';

// o texto pode estar dividido em mais de um elemento: compara o texto inteiro do menor elemento que o contém
const textoCompleto = (texto) => (_conteudo, elemento) =>
  elemento.textContent.replace(/\s+/g, ' ').trim() === texto &&
  ![...elemento.children].some((filho) => filho.textContent.replace(/\s+/g, ' ').trim() === texto);

// CONTATO_EMAIL é fixado no build (import.meta.env): o valor é trocado antes de a página ser importada (vi.stubEnv)
async function renderizar(contato) {
  vi.stubEnv('CONTATO_EMAIL', contato);
  vi.resetModules();
  const { default: AjudaPage } = await import('./AjudaPage');
  return render(
    <MemoryRouter initialEntries={['/ajuda']}>
      <AjudaPage />
    </MemoryRouter>,
  );
}

let fetchMock;

beforeEach(() => {
  fetchMock = vi.fn(() => Promise.reject(new Error('a página de ajuda não deveria chamar a rede')));
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe('AjudaPage', () => {
  it('RF-32 / CA-1: mostra o título, a abertura e os três casos do PR 4 com os textos exatos', async () => {
    await renderizar('equipe@tsugira.exemplo');

    expect(screen.getByRole('heading', { level: 1, name: TITULO })).toBeInTheDocument();
    expect(screen.getByText(textoCompleto(ABERTURA))).toBeInTheDocument();
    for (const [caso, texto] of CASOS) {
      expect(screen.getByText(textoCompleto(caso))).toBeInTheDocument();
      expect(screen.getByText(textoCompleto(texto))).toBeInTheDocument();
    }
  });

  it('RF-32 / CA-1, RF-29: o quarto caso, "Não recebo o e-mail para criar uma nova senha", aparece com o texto exato (fatia 6)', async () => {
    await renderizar('equipe@tsugira.exemplo');

    expect(screen.getByText(textoCompleto(QUARTO_CASO))).toBeInTheDocument();
    expect(screen.getByText(textoCompleto(TEXTO_DO_QUARTO_CASO))).toBeInTheDocument();
  });

  // 1ª rodada do /gate da fatia 6: o quarto caso leva à tela de RF-29 / CA-1, sem pedir login
  it('RF-32 / CA-1, RF-29 / CA-1: o quarto caso é seguido do link "Esqueci minha senha", para /esqueci-minha-senha', async () => {
    await renderizar('equipe@tsugira.exemplo');

    const link = screen.getByRole('link', { name: 'Esqueci minha senha' });
    expect(link).toHaveAttribute('href', '/esqueci-minha-senha');
    const texto = screen.getByText(textoCompleto(TEXTO_DO_QUARTO_CASO));
    expect(Boolean(texto.compareDocumentPosition(link) & Node.DOCUMENT_POSITION_FOLLOWING)).toBe(true);
  });

  it('RF-32 / CA-1, RS-27: com CONTATO_EMAIL=equipe@tsugira.exemplo, mostra "E-mail da equipe:" com o link mailto', async () => {
    await renderizar('equipe@tsugira.exemplo');

    expect(screen.getByText(/E-mail da equipe:/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'equipe@tsugira.exemplo' })).toHaveAttribute('href', 'mailto:equipe@tsugira.exemplo');
    expect(screen.queryByText(RESERVA)).not.toBeInTheDocument();
  });

  it('RF-32 / CA-1: a página não tem campo de formulário nem botão de envio, e abri-la não faz requisição à API', async () => {
    const { container } = await renderizar('equipe@tsugira.exemplo');

    expect(container.querySelector('form, input, select, textarea')).toBeNull();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each([
    ['ausente', undefined],
    ['vazia', ''],
  ])('RF-32 / CA-2: com CONTATO_EMAIL %s, mostra o texto de reserva, sem link mailto e sem mensagem de erro', async (_caso, contato) => {
    const { container } = await renderizar(contato);

    expect(screen.getByRole('heading', { level: 1, name: TITULO })).toBeInTheDocument();
    expect(screen.getByText(textoCompleto(ABERTURA))).toBeInTheDocument();
    for (const [caso, texto] of CASOS) {
      expect(screen.getByText(textoCompleto(caso))).toBeInTheDocument();
      expect(screen.getByText(textoCompleto(texto))).toBeInTheDocument();
    }
    expect(screen.getByText(textoCompleto(RESERVA))).toBeInTheDocument();
    expect(container.querySelector('a[href^="mailto:"]')).toBeNull();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  // o julgamento do conteúdo é conferência manual (Fase 7); aqui, só a ausência dos temas proibidos nos textos fixos
  it('RF-32 / CA-3, RF-10: o texto não trata de saúde, esporte nem religião, não se dirige a menores de 18 anos e não pede documento', async () => {
    const { container } = await renderizar('equipe@tsugira.exemplo');

    const texto = container.textContent;
    expect(texto).not.toMatch(/saúde|esporte|religi|menores de 18|menor de idade/i);
    expect(texto).not.toMatch(/envie (seu|sua|o|a) (documento|senha|RG|CPF)/i);
  });
});

describe('AjudaPage, fatia 2', () => {
  it('RNF-10 / CA-14: o título da aba é "Ajuda · Tsugira", com um só <title>', async () => {
    await renderizar('equipe@tsugira.exemplo');

    expect(document.title).toBe('Ajuda · Tsugira');
    expect(document.querySelectorAll('title')).toHaveLength(1);
  });
});
