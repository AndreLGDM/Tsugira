import { useState } from 'react';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import CampoDeDataEHora from './CampoDeDataEHora';

// classes.md, "Frontend da fatia 4": CampoDeDataEHora({ nome, legenda, dica, comHora, valores, aoMudar, aoSairDoGrupo, erro }), no padrão
// do CampoDataDeNascimento: só algarismos, avanço do foco, colar a data inteira, Backspace volta, aoSairDoGrupo só quando o foco sai
// do grupo. Não valida nem monta a data (RNF-10 / CA-11; UC-15, "Na tela").
const contem = (texto) => new RegExp(texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
const VAZIO_DATA = { dia: '', mes: '', ano: '' };
const VAZIO_DATA_E_HORA = { dia: '', mes: '', ano: '', hora: '', minuto: '' };
const DICA_INICIO = 'Data e horário em que a oportunidade começa.';

const grupo = (legenda) => screen.getByRole('group', { name: contem(legenda) });
const campo = (legenda, rotulo) => within(grupo(legenda)).getByLabelText(new RegExp(`^${rotulo}`));

let recebidos;
let saidas;
// com estado, como a OportunidadeFormPage: aoMudar recebe sempre o objeto inteiro; um botão fora do grupo recebe o foco
function ComEstado({ comHora = false, inicial }) {
  const [valores, setValores] = useState(inicial ?? (comHora ? VAZIO_DATA_E_HORA : VAZIO_DATA));
  return (
    <>
      <CampoDeDataEHora
        nome={comHora ? 'inicio' : 'prazo'}
        legenda={comHora ? 'Início' : 'Prazo'}
        dica={comHora ? DICA_INICIO : undefined}
        comHora={comHora}
        valores={valores}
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
function montar(props) {
  recebidos = [];
  saidas = [];
  return render(<ComEstado {...props} />);
}

describe('CampoDeDataEHora', () => {
  it('RNF-10 / CA-11: sem hora, agrupa Dia, Mês e Ano sob a legenda, sem o seletor nativo de data', () => {
    const { container } = montar();

    const prazo = grupo('Prazo');
    expect(prazo.tagName).toBe('FIELDSET');
    for (const rotulo of ['Dia', 'Mês', 'Ano']) expect(prazo).toContainElement(campo('Prazo', rotulo));
    expect(within(prazo).queryByLabelText(/^Hora/)).not.toBeInTheDocument();
    expect(within(prazo).queryByLabelText(/^Minuto/)).not.toBeInTheDocument();
    expect(container.querySelector('input[type="date"], input[type="datetime-local"], input[type="time"]')).toBeNull();
  });

  it.each([
    ['Dia', 'inicio-dia'],
    ['Mês', 'inicio-mes'],
    ['Ano', 'inicio-ano'],
    ['Hora', 'inicio-hora'],
    ['Minuto', 'inicio-minuto'],
  ])('RNF-10 / CA-9, CA-11: com hora, "%s" tem id "%s", teclado numérico e autocomplete="off"', (rotulo, id) => {
    montar({ comHora: true });

    const elemento = campo('Início', rotulo);
    expect(elemento).toHaveAttribute('id', id);
    expect(elemento).toHaveAttribute('inputmode', 'numeric');
    expect(elemento).toHaveAttribute('autocomplete', 'off');
  });

  it('RNF-10 / CA-11: dois grupos na mesma tela não repetem id', () => {
    recebidos = [];
    saidas = [];
    const { container } = render(
      <>
        <ComEstado />
        <ComEstado comHora />
      </>,
    );

    const ids = [...container.querySelectorAll('input')].map((elemento) => elemento.id);
    expect(ids).toEqual(expect.arrayContaining(['prazo-dia', 'prazo-mes', 'prazo-ano', 'inicio-dia', 'inicio-mes', 'inicio-ano', 'inicio-hora', 'inicio-minuto']));
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('RNF-10 / CA-11: digitar 05, 01, 2027, 14 e 00 avança o foco de campo em campo e chega à página como o objeto inteiro', async () => {
    const user = userEvent.setup();
    montar({ comHora: true });

    await user.click(campo('Início', 'Dia'));
    await user.keyboard('05');
    expect(campo('Início', 'Mês')).toHaveFocus();
    await user.keyboard('01');
    expect(campo('Início', 'Ano')).toHaveFocus();
    await user.keyboard('2027');
    expect(campo('Início', 'Hora')).toHaveFocus();
    await user.keyboard('14');
    expect(campo('Início', 'Minuto')).toHaveFocus();
    await user.keyboard('00');

    expect(recebidos.at(-1)).toEqual({ dia: '05', mes: '01', ano: '2027', hora: '14', minuto: '00' });
  });

  it('RNF-10 / CA-11: sem hora, aoMudar recebe { dia, mes, ano }', async () => {
    const user = userEvent.setup();
    montar();

    await user.type(campo('Prazo', 'Dia'), '31');
    await user.type(campo('Prazo', 'Mês'), '12');
    await user.type(campo('Prazo', 'Ano'), '2026');

    expect(recebidos.at(-1)).toEqual({ dia: '31', mes: '12', ano: '2026' });
  });

  it('RNF-10 / CA-11: só algarismos, até o tamanho de cada campo', async () => {
    const user = userEvent.setup();
    montar({ comHora: true });

    await user.type(campo('Início', 'Hora'), '1a€4');

    expect(campo('Início', 'Hora')).toHaveValue('14');
    recebidos.forEach((valores) => Object.values(valores).forEach((valor) => expect(valor).toMatch(/^\d*$/)));
  });

  it('RNF-10 / CA-11, RF-01 / CA-13: colar a data inteira em "Dia" preenche dia, mês e ano', async () => {
    const user = userEvent.setup();
    montar();

    await user.click(campo('Prazo', 'Dia'));
    await user.paste('31/12/2026');

    expect(campo('Prazo', 'Dia')).toHaveValue('31');
    expect(campo('Prazo', 'Mês')).toHaveValue('12');
    expect(campo('Prazo', 'Ano')).toHaveValue('2026');
  });

  it('RNF-10 / CA-11: Backspace em campo vazio volta ao campo anterior', async () => {
    const user = userEvent.setup();
    montar({ comHora: true, inicial: { dia: '05', mes: '01', ano: '2027', hora: '', minuto: '' } });

    await user.click(campo('Início', 'Hora'));
    await user.keyboard('{Backspace}');

    expect(campo('Início', 'Ano')).toHaveFocus();
  });

  it('RNF-10 / CA-11: o conteúdo do campo que recebe o foco pelo avanço fica selecionado', async () => {
    const user = userEvent.setup();
    montar({ inicial: { dia: '', mes: '12', ano: '2026' } });

    await user.click(campo('Prazo', 'Dia'));
    await user.keyboard('31');

    const mes = campo('Prazo', 'Mês');
    expect(mes).toHaveFocus();
    expect([mes.selectionStart, mes.selectionEnd]).toEqual([0, 2]);
  });

  it('RNF-10 / CA-11, CA-13: aoSairDoGrupo só é chamado quando o foco sai do grupo, não entre os campos dele', async () => {
    const user = userEvent.setup();
    montar();

    await user.click(campo('Prazo', 'Dia'));
    await user.click(campo('Prazo', 'Mês'));
    await user.click(campo('Prazo', 'Ano'));
    expect(saidas).toHaveLength(0);

    await user.click(screen.getByRole('button', { name: 'Fora do grupo' }));

    expect(saidas).toHaveLength(1);
  });

  it('RNF-10 / CA-10, CA-11: a dica termina com ponto e descreve os campos; o erro aparece uma vez, ligado a eles', () => {
    render(
      <CampoDeDataEHora
        nome="inicio"
        legenda="Início"
        dica={DICA_INICIO}
        comHora
        valores={{ dia: '05', mes: '01', ano: '2027', hora: '', minuto: '' }}
        aoMudar={() => {}}
        aoSairDoGrupo={() => {}}
        erro="Informe a hora e o minuto."
      />,
    );

    expect(screen.getAllByText('Informe a hora e o minuto.')).toHaveLength(1);
    for (const rotulo of ['Dia', 'Mês', 'Ano', 'Hora', 'Minuto']) {
      const elemento = campo('Início', rotulo);
      expect(elemento).toHaveAccessibleDescription(contem(DICA_INICIO));
      expect(elemento).toHaveAccessibleDescription(contem('Informe a hora e o minuto.'));
    }
    expect(screen.getByText(DICA_INICIO).textContent.trim()).toMatch(/\.$/);
  });

  it('RNF-10 / CA-11: não valida: sem a prop erro, nenhum valor mostra mensagem', () => {
    render(
      <CampoDeDataEHora
        nome="inicio"
        legenda="Início"
        comHora
        valores={{ dia: '31', mes: '2', ano: '27', hora: '25', minuto: '61' }}
        aoMudar={() => {}}
        aoSairDoGrupo={() => {}}
      />,
    );

    expect(screen.queryByText(/Informe/)).not.toBeInTheDocument();
  });

  // /gate da fatia 4, rodada 1 (S3): colar o horário inteiro e, depois de colar a data, seguir para a hora
  it('RNF-10 / CA-11: colar "14:30" em "Hora" preenche a hora e o minuto', async () => {
    const user = userEvent.setup();
    montar({ comHora: true });

    await user.click(campo('Início', 'Hora'));
    await user.paste('14:30');

    expect(campo('Início', 'Hora')).toHaveValue('14');
    expect(campo('Início', 'Minuto')).toHaveValue('30');
    expect(recebidos.at(-1)).toEqual(expect.objectContaining({ hora: '14', minuto: '30' }));
  });

  it('RNF-10 / CA-11: no início, colar a data inteira em "Dia" preenche dia, mês e ano e leva o foco a "Hora"', async () => {
    const user = userEvent.setup();
    montar({ comHora: true });

    await user.click(campo('Início', 'Dia'));
    await user.paste('05/01/2027');

    expect(campo('Início', 'Dia')).toHaveValue('05');
    expect(campo('Início', 'Mês')).toHaveValue('01');
    expect(campo('Início', 'Ano')).toHaveValue('2027');
    expect(campo('Início', 'Hora')).toHaveFocus();
  });
  // Fase 6 (item 2 de cenarios/fase-6.md; RNF-10 / CA-11, RF-01 / CA-13, RS-34): os formatos do PR 4 continuam, entra aaaa-mm-dd e, no
  // início, a data com o horário (dd/mm/aaaa hh:mm); o texto com outros caracteres que não fecha um formato não preenche nada e mostra a
  // mensagem junto do grupo, até a próxima mudança
  describe('colagem da data (Fase 6)', () => {
    const NAO_ENTENDEMOS = 'Não entendemos a data colada. Digite o dia, o mês e o ano.';

    it.each([
      ['31/12/2026'],
      ['31-12-2026'],
      ['31.12.2026'],
      ['31 12 2026'],
      ['31122026'],
      ['2026-12-31'],
    ])('RNF-10 / CA-11: no prazo, colar "%s" em "Mês" preenche dia 31, mês 12 e ano 2026', async (colado) => {
      const user = userEvent.setup();
      montar();

      await user.click(campo('Prazo', 'Mês'));
      await user.paste(colado);

      expect(recebidos).toEqual([{ dia: '31', mes: '12', ano: '2026' }]);
      expect(screen.queryByText(NAO_ENTENDEMOS)).not.toBeInTheDocument();
    });

    it('RNF-10 / CA-11: no prazo, colar "5/1/2027" põe zero à esquerda no dia e no mês', async () => {
      const user = userEvent.setup();
      montar();

      await user.click(campo('Prazo', 'Dia'));
      await user.paste('5/1/2027');

      expect(recebidos).toEqual([{ dia: '05', mes: '01', ano: '2027' }]);
    });

    it('RNF-10 / CA-11: no início, colar "2027-01-05" em "Dia" preenche dia, mês e ano e leva o foco a "Hora"', async () => {
      const user = userEvent.setup();
      montar({ comHora: true });

      await user.click(campo('Início', 'Dia'));
      await user.paste('2027-01-05');

      expect(recebidos).toEqual([{ dia: '05', mes: '01', ano: '2027', hora: '', minuto: '' }]);
      expect(campo('Início', 'Hora')).toHaveFocus();
    });

    it.each([
      ['Dia', '05/01/2027 14:30'],
      ['Mês', '5/1/2027 14:30'],
      ['Ano', '05/01/2027 14:30'],
    ])('RNF-10 / CA-11: no início, colar em "%s" a data com o horário "%s" preenche os cinco campos, com o foco onde estava', async (rotulo, colado) => {
      const user = userEvent.setup();
      montar({ comHora: true });
      const alvo = campo('Início', rotulo);

      await user.click(alvo);
      await user.paste(colado);

      expect(recebidos).toEqual([{ dia: '05', mes: '01', ano: '2027', hora: '14', minuto: '30' }]);
      expect(campo('Início', 'Hora')).toHaveValue('14');
      expect(campo('Início', 'Minuto')).toHaveValue('30');
      expect(alvo).toHaveFocus();
      expect(screen.queryByText(NAO_ENTENDEMOS)).not.toBeInTheDocument();
    });

    it.each([['05/01/27'], ['2027-1-5'], ['05/01/2027 às 14:30'], ['5 de janeiro de 2027'], ['2027/01/05']])(
      'RNF-10 / CA-11, RS-34: no início, colar "%s" em "Dia" não preenche nada e mostra a mensagem junto do grupo',
      async (colado) => {
        const user = userEvent.setup();
        montar({ comHora: true });

        await user.click(campo('Início', 'Dia'));
        await user.paste(colado);

        expect(recebidos).toEqual([]);
        for (const rotulo of ['Dia', 'Mês', 'Ano', 'Hora', 'Minuto']) expect(campo('Início', rotulo)).toHaveValue('');
        expect(within(grupo('Início')).getByText(NAO_ENTENDEMOS)).toBeInTheDocument();
        expect(campo('Início', 'Dia')).toHaveFocus();
      },
    );

    // correção do /gate da Fase 6: dia de 1 a 31, mês de 1 a 12 e ano de 1900 a 2100; "20081202" (ano 1202) e "20270105" (mês 27) eram
    // lidos como ddmmaaaa
    it.each([
      ['Prazo', 'Dia', '20081202'],
      ['Prazo', 'Ano', '20270105'],
      ['Prazo', 'Mês', '32/12/2026'],
      ['Prazo', 'Mês', '31/13/2026'],
      ['Prazo', 'Ano', '31/12/1899'],
      ['Prazo', 'Ano', '31/12/2101'],
      ['Início', 'Dia', '20081202'],
      ['Início', 'Mês', '20270105'],
      ['Início', 'Dia', '05/13/2027 14:30'],
    ])('RNF-10 / CA-11, RS-34: em "%s", colar em "%s" o texto "%s", fora da faixa, não preenche nada e mostra a mensagem junto do grupo', async (legenda, rotulo, colado) => {
      const user = userEvent.setup();
      const comHora = legenda === 'Início';
      montar({ comHora });

      await user.click(campo(legenda, rotulo));
      await user.paste(colado);

      expect(recebidos).toEqual([]);
      for (const nome of comHora ? ['Dia', 'Mês', 'Ano', 'Hora', 'Minuto'] : ['Dia', 'Mês', 'Ano']) expect(campo(legenda, nome)).toHaveValue('');
      expect(within(grupo(legenda)).getByText(NAO_ENTENDEMOS)).toBeInTheDocument();
    });

    it.each([['Hora'], ['Minuto']])('RNF-10 / CA-11: no início, colar "5/1/2027 9:30" em "%s" preenche os cinco campos, com zero à esquerda', async (rotulo) => {
      const user = userEvent.setup();
      montar({ comHora: true });

      await user.click(campo('Início', rotulo));
      await user.paste('5/1/2027 9:30');

      expect(recebidos).toEqual([{ dia: '05', mes: '01', ano: '2027', hora: '09', minuto: '30' }]);
      expect(screen.queryByText(NAO_ENTENDEMOS)).not.toBeInTheDocument();
    });

    it('RNF-10 / CA-11: no prazo, que não tem horário, colar "05/01/2027 14:30" não preenche nada e mostra a mensagem', async () => {
      const user = userEvent.setup();
      montar();

      await user.click(campo('Prazo', 'Dia'));
      await user.paste('05/01/2027 14:30');

      expect(recebidos).toEqual([]);
      for (const rotulo of ['Dia', 'Mês', 'Ano']) expect(campo('Prazo', rotulo)).toHaveValue('');
      expect(within(grupo('Prazo')).getByText(NAO_ENTENDEMOS)).toBeInTheDocument();
    });

    it('RNF-10 / CA-11: a mensagem sai na próxima mudança em qualquer campo do grupo', async () => {
      const user = userEvent.setup();
      montar({ comHora: true });

      await user.click(campo('Início', 'Dia'));
      await user.paste('05/01/27');
      expect(within(grupo('Início')).getByText(NAO_ENTENDEMOS)).toBeInTheDocument();

      await user.type(campo('Início', 'Minuto'), '3');

      expect(screen.queryByText(NAO_ENTENDEMOS)).not.toBeInTheDocument();
    });

    it('RNF-10 / CA-11: colar só algarismos segue a regra do campo, sem a mensagem', async () => {
      const user = userEvent.setup();
      montar();

      await user.click(campo('Prazo', 'Ano'));
      await user.paste('2026');

      expect(campo('Prazo', 'Ano')).toHaveValue('2026');
      expect(screen.queryByText(NAO_ENTENDEMOS)).not.toBeInTheDocument();
    });

    it('RNF-10 / CA-11: colar "14:30" em "Hora" continua preenchendo a hora e o minuto, sem a mensagem', async () => {
      const user = userEvent.setup();
      montar({ comHora: true });

      await user.click(campo('Início', 'Hora'));
      await user.paste('14:30');

      expect(recebidos.at(-1)).toEqual(expect.objectContaining({ hora: '14', minuto: '30' }));
      expect(screen.queryByText(NAO_ENTENDEMOS)).not.toBeInTheDocument();
    });
  });
});
