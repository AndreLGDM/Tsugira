import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import CampoDeMensagem, { validarMensagem } from './CampoDeMensagem';

const LONGA = 'A mensagem pode ter no máximo 500 caracteres.';

function Tela({ inicial = '', erroInicial }) {
  const [valor, setValor] = useState(inicial);
  const [erro, setErro] = useState(erroInicial);
  return (
    <>
      <CampoDeMensagem id="mensagem" label="Mensagem" valor={valor} erro={erro} aoMudar={setValor} aoErro={setErro} />
      <button type="button">Outro</button>
    </>
  );
}

describe('CampoDeMensagem (RF-19 / CA-13, RS-17)', () => {
  it('RF-19 / CA-13: a regra aceita 500 caracteres e recusa 501', () => {
    expect(validarMensagem('a'.repeat(500))).toBeUndefined();
    expect(validarMensagem('a'.repeat(501))).toBe(LONGA);
  });

  it('RF-19 / CA-13: mostra a dica de dados sensíveis, com ponto final, e o contador "0 de 500 caracteres"', () => {
    render(<Tela />);

    expect(screen.getByRole('textbox', { name: 'Mensagem' })).toHaveAccessibleDescription(
      'Não inclua dados sensíveis, como números de documentos, renda ou endereço completo. 0 de 500 caracteres',
    );
  });

  it('RNF-10 / CA-13: sair do campo com mais de 500 caracteres acrescenta o erro; sair do campo vazio não', async () => {
    const user = userEvent.setup();
    render(<Tela />);
    const campo = screen.getByRole('textbox', { name: 'Mensagem' });

    await user.click(campo);
    await user.tab();
    expect(campo).not.toHaveAccessibleDescription(expect.stringContaining(LONGA));

    await user.click(campo);
    await user.paste('a'.repeat(501));
    await user.tab();
    expect(campo).toHaveAccessibleDescription(expect.stringContaining(LONGA));
  });

  it('RS-17: sair do campo não apaga o erro que o servidor mandou, e digitar o refaz', async () => {
    const user = userEvent.setup();
    render(<Tela inicial="texto" erroInicial="A mensagem tem caracteres que não são aceitos." />);
    const campo = screen.getByRole('textbox', { name: 'Mensagem' });

    await user.click(campo);
    await user.tab();
    expect(campo).toHaveAccessibleDescription(expect.stringContaining('caracteres que não são aceitos'));

    await user.click(campo);
    await user.keyboard('a');
    expect(campo).not.toHaveAccessibleDescription(expect.stringContaining('caracteres que não são aceitos'));
  });
});
