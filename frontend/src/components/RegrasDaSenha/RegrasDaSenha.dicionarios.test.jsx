import { render, screen } from '@testing-library/react';
import RegrasDaSenha from './RegrasDaSenha';

// RF-01 / CA-18 com a biblioteca e os dicionários reais, sem simulação (arquivo à parte: no outro, os pacotes são simulados).
// Montar o medidor com os quatro pacotes leva menos de 2 segundos: o tempo limite deixa folga.
const LIMITE = 10000;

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

  it(
    'RF-01 / CA-20: com o nome Maria Silva e o e-mail maria@exemplo.com, Maria#2026 tem o motivo "Essa senha usa seu nome ou seu e-mail, que outras pessoas podem saber."',
    async () => {
      const dadosDaMaria = ['Maria Silva', 'Maria', 'Silva', 'maria@exemplo.com', 'maria'];
      render(<RegrasDaSenha senha="Maria#2026" dadosPessoais={dadosDaMaria} />);

      // o motivo só aparece com o medidor real pronto
      expect(await screen.findByText('Essa senha usa seu nome ou seu e-mail, que outras pessoas podem saber.', {}, { timeout: LIMITE })).toBeInTheDocument();
      expect(screen.getByText('Força da senha: fraca')).toBeInTheDocument();
    },
    LIMITE + 10000,
  );

  it(
    'RF-01 / CA-20: Facil123@ tem o motivo "Essa senha usa uma palavra comum e um padrão fácil de adivinhar."',
    async () => {
      render(<RegrasDaSenha senha="Facil123@" />);

      // o motivo só aparece com o medidor real pronto
      expect(await screen.findByText('Essa senha usa uma palavra comum e um padrão fácil de adivinhar.', {}, { timeout: LIMITE })).toBeInTheDocument();
      expect(screen.getByText('Força da senha: fraca')).toBeInTheDocument();
    },
    LIMITE + 10000,
  );
});
