import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import CampoDataDeNascimento from './CampoDataDeNascimento';

const DICA = 'Só para confirmar que você tem 18 anos ou mais.';
const contem = (texto) => new RegExp(texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));

const campos = () => ({ dia: screen.getByLabelText('Dia'), mes: screen.getByLabelText('Mês'), ano: screen.getByLabelText('Ano') });

function renderizar(props = {}) {
  return render(<CampoDataDeNascimento dia="" mes="" ano="" onChange={() => {}} {...props} />);
}

// RF-01 / CA-13, RNF-10 / CA-9, CA-10 (classes.md, tabela do RNF-10): três campos sob a legenda, sem calendário nativo.
describe('CampoDataDeNascimento', () => {
  it('RF-01 / CA-13: agrupa "Dia", "Mês" e "Ano" sob a legenda "Data de nascimento", marcada como obrigatória', () => {
    const { container } = renderizar();

    const grupo = screen.getByRole('group', { name: 'Data de nascimento' });
    expect(grupo.tagName).toBe('FIELDSET');
    expect(grupo.querySelector('legend')).toHaveTextContent('(obrigatório)');
    const { dia, mes, ano } = campos();
    for (const campo of [dia, mes, ano]) expect(grupo).toContainElement(campo);
    expect(container.querySelector('input[type="date"]')).toBeNull();
  });

  it.each([
    ['Dia', 'dia', 'bday-day'],
    ['Mês', 'mes', 'bday-month'],
    ['Ano', 'ano', 'bday-year'],
  ])('RF-01 / CA-13, RNF-10 / CA-9: "%s" tem id e name "%s", teclado numérico, autocomplete "%s" e é obrigatório', (rotulo, nome, autocomplete) => {
    renderizar();

    const campo = screen.getByLabelText(rotulo);
    expect(campo).toHaveAttribute('id', nome);
    expect(campo).toHaveAttribute('name', nome);
    expect(campo).toHaveAttribute('inputmode', 'numeric');
    expect(campo).toHaveAttribute('autocomplete', autocomplete);
    expect(campo).toHaveAttribute('aria-required', 'true');
    expect(campo).not.toHaveAttribute('type', 'date');
    expect(campo).not.toHaveAttribute('aria-invalid');
  });

  it('RNF-10 / CA-10: a dica termina com ponto final e descreve os três campos', () => {
    renderizar();

    expect(screen.getByText(DICA)).toBeInTheDocument();
    for (const campo of Object.values(campos())) expect(campo).toHaveAccessibleDescription(contem(DICA));
  });

  it('RF-01 / CA-13: com erro, a mensagem aparece uma vez só, ligada aos três campos, que ficam marcados como inválidos', () => {
    renderizar({ erro: 'Informe uma data válida.' });

    expect(screen.getAllByText('Informe uma data válida.')).toHaveLength(1);
    for (const campo of Object.values(campos())) {
      expect(campo).toHaveAttribute('aria-invalid', 'true');
      expect(campo).toHaveAccessibleDescription(contem('Informe uma data válida.'));
      expect(campo).toHaveAccessibleDescription(contem(DICA));
    }
  });

  it('RF-01 / CA-13: mostra os valores recebidos e repassa o onChange com o name de cada campo', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    renderizar({ dia: '10', mes: '5', ano: '199', onChange });

    expect(campos().dia).toHaveValue('10');
    expect(campos().mes).toHaveValue('5');
    expect(campos().ano).toHaveValue('199');

    await user.type(campos().ano, '0');
    await user.type(campos().dia, '1');
    await user.type(campos().mes, '2');

    expect(onChange.mock.calls.map(([evento]) => evento.target.name)).toEqual(['ano', 'dia', 'mes']);
  });

  it('RF-01 / CA-13: não valida nem monta a data: sem a prop erro, nenhum valor mostra mensagem', () => {
    renderizar({ dia: '31', mes: '2', ano: '90' });

    expect(screen.queryByText(/Informe/)).not.toBeInTheDocument();
    for (const campo of Object.values(campos())) expect(campo).not.toHaveAttribute('aria-invalid');
  });
});
