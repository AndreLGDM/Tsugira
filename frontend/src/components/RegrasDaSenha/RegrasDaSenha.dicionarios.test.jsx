import { render, screen } from '@testing-library/react';
import RegrasDaSenha from './RegrasDaSenha';

// RF-01 / CA-18 com a biblioteca e os dicionários reais, sem simulação (arquivo à parte: no outro, os pacotes são simulados).
// Montar o medidor com os quatro pacotes leva alguns segundos: o tempo limite é generoso.
const LIMITE = 60000;

describe('RegrasDaSenha com o zxcvbn-ts real', () => {
  it(
    'RF-01 / CA-18: com os dicionários reais, Facil123@ e Senha123@ ficam "fraca", Maria#2026 com o nome Maria Silva fica "fraca" e Tsugira#2026a fica "forte"',
    async () => {
      const dadosDaMaria = ['Maria Silva', 'Maria', 'Silva', 'maria@exemplo.com', 'maria'];
      const { rerender } = render(<RegrasDaSenha senha="Tsugira#2026a" dadosPessoais={dadosDaMaria} />);

      // enquanto os pacotes chegam, a tela mostra "fraca"; "forte" só aparece com o medidor real pronto
      expect(await screen.findByText('Força da senha: forte', {}, { timeout: LIMITE })).toBeInTheDocument();

      for (const senha of ['Facil123@', 'Senha123@', 'Maria#2026']) {
        rerender(<RegrasDaSenha senha={senha} dadosPessoais={dadosDaMaria} />);

        expect(await screen.findByText('Força da senha: fraca')).toBeInTheDocument();
        expect(screen.queryByText('Força da senha: forte')).not.toBeInTheDocument();
      }
    },
    LIMITE + 10000,
  );
});
