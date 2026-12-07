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

    // Fase 6 (item 2 de cenarios/fase-6.md): texto colado com outros caracteres que não fecha uma data não preenche nada (ver
    // "colagem recusada"); só algarismos seguem a regra do campo, cortados no tamanho dele
    it.each([
      ['10', '10'],
      ['123', '12'],
    ])('RF-01 / CA-13: colar "%s", só algarismos, em "Dia" deixa "%s"', async (colado, esperado) => {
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
      ['199005', '1990'],
      ['  2000 ', '2000'],
    ])('RF-01 / CA-13: colar "%s", só algarismos, em "Ano" deixa "%s"', async (colado, esperado) => {
      const user = userEvent.setup();
      montar();

      await user.click(campos().ano);
      await user.paste(colado);

      expect(campos().ano).toHaveValue(esperado);
      soAlgarismosNoTamanho();
    });

    // Fase 6: o exemplo do requisito passou a ser "05"; "05 de maio" é recusado (ver "colagem recusada")
    it('RF-01 / CA-13: colar "05" em "Mês" deixa "05"', async () => {
      const user = userEvent.setup();
      montar();

      await user.click(campos().mes);
      await user.paste('05');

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
      // Fase 6 (item 2 de cenarios/fase-6.md): aaaa-mm-dd, com mês e dia de 2 algarismos
      ['Dia', '2000-12-07'],
      ['Mês', '2000-12-07'],
      ['Ano', '2000-12-07'],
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

    // Fase 6: "1990-05-10" deixou de seguir a regra do campo (dava só "1990" em "Ano") e passou a preencher os três
    it('RF-01 / CA-13: colar "1990-05-10" em "Ano" preenche dia "10", mês "05" e ano "1990", numa só chamada de aoMudar', async () => {
      const user = userEvent.setup();
      montar();

      await user.click(campos().ano);
      await user.paste('1990-05-10');

      expect(recebidos).toEqual([{ dia: '10', mes: '05', ano: '1990' }]);
      expect(campos().ano).toHaveFocus();
    });

    // 1ª rodada do /gate da Fase 7: a colagem chega marcada (segundo argumento true), para a página conferir na hora também quando
    // só uma parte muda; o que se digita não leva a marca
    it('RF-01 / CA-13, RF-02 / CA-10: com 15/05/1990, colar 15/05/1890 (só o ano muda) chama aoMudar(data, true); digitar não marca colagem', async () => {
      const aoMudar = vi.fn();
      const user = userEvent.setup();
      render(<CampoDataDeNascimento dia="15" mes="05" ano="1990" aoMudar={aoMudar} aoSairDoGrupo={() => {}} />);

      await user.click(campos().dia);
      await user.paste('15/05/1890');

      expect(aoMudar).toHaveBeenCalledOnce();
      expect(aoMudar).toHaveBeenCalledWith({ dia: '15', mes: '05', ano: '1890' }, true);

      aoMudar.mockClear();
      await user.type(campos().ano, '1');

      expect(aoMudar).toHaveBeenCalled();
      aoMudar.mock.calls.forEach((chamada) => expect(chamada[1]).not.toBe(true));
    });
  });

  // Fase 6 (item 2 de cenarios/fase-6.md; RF-01 / CA-13, RS-34): texto com outros caracteres que não fecha uma data inteira não
  // preenche nada, nem o campo em que se colou, e mostra junto do grupo a mensagem, que sai na próxima mudança em qualquer campo
  describe('colagem recusada (Fase 6, RS-34)', () => {
    const NAO_ENTENDEMOS = 'Não entendemos a data colada. Digite o dia, o mês e o ano.';
    const grupo = () => screen.getByRole('group', { name: /Data de nascimento/ });

    it.each([
      ['Dia', '10/05/00'],
      ['Mês', '2000-5-10'],
      ['Ano', '2000/12/07'],
      ['Dia', '10 de maio de 2000'],
      // antes da Fase 6, estes seguiam a regra do campo
      ['Dia', '10/05/19'],
      ['Dia', '7/12/20'],
      ['Dia', '123/12/2000'],
      ['Dia', '1a€ 😀0'],
      ['Dia', '1a2b3'],
      ['Ano', '19a90x5'],
      ['Mês', '05 de maio'],
    ])('RF-01 / CA-13: colar em "%s" o texto "%s" não preenche nenhum campo e mostra a mensagem junto da data', async (rotulo, colado) => {
      const user = userEvent.setup();
      montar();

      await user.click(screen.getByLabelText(rotulo));
      await user.paste(colado);

      expect(recebidos).toEqual([]);
      expect(campos().dia).toHaveValue('');
      expect(campos().mes).toHaveValue('');
      expect(campos().ano).toHaveValue('');
      expect(within(grupo()).getByText(NAO_ENTENDEMOS)).toBeInTheDocument();
    });

    it.each([['02/12/08'], ['08-12-02'], ['12/2008'], ['2 dez 2008']])(
      'RS-34: colar data com ano de 2 algarismos ou que não fecha uma data inteira não preenche nada (%s)',
      async (colado) => {
        const user = userEvent.setup();
        montar();

        await user.click(campos().dia);
        await user.paste(colado);

        expect(recebidos).toEqual([]);
        for (const elemento of Object.values(campos())) expect(elemento).toHaveValue('');
        expect(within(grupo()).getByText(NAO_ENTENDEMOS)).toBeInTheDocument();
      },
    );

    // correção do /gate da Fase 6: a data colada só é aceita com dia de 1 a 31, mês de 1 a 12 e ano de 1900 a 2100; "20270105" (mês 27)
    // era lido como ddmmaaaa. Fase 7 (RF-01 / CA-13 revisto, F7-12): na data de nascimento, dia e mês válidos com ano de 4 algarismos fora
    // de 1900 a 2100 preenchem os três campos ("20081202", "10/05/1899" e "10/05/2101" saíram desta lista; ver o describe da Fase 7)
    it.each([
      ['Dia', '20270105'],
      ['Ano', '20270105'],
      ['Dia', '32/01/2000'],
      ['Dia', '00/01/2000'],
      ['Mês', '10/13/2000'],
      ['Mês', '10/00/2000'],
    ])('RF-01 / CA-13, RS-34: colar em "%s" o texto "%s", fora da faixa (dia 1 a 31, mês 1 a 12, ano 1900 a 2100), não preenche nada e mostra a mensagem', async (rotulo, colado) => {
      const user = userEvent.setup();
      montar();

      await user.click(screen.getByLabelText(rotulo));
      await user.paste(colado);

      expect(recebidos).toEqual([]);
      for (const elemento of Object.values(campos())) expect(elemento).toHaveValue('');
      expect(within(grupo()).getByText(NAO_ENTENDEMOS)).toBeInTheDocument();
    });

    it.each([
      ['01/01/1900', { dia: '01', mes: '01', ano: '1900' }],
      ['31/12/2100', { dia: '31', mes: '12', ano: '2100' }],
      ['31122000', { dia: '31', mes: '12', ano: '2000' }],
    ])('RF-01 / CA-13, RS-34: colar "%s", nos limites da faixa, preenche os três', async (colado, esperado) => {
      const user = userEvent.setup();
      montar();

      await user.click(campos().dia);
      await user.paste(colado);

      expect(recebidos).toEqual([esperado]);
      expect(screen.queryByText(NAO_ENTENDEMOS)).not.toBeInTheDocument();
    });

    it('RS-34: colar 2008-12-02 e 02/12/2008 dão a mesma data', async () => {
      const user = userEvent.setup();
      montar();

      await user.click(campos().dia);
      await user.paste('2008-12-02');
      await user.click(campos().mes);
      await user.paste('02/12/2008');

      expect(recebidos).toEqual([
        { dia: '02', mes: '12', ano: '2008' },
        { dia: '02', mes: '12', ano: '2008' },
      ]);
      expect(screen.queryByText(NAO_ENTENDEMOS)).not.toBeInTheDocument();
    });

    it('RF-01 / CA-13: a colagem recusada não apaga o que já estava nos campos', async () => {
      const user = userEvent.setup();
      montar({ dia: '10', mes: '05', ano: '' });

      await user.click(campos().ano);
      await user.paste('10/05/00');

      expect(recebidos).toEqual([]);
      expect(campos().dia).toHaveValue('10');
      expect(campos().mes).toHaveValue('05');
      expect(campos().ano).toHaveValue('');
      expect(within(grupo()).getByText(NAO_ENTENDEMOS)).toBeInTheDocument();
    });

    it.each([['Dia'], ['Mês'], ['Ano']])('RF-01 / CA-13: a mensagem sai na próxima mudança em "%s"', async (rotulo) => {
      const user = userEvent.setup();
      montar();

      await user.click(campos().dia);
      await user.paste('10 de maio de 2000');
      expect(within(grupo()).getByText(NAO_ENTENDEMOS)).toBeInTheDocument();

      await user.type(screen.getByLabelText(rotulo), '1');

      expect(screen.queryByText(NAO_ENTENDEMOS)).not.toBeInTheDocument();
    });

    it('RF-01 / CA-13: uma colagem aceita depois da recusada tira a mensagem e preenche os três', async () => {
      const user = userEvent.setup();
      montar();

      await user.click(campos().dia);
      await user.paste('10/05/00');
      await user.paste('10/05/2000');

      expect(recebidos).toEqual([{ dia: '10', mes: '05', ano: '2000' }]);
      expect(screen.queryByText(NAO_ENTENDEMOS)).not.toBeInTheDocument();
    });

    it('RF-01 / CA-13: colar só algarismos que não formam uma data não mostra a mensagem', async () => {
      const user = userEvent.setup();
      montar();

      await user.click(campos().mes);
      await user.paste('05');

      expect(campos().mes).toHaveValue('05');
      expect(screen.queryByText(NAO_ENTENDEMOS)).not.toBeInTheDocument();
    });

    it('RF-01 / CA-13: sem colagem recusada, a mensagem não aparece (nem com a prop erro de outra mensagem)', () => {
      renderizar({ erro: 'Informe o mês.' });

      expect(screen.queryByText(NAO_ENTENDEMOS)).not.toBeInTheDocument();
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

// Fase 7 (RF-01 / CA-13 revisto, RF-02 / CA-10; F7-12): na data de nascimento, dia e mês válidos com ano de 4 algarismos fora de 1900 a 2100
// preenchem os três campos, para a página conferir na hora com validarData (a frase dos 120 anos ou a dos 18). Props sem mudança.
describe('CampoDataDeNascimento, Fase 7', () => {
  const NAO_ENTENDEMOS = 'Não entendemos a data colada. Digite o dia, o mês e o ano.';

  it.each([
    ['Dia', '01/01/1890', { dia: '01', mes: '01', ano: '1890' }],
    ['Mês', '20081202', { dia: '20', mes: '08', ano: '1202' }],
    ['Ano', '01/01/2200', { dia: '01', mes: '01', ano: '2200' }],
    ['Ano', '10/05/1899', { dia: '10', mes: '05', ano: '1899' }],
    ['Dia', '10/05/2101', { dia: '10', mes: '05', ano: '2101' }],
  ])('RF-01 / CA-13: colar 01/01/1890, 20081202 ou 01/01/2200 preenche os três campos (em "%s", "%s")', async (rotulo, colado, esperado) => {
    const user = userEvent.setup();
    montar();
    const alvo = screen.getByLabelText(rotulo);

    await user.click(alvo);
    await user.paste(colado);

    expect(recebidos).toEqual([esperado]);
    expect(campos().dia).toHaveValue(esperado.dia);
    expect(campos().mes).toHaveValue(esperado.mes);
    expect(campos().ano).toHaveValue(esperado.ano);
    expect(alvo).toHaveFocus();
    expect(screen.queryByText(NAO_ENTENDEMOS)).not.toBeInTheDocument();
  });

  it('RF-01 / CA-13: colar 20270105 continua com a mensagem da colagem', async () => {
    const user = userEvent.setup();
    montar();

    await user.click(campos().dia);
    await user.paste('20270105');

    expect(recebidos).toEqual([]);
    for (const elemento of Object.values(campos())) expect(elemento).toHaveValue('');
    expect(screen.getByText(NAO_ENTENDEMOS)).toBeInTheDocument();
  });

  // RNF-10 / CA-23 e CA-20: a mensagem junto da data é aviso de erro, com o círculo com X (IconeDoAviso tipo="erro", data-icone="erro")
  it('RNF-10 / CA-23: a mensagem da data e a da colagem recusada mostram o ícone de erro, decorativo', async () => {
    const { container, unmount } = renderizar({ dia: '31', mes: '2', ano: '1990', erro: 'Informe uma data válida.' });
    const icones = container.querySelectorAll('#data-nascimento-erro svg');
    expect(icones).toHaveLength(1);
    expect(icones[0]).toHaveAttribute('data-icone', 'erro');
    expect(icones[0]).toHaveAttribute('aria-hidden', 'true');
    unmount();

    const user = userEvent.setup();
    montar();
    await user.click(campos().dia);
    await user.paste('10/05/00');

    const regiao = document.getElementById('data-nascimento-erro');
    expect(regiao).toHaveTextContent(NAO_ENTENDEMOS);
    expect(regiao.querySelector('svg[aria-hidden="true"]')).toHaveAttribute('data-icone', 'erro');
  });
});
