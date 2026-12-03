import { useState } from 'react';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import CampoDataDeNascimento from './CampoDataDeNascimento';
import FormField from '../FormField/FormField';

const DICA = 'Só para confirmar que você tem 18 anos ou mais.';
const contem = (texto) => new RegExp(texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));

const campos = () => ({ dia: screen.getByLabelText('Dia'), mes: screen.getByLabelText('Mês'), ano: screen.getByLabelText('Ano') });

// sem estado: só o que a página passaria
function renderizar(props = {}) {
  return render(<CampoDataDeNascimento dia="" mes="" ano="" aoMudar={() => {}} aoSairDoGrupo={() => {}} {...props} />);
}

// Com estado, como a CadastroCidadaoPage (alterarData grava os três): aoMudar substitui o onChange e recebe sempre
// { dia, mes, ano } (classes.md, CampoDataDeNascimento, ajuste do usuário do PR 4). Um botão fora do grupo recebe o foco.
let recebidos;
let saidas;
function ComEstado({ inicial }) {
  const [valores, setValores] = useState(inicial);
  return (
    <>
      <CampoDataDeNascimento
        {...valores}
        aoMudar={(novos) => {
          recebidos.push(novos);
          setValores(novos);
        }}
        aoSairDoGrupo={() => saidas.push('saiu')}
      />
      <button type="button">Fora do grupo</button>
    </>
  );
}
function montar(inicial = { dia: '', mes: '', ano: '' }) {
  recebidos = [];
  saidas = [];
  render(<ComEstado inicial={inicial} />);
}
const LIMITE = { dia: 2, mes: 2, ano: 4 };
const soAlgarismosNoTamanho = () =>
  recebidos.forEach((valores) => {
    expect(Object.keys(valores).sort()).toEqual(['ano', 'dia', 'mes']);
    for (const [nome, valor] of Object.entries(valores)) {
      expect(valor).toMatch(/^\d*$/);
      expect(valor.length).toBeLessThanOrEqual(LIMITE[nome]);
    }
  });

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

  // revisão de experiência: com erro, o destaque vai só para os campos vazios; sem campo vazio, para os três
  it.each([
    ['só "Mês" vazio', { dia: '10', mes: '', ano: '1990' }, 'Informe o mês.', ['mes']],
    ['só "Dia" vazio', { dia: '', mes: '5', ano: '1990' }, 'Informe o dia.', ['dia']],
    ['só "Ano" vazio', { dia: '10', mes: '5', ano: '' }, 'Informe o ano.', ['ano']],
    ['"Dia" e "Mês" vazios', { dia: '', mes: '', ano: '1990' }, 'Informe o dia e o mês.', ['dia', 'mes']],
    ['os três vazios', { dia: '', mes: '', ano: '' }, 'Informe a data de nascimento.', ['dia', 'mes', 'ano']],
    ['nenhum vazio', { dia: '31', mes: '2', ano: '1990' }, 'Informe uma data válida.', ['dia', 'mes', 'ano']],
    ['nenhum vazio, ano com 2 números', { dia: '10', mes: '5', ano: '90' }, 'Informe o ano com 4 números, como 1990.', ['dia', 'mes', 'ano']],
  ])('RF-01 / CA-13: com erro e %s, aria-invalid="true" fica só nos campos vazios ou, sem vazio, nos três', (_caso, valores, erro, destacados) => {
    renderizar({ ...valores, erro });

    for (const [nome, campo] of Object.entries(campos())) {
      if (destacados.includes(nome)) expect(campo).toHaveAttribute('aria-invalid', 'true');
      else expect(campo).not.toHaveAttribute('aria-invalid');
      expect(campo).toHaveAccessibleDescription(contem(erro));
    }
  });

  it('RF-01 / CA-13, RNF-10 / CA-13: o ícone da mensagem da data é o mesmo ícone de alerta dos avisos dos outros campos', () => {
    const { container } = renderizar({ dia: '31', mes: '2', ano: '1990', erro: 'Informe uma data válida.' });
    const { container: outro } = render(<FormField id="nome" label="Nome" aviso="Um aviso qualquer." />);

    const iconeDaData = container.querySelector('#data-nascimento-erro svg[aria-hidden="true"]');
    const iconeDoAviso = outro.querySelector('#nome-aviso svg[aria-hidden="true"]');
    expect(iconeDaData).not.toBeNull();
    expect(iconeDaData.isEqualNode(iconeDoAviso)).toBe(true);
  });

  // 4ª rodada do portão (RNF-02): a mensagem começa com "Erro:" visualmente oculto, lido só pelo leitor de tela
  it('RNF-02, RF-01 / CA-13: a mensagem começa com "Erro:" oculto na tela (classe de oculto), que entra na descrição dos campos', () => {
    const { container } = renderizar({ dia: '31', mes: '2', ano: '1990', erro: 'Informe uma data válida.' });

    const regiao = container.querySelector('#data-nascimento-erro');
    const prefixo = within(regiao).getByText('Erro:');
    expect(prefixo.className).toMatch(/oculto/);
    expect(prefixo).not.toContainElement(within(regiao).getByText('Informe uma data válida.'));
    expect(regiao.textContent.replace(prefixo.textContent, '')).not.toContain('Erro:');
    for (const campo of Object.values(campos())) expect(campo).toHaveAccessibleDescription(contem('Erro: Informe uma data válida.'));
  });

  it('RNF-02: sem erro, não há "Erro:" na região', () => {
    const { container } = renderizar();

    expect(container.querySelector('#data-nascimento-erro')).not.toHaveTextContent('Erro:');
  });

  // ajuste do usuário: o erro no estilo do aviso do FormField (IconeDoAviso, região aria-live="polite" que existe sempre)
  it('RF-01 / CA-13: a região da mensagem (id data-nascimento-erro, aria-live="polite") existe sempre, vazia sem erro e sem ligar aos campos', () => {
    const { container } = renderizar();

    const regiao = container.querySelector('#data-nascimento-erro');
    expect(regiao).not.toBeNull();
    expect(regiao).toHaveAttribute('aria-live', 'polite');
    expect(regiao).toBeEmptyDOMElement();
    for (const campo of Object.values(campos())) expect(campo.getAttribute('aria-describedby').split(' ')).not.toContain('data-nascimento-erro');
  });

  it('RF-01 / CA-13: com erro, a mensagem vem na região aria-live, com o ícone de alerta decorativo do aviso', () => {
    const { container, rerender } = renderizar();
    const regiao = container.querySelector('#data-nascimento-erro');

    rerender(<CampoDataDeNascimento dia="" mes="" ano="" aoMudar={() => {}} aoSairDoGrupo={() => {}} erro="Informe a data de nascimento." />);

    expect(container.querySelector('#data-nascimento-erro')).toBe(regiao);
    expect(regiao).toHaveTextContent('Informe a data de nascimento.');
    expect(regiao.querySelector('svg[aria-hidden="true"]')).not.toBeNull();
  });

  it('RF-01 / CA-13: não valida nem monta a data: sem a prop erro, nenhum valor mostra mensagem', () => {
    renderizar({ dia: '31', mes: '2', ano: '90' });

    expect(screen.queryByText(/Informe/)).not.toBeInTheDocument();
    for (const campo of Object.values(campos())) expect(campo).not.toHaveAttribute('aria-invalid');
  });

  describe('aoMudar com os três valores (ajuste do usuário do PR 4)', () => {
    it('RF-01 / CA-13: mostra os valores recebidos e cada mudança chama aoMudar com { dia, mes, ano }, não um evento', async () => {
      const aoMudar = vi.fn();
      const user = userEvent.setup();
      renderizar({ dia: '1', mes: '5', ano: '199', aoMudar });

      expect(campos().dia).toHaveValue('1');
      expect(campos().mes).toHaveValue('5');
      expect(campos().ano).toHaveValue('199');

      await user.type(campos().ano, '0');

      expect(aoMudar).toHaveBeenLastCalledWith({ dia: '1', mes: '5', ano: '1990' });
    });

    it('RF-01 / CA-13: digitar 10, 5 e 1990 chega à página como { dia: "10", mes: "5", ano: "1990" }', async () => {
      const user = userEvent.setup();
      montar();

      await user.type(campos().dia, '10');
      await user.type(campos().mes, '5');
      await user.type(campos().ano, '1990');

      expect(recebidos.at(-1)).toEqual({ dia: '10', mes: '5', ano: '1990' });
      soAlgarismosNoTamanho();
    });
  });

  // portão de qualidade do PR 4: só algarismos, até 2 em "Dia" e "Mês" e até 4 em "Ano"; o resto é descartado ao digitar
  // ou colar, antes de chamar aoMudar
  describe('só algarismos, no tamanho de cada campo', () => {
    it('RF-01 / CA-13: digitar "1a€ 😀0" em "Dia" deixa "10"', async () => {
      const user = userEvent.setup();
      montar();

      await user.type(campos().dia, '1a€ 😀0');

      expect(campos().dia).toHaveValue('10');
      soAlgarismosNoTamanho();
    });

    it.each([
      ['1a€ 😀0', '10'],
      ['1a2b3', '12'],
    ])('RF-01 / CA-13: colar "%s" em "Dia" deixa "%s"', async (colado, esperado) => {
      const user = userEvent.setup();
      montar();

      await user.click(campos().dia);
      await user.paste(colado);

      expect(campos().dia).toHaveValue(esperado);
      soAlgarismosNoTamanho();
    });

    // os campos já cheios: com o avanço automático, digitar num campo vazio passaria o resto para o próximo
    it('RF-01 / CA-13: "Dia" e "Mês" ficam com no máximo 2 algarismos e "Ano" com no máximo 4, digitando', async () => {
      const user = userEvent.setup();
      montar({ dia: '12', mes: '13', ano: '2026' });

      await user.type(campos().dia, '3');
      await user.type(campos().mes, 'x4');
      await user.type(campos().ano, '1');

      expect(campos().dia).toHaveValue('12');
      expect(campos().mes).toHaveValue('13');
      expect(campos().ano).toHaveValue('2026');
      soAlgarismosNoTamanho();
    });

    it.each([
      ['19a90x5', '1990'],
      ['  2000 ', '2000'],
    ])('RF-01 / CA-13: colar "%s" em "Ano" deixa "%s"', async (colado, esperado) => {
      const user = userEvent.setup();
      montar();

      await user.click(campos().ano);
      await user.paste(colado);

      expect(campos().ano).toHaveValue(esperado);
      soAlgarismosNoTamanho();
    });

    it('RF-01 / CA-13: colar "05 de maio" em "Mês" deixa "05"', async () => {
      const user = userEvent.setup();
      montar();

      await user.click(campos().mes);
      await user.paste('05 de maio');

      expect(campos().mes).toHaveValue('05');
      soAlgarismosNoTamanho();
    });
  });

  describe('avanço e volta do foco (ajuste do usuário do PR 4)', () => {
    it('RF-01 / CA-13: ao "Dia" passar a 2 algarismos, o foco vai para "Mês"; ao "Mês" passar a 2, vai para "Ano"', async () => {
      const user = userEvent.setup();
      montar();

      await user.click(campos().dia);
      await user.keyboard('0');
      expect(campos().dia).toHaveFocus();
      await user.keyboard('7');
      expect(campos().mes).toHaveFocus();
      await user.keyboard('1');
      expect(campos().mes).toHaveFocus();
      await user.keyboard('2');
      expect(campos().ano).toHaveFocus();
      await user.keyboard('2000');

      expect(recebidos.at(-1)).toEqual({ dia: '07', mes: '12', ano: '2000' });
    });

    // revisão de experiência: o campo que recebe o foco no avanço fica com o conteúdo selecionado, e o que se digita o substitui
    it('RF-01 / CA-13: com "02" em "Mês", completar "Dia" com "10" leva o foco a "Mês" com "02" selecionado, e digitar "05" deixa "05"', async () => {
      const user = userEvent.setup();
      montar({ dia: '', mes: '02', ano: '' });

      await user.click(campos().dia);
      await user.keyboard('10');

      expect(campos().mes).toHaveFocus();
      expect([campos().mes.selectionStart, campos().mes.selectionEnd]).toEqual([0, 2]);

      await user.keyboard('05');

      expect(campos().mes).toHaveValue('05');
      expect(recebidos.at(-1)).toEqual({ dia: '10', mes: '05', ano: '' });
    });

    it('RF-01 / CA-13: com "90" em "Ano", completar "Mês" leva o foco a "Ano" com "90" selecionado, e digitar "1990" deixa "1990"', async () => {
      const user = userEvent.setup();
      montar({ dia: '10', mes: '', ano: '90' });

      await user.click(campos().mes);
      await user.keyboard('05');

      expect(campos().ano).toHaveFocus();
      expect([campos().ano.selectionStart, campos().ano.selectionEnd]).toEqual([0, 2]);

      await user.keyboard('1990');

      expect(campos().ano).toHaveValue('1990');
      expect(recebidos.at(-1)).toEqual({ dia: '10', mes: '05', ano: '1990' });
    });

    it('RF-01 / CA-13: com "Dia" já com 2 algarismos, voltar a ele e digitar não leva o foco para "Mês" (só a passagem de menos de 2 para 2 avança)', async () => {
      const user = userEvent.setup();
      montar({ dia: '07', mes: '', ano: '' });

      await user.click(campos().dia);
      await user.keyboard('9');

      expect(campos().dia).toHaveValue('07');
      expect(campos().dia).toHaveFocus();
    });

    it('RF-01 / CA-13: "Ano" com 4 algarismos não leva o foco a lugar nenhum', async () => {
      const user = userEvent.setup();
      montar();

      await user.click(campos().ano);
      await user.keyboard('1990');

      expect(campos().ano).toHaveFocus();
    });

    it('RF-01 / CA-13: Backspace em "Ano" vazio volta o foco para "Mês", e em "Mês" vazio, para "Dia", sem apagar nada', async () => {
      const user = userEvent.setup();
      montar({ dia: '07', mes: '', ano: '' });

      await user.click(campos().ano);
      await user.keyboard('{Backspace}');
      expect(campos().mes).toHaveFocus();
      await user.keyboard('{Backspace}');
      expect(campos().dia).toHaveFocus();

      expect(campos().dia).toHaveValue('07');
      expect(recebidos).toEqual([]);
    });

    it('RF-01 / CA-13: Backspace em campo com valor apaga um algarismo e o foco fica nele', async () => {
      const user = userEvent.setup();
      montar({ dia: '07', mes: '12', ano: '' });

      await user.click(campos().mes);
      await user.keyboard('{Backspace}');

      expect(campos().mes).toHaveValue('1');
      expect(campos().mes).toHaveFocus();
      expect(recebidos.at(-1)).toEqual({ dia: '07', mes: '1', ano: '' });
    });

    it('RF-01 / CA-13: Backspace em "Dia" vazio não faz nada', async () => {
      const user = userEvent.setup();
      montar();

      await user.click(campos().dia);
      await user.keyboard('{Backspace}');

      expect(campos().dia).toHaveFocus();
      expect(recebidos).toEqual([]);
    });
  });

  describe('data inteira colada (ajuste do usuário do PR 4)', () => {
    it.each([
      ['Dia', '07/12/2000'],
      ['Mês', '07/12/2000'],
      ['Ano', '07/12/2000'],
      ['Dia', '07122000'],
      ['Mês', '07122000'],
      ['Ano', '07122000'],
      ['Dia', '  07/12/2000  '],
      // revisão de experiência: dia e mês com 1 ou 2 algarismos, separados por /, -, . ou espaço
      ['Dia', '7/12/2000'],
      ['Mês', '07-12-2000'],
      ['Ano', '07.12.2000'],
      ['Dia', '07 12 2000'],
    ])('RF-01 / CA-13: colar em "%s" o texto "%s" preenche os três numa só chamada de aoMudar, com o foco onde estava', async (rotulo, colado) => {
      const user = userEvent.setup();
      montar();
      const alvo = screen.getByLabelText(rotulo);

      await user.click(alvo);
      await user.paste(colado);

      expect(recebidos).toEqual([{ dia: '07', mes: '12', ano: '2000' }]);
      expect(campos().dia).toHaveValue('07');
      expect(campos().mes).toHaveValue('12');
      expect(campos().ano).toHaveValue('2000');
      expect(alvo).toHaveFocus();
    });

    it.each([
      ['7/1/2000', { dia: '07', mes: '01', ano: '2000' }],
      ['7-1-2000', { dia: '07', mes: '01', ano: '2000' }],
      ['07.1.2000', { dia: '07', mes: '01', ano: '2000' }],
      ['7 12 2000', { dia: '07', mes: '12', ano: '2000' }],
    ])('RF-01 / CA-13: colar "%s" põe zero à esquerda no dia e no mês de 1 algarismo, numa só chamada de aoMudar', async (colado, esperado) => {
      const user = userEvent.setup();
      montar();

      await user.click(campos().mes);
      await user.paste(colado);

      expect(recebidos).toEqual([esperado]);
    });

    it('RF-01 / CA-13: colar a data inteira substitui o que já havia nos três campos', async () => {
      const user = userEvent.setup();
      montar({ dia: '1', mes: '1', ano: '19' });

      await user.click(campos().mes);
      await user.paste('07/12/2000');

      expect(recebidos).toEqual([{ dia: '07', mes: '12', ano: '2000' }]);
    });

    it.each([
      ['Dia', '10/05/19', { dia: '10', mes: '', ano: '' }],
      ['Dia', '7/12/20', { dia: '71', mes: '', ano: '' }],
      ['Dia', '123/12/2000', { dia: '12', mes: '', ano: '' }],
      ['Ano', '1990-05-10', { dia: '', mes: '', ano: '1990' }],
    ])('RF-01 / CA-13: colar em "%s" o texto "%s", que não é dd/mm/aaaa nem ddmmaaaa, segue a regra do campo', async (rotulo, colado, esperado) => {
      const user = userEvent.setup();
      montar();

      await user.click(screen.getByLabelText(rotulo));
      await user.paste(colado);

      expect(recebidos.at(-1)).toEqual(esperado);
      soAlgarismosNoTamanho();
    });
  });

  describe('saída do grupo (ajuste do usuário do PR 4)', () => {
    it('RF-01 / CA-13: ir de "Dia" para "Mês" e "Ano", por Tab, pelo avanço automático ou por clique, não chama aoSairDoGrupo', async () => {
      const user = userEvent.setup();
      montar();

      await user.click(campos().dia);
      await user.keyboard('07');
      await user.click(campos().ano);
      await user.click(campos().dia);
      await user.tab();
      await user.tab();

      expect(campos().ano).toHaveFocus();
      expect(saidas).toEqual([]);
    });

    it('RF-01 / CA-13: o foco sair do grupo por Tab chama aoSairDoGrupo uma vez', async () => {
      const user = userEvent.setup();
      montar();
      await user.click(campos().ano);

      await user.tab();

      expect(screen.getByRole('button', { name: 'Fora do grupo' })).toHaveFocus();
      expect(saidas).toEqual(['saiu']);
    });

    it('RF-01 / CA-13: clicar fora do grupo (o foco vai para o corpo da página) chama aoSairDoGrupo', async () => {
      const user = userEvent.setup();
      montar();
      await user.click(campos().mes);

      await user.click(document.body);

      expect(saidas).toEqual(['saiu']);
    });

    it('RF-01 / CA-13: digitar nos campos não chama aoSairDoGrupo', async () => {
      const user = userEvent.setup();
      montar();

      await user.type(campos().ano, '19');

      expect(saidas).toEqual([]);
    });
  });
});
