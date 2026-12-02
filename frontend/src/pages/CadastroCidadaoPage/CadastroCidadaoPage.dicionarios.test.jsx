import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RouterProvider, createMemoryRouter } from 'react-router';

// RF-01 / CA-20 com o zxcvbn-ts e os dicionários reais (arquivo à parte: em CadastroCidadaoPage.test.jsx os pacotes são
// simulados). Só a API é simulada.
const usuarioService = vi.hoisted(() => ({ buscarEu: vi.fn(), cadastrarCidadao: vi.fn() }));
const authService = vi.hoisted(() => ({ entrar: vi.fn(), sair: vi.fn(), consultarVazamento: vi.fn() }));
vi.mock('../../services/usuarioService', () => ({ default: usuarioService, ...usuarioService }));
vi.mock('../../services/authService', () => ({ default: authService, ...authService }));

import SessaoProvider from '../../SessaoProvider';
import CadastroCidadaoPage from './CadastroCidadaoPage';

// montar o medidor com os quatro pacotes leva menos de 2 segundos: o tempo limite deixa folga
const LIMITE = 10000;
const AVISO_VAZADA = 'Esta senha já apareceu em vazamentos de dados. Recomendamos escolher outra.';
const MOTIVO = 'Essa senha está entre as mais usadas e é fácil de adivinhar.';

const senha = () => screen.getByLabelText(/^Senha/);

beforeEach(() => {
  vi.resetAllMocks();
  usuarioService.buscarEu.mockRejectedValue(Object.assign(new Error('Sessão inválida.'), { status: 401 }));
  authService.consultarVazamento.mockResolvedValue({ vazada: false });
});

describe('CadastroCidadaoPage com o zxcvbn-ts real', () => {
  it(
    'RF-01 / CA-20: com Senha123@ informada como vazada, o motivo some com o balão e a força continua "fraca"; numa senha sem balão, o motivo volta',
    async () => {
      let responder;
      authService.consultarVazamento.mockReturnValueOnce(new Promise((resolve) => (responder = resolve)));
      const user = userEvent.setup();
      render(
        // o AvisoDeSaida usa useBlocker, que exige roteador de dados
        <RouterProvider
          router={createMemoryRouter(
            [{ path: '/cadastro', element: <SessaoProvider><CadastroCidadaoPage /></SessaoProvider> }],
            { initialEntries: ['/cadastro'] },
          )}
        />,
      );

      // antes da resposta: "fraca" e o motivo
      await user.type(senha(), 'Senha123@');
      expect(await screen.findByText(MOTIVO, {}, { timeout: LIMITE })).toBeInTheDocument();
      expect(screen.getByText('Força da senha: fraca')).toBeInTheDocument();
      await user.tab();
      expect(authService.consultarVazamento).toHaveBeenCalledWith({ senha: 'Senha123@' });
      expect(screen.getByText(MOTIVO)).toBeInTheDocument();

      // com o balão: "fraca" e nenhum motivo
      await act(async () => responder({ vazada: true }));
      expect(await screen.findByText(AVISO_VAZADA)).toBeInTheDocument();
      expect(screen.getByText('Força da senha: fraca')).toBeInTheDocument();
      expect(screen.queryByText(MOTIVO)).not.toBeInTheDocument();

      // Senha123@x ainda não tem resultado: sem balão, e o motivo volta (com a biblioteca real, o mesmo texto)
      await user.type(senha(), 'x');
      expect(screen.queryByText(AVISO_VAZADA)).not.toBeInTheDocument();
      expect(await screen.findByText(MOTIVO)).toBeInTheDocument();
      expect(screen.getByText('Força da senha: fraca')).toBeInTheDocument();
    },
    LIMITE + 10000,
  );
});
