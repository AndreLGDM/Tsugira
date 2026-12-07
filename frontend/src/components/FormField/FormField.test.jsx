import { render, screen, within } from '@testing-library/react';
import FormField from './FormField';
import Alert from '../Alert/Alert';

describe('FormField', () => {
  it('RNF-09 / CA-3: com obrigatorio, o rótulo mostra "(obrigatório)" e o campo é anunciado como obrigatório', () => {
    render(<FormField id="email" label="E-mail" type="email" obrigatorio />);

    // "(obrigatório)" fica fora do nome acessível: quem anuncia é o aria-required
    const campo = screen.getByRole('textbox', { name: 'E-mail' });
    expect(campo).toHaveAttribute('aria-required', 'true');
    expect(campo.labels[0]).toHaveTextContent('(obrigatório)');
    expect(screen.getByText('(obrigatório)')).toBeVisible();
  });

  it('RNF-09 / CA-3: sem obrigatorio, não há a indicação nem aria-required', () => {
    render(<FormField id="link" label="Link" />);

    const campo = screen.getByRole('textbox', { name: 'Link' });
    expect(campo).not.toHaveAttribute('aria-required');
    expect(screen.queryByText('(obrigatório)')).not.toBeInTheDocument();
  });

  it('RNF-02: o erro fica ligado ao campo como descrição acessível e marca o campo como inválido', () => {
    render(<FormField id="email" label="E-mail" type="email" obrigatorio erro="Informe o e-mail." />);

    const campo = screen.getByRole('textbox', { name: 'E-mail' });
    expect(campo).toHaveAccessibleDescription('Erro: Informe o e-mail.');
    expect(campo).toHaveAttribute('aria-invalid', 'true');
  });

  it('RF-01 / CA-16, RS-02: o aviso aparece junto ao campo, em região aria-live="polite", ligado por aria-describedby e sem marcar o campo como inválido', () => {
    const { container } = render(<FormField id="senha" label="Senha" type="password" aviso="A senha não pode ter acentos." />);

    const campo = screen.getByLabelText('Senha');
    expect(campo).toHaveAccessibleDescription(/A senha não pode ter acentos\./);
    expect(campo).not.toHaveAttribute('aria-invalid');
    const regiao = container.querySelector('[aria-live="polite"]');
    expect(regiao).toHaveTextContent('A senha não pode ter acentos.');
  });

  it('RF-01 / CA-12, CA-16: a região do aviso existe sempre, vazia sem aviso, e passa a anunciar o aviso quando ele chega', () => {
    const { container, rerender } = render(<FormField id="senha" label="Senha" type="password" />);
    const regiao = container.querySelector('[aria-live="polite"]');
    expect(regiao).toBeInTheDocument();
    expect(regiao).toBeEmptyDOMElement();

    rerender(<FormField id="senha" label="Senha" type="password" aviso="As senhas ainda não são iguais." />);

    expect(container.querySelector('[aria-live="polite"]')).toBe(regiao);
    expect(regiao).toHaveTextContent('As senhas ainda não são iguais.');
  });

  it('RF-01 / CA-16: com erro, o aviso não aparece, para a mensagem não se repetir', () => {
    render(
      <FormField id="senha" label="Senha" type="password" erro="A senha não pode ter acentos." aviso="A senha não pode ter acentos." />,
    );

    expect(screen.getAllByText('A senha não pode ter acentos.')).toHaveLength(1);
    expect(screen.getByLabelText('Senha')).toHaveAttribute('aria-invalid', 'true');
  });

  // o estilo vem do CSS Module: o teste confere que a aparência muda (classe e ícone), não o nome da classe
  it('RF-01 / CA-9, CA-12, CA-16, RNF-10 / CA-10: o aviso aparece com ícone de alerta decorativo e aparência diferente da dica', () => {
    const { container } = render(<FormField id="nome" label="Nome" dica="Como você quer ser chamada." aviso="A senha pode ter até 72 caracteres." />);

    const regiao = container.querySelector('[aria-live="polite"]');
    const dica = screen.getByText('Como você quer ser chamada.');
    expect(regiao).toHaveTextContent('A senha pode ter até 72 caracteres.');
    expect(container.querySelectorAll('svg[aria-hidden="true"]')).toHaveLength(1);
    expect(regiao.className).not.toBe(dica.className);
  });

  it('RF-01 / CA-12, RNF-09 / CA-5: com sucesso, o aviso aparece com outro ícone e outra aparência que a do alerta', () => {
    const { container, rerender } = render(<FormField id="confirmacao" label="Confirmar senha" aviso="As senhas ainda não são iguais." />);
    const regiao = container.querySelector('[aria-live="polite"]');
    const classeDoAlerta = regiao.className;
    const iconeDoAlerta = container.querySelector('svg[aria-hidden="true"]').cloneNode(true);

    rerender(<FormField id="confirmacao" label="Confirmar senha" aviso="As senhas são iguais." sucesso />);

    expect(container.querySelector('[aria-live="polite"]')).toBe(regiao);
    expect(regiao).toHaveTextContent('As senhas são iguais.');
    expect(screen.getByLabelText('Confirmar senha')).toHaveAccessibleDescription(/As senhas são iguais\./);
    expect(container.querySelectorAll('svg[aria-hidden="true"]')).toHaveLength(1);
    expect(container.querySelector('svg[aria-hidden="true"]').isEqualNode(iconeDoAlerta)).toBe(false);
    expect(regiao.className).not.toBe(classeDoAlerta);
  });

  it('RF-01 / CA-16: sem aviso, não há ícone de alerta nem de sucesso', () => {
    const { container } = render(<FormField id="nome" label="Nome" sucesso />);

    expect(container.querySelector('svg[aria-hidden="true"]')).toBeNull();
  });

  // RNF-10 / CA-13 (revisão de experiência do PR 4): o erro com o ícone de alerta, numa região {id}-erro com aria-live="polite"
  // sempre presente, para a mensagem mostrada ao sair do campo ser anunciada
  describe('erro com ícone em região aria-live (RNF-10 / CA-13)', () => {
    it('RNF-10 / CA-13: a região {id}-erro existe sempre, com aria-live="polite", vazia e fora do aria-describedby sem erro', () => {
      const { container } = render(<FormField id="nome" label="Nome" dica="Como está no seu documento." />);

      const regiao = container.querySelector('#nome-erro');
      expect(regiao).not.toBeNull();
      expect(regiao).toHaveAttribute('aria-live', 'polite');
      expect(regiao).toBeEmptyDOMElement();
      expect(screen.getByLabelText('Nome').getAttribute('aria-describedby').split(' ')).not.toContain('nome-erro');
      expect(screen.getByLabelText('Nome')).not.toHaveAttribute('aria-invalid');
    });

    it('RNF-10 / CA-13: o erro chega na mesma região, com o ícone de alerta decorativo dos avisos, ligado ao campo e marcando-o como inválido', () => {
      const { container, rerender } = render(<FormField id="nome" label="Nome" />);
      const regiao = container.querySelector('#nome-erro');

      rerender(<FormField id="nome" label="Nome" erro="O nome deve ter de 2 a 120 caracteres." />);

      expect(container.querySelector('#nome-erro')).toBe(regiao);
      expect(regiao).toHaveTextContent('O nome deve ter de 2 a 120 caracteres.');
      const campo = screen.getByLabelText('Nome');
      expect(campo).toHaveAttribute('aria-invalid', 'true');
      expect(campo.getAttribute('aria-describedby').split(' ')).toContain('nome-erro');
      const { container: comAviso } = render(<FormField id="outro" label="Outro" aviso="Um aviso qualquer." />);
      const iconeDoErro = regiao.querySelector('svg[aria-hidden="true"]');
      expect(iconeDoErro).not.toBeNull();
      expect(iconeDoErro.isEqualNode(comAviso.querySelector('#outro-aviso svg[aria-hidden="true"]'))).toBe(true);
    });

    it('RNF-10 / CA-13: tirando o erro, a região fica vazia e sai do aria-describedby', () => {
      const { container, rerender } = render(<FormField id="email" label="E-mail" erro="Informe o e-mail." />);

      rerender(<FormField id="email" label="E-mail" />);

      expect(container.querySelector('#email-erro')).toBeEmptyDOMElement();
      expect(screen.getByLabelText('E-mail')).not.toHaveAccessibleDescription(/.+/);
    });
  });

  // 4ª rodada do portão (RNF-02, RNF-10 / CA-13): o erro começa com "Erro:" visualmente oculto; o aviso e o balão, não
  describe('prefixo "Erro:" oculto (RNF-02)', () => {
    it('RNF-02, RNF-10 / CA-13: o erro começa com "Erro:" com a classe de oculto, e o leitor de tela lê "Erro: O nome deve ter de 2 a 120 caracteres."', () => {
      const { container } = render(<FormField id="nome" label="Nome" erro="O nome deve ter de 2 a 120 caracteres." />);

      const regiao = container.querySelector('#nome-erro');
      const prefixo = within(regiao).getByText('Erro:');
      expect(prefixo.className).toMatch(/oculto/);
      expect(within(regiao).getByText('O nome deve ter de 2 a 120 caracteres.')).toBeInTheDocument();
      expect(regiao.textContent.replace(prefixo.textContent, '')).not.toContain('Erro:');
      expect(screen.getByLabelText('Nome')).toHaveAccessibleDescription('Erro: O nome deve ter de 2 a 120 caracteres.');
    });

    it('RNF-02: o aviso (e o aviso de sucesso) não tem o prefixo "Erro:"', () => {
      const { container, rerender } = render(<FormField id="senha" label="Senha" aviso="As senhas ainda não são iguais." />);

      expect(container.querySelector('#senha-aviso')).not.toHaveTextContent('Erro:');
      expect(screen.getByLabelText('Senha')).toHaveAccessibleDescription('As senhas ainda não são iguais.');

      rerender(<FormField id="senha" label="Senha" aviso="As senhas são iguais." sucesso />);

      expect(screen.getByLabelText('Senha')).toHaveAccessibleDescription('As senhas são iguais.');
      expect(screen.queryByText('Erro:')).not.toBeInTheDocument();
    });

    it('RNF-02: o balão não tem o prefixo "Erro:"', () => {
      render(<FormField id="senha" label="Senha" balao="Esta senha já apareceu em vazamentos de dados. Recomendamos escolher outra." />);

      expect(screen.queryByText('Erro:')).not.toBeInTheDocument();
    });
  });

  describe('balão (RF-01 / CA-19, RS-47, PS-16)', () => {
    const BALAO = 'Esta senha já apareceu em vazamentos de dados. Recomendamos escolher outra.';

    it('RF-01 / CA-19, RS-47: o balao mostra o texto com o ícone de alerta, na região {id}-balao com aria-live="polite", ligada ao campo por aria-describedby e sem marcar o campo como inválido', () => {
      const { container } = render(<FormField id="senha" label="Senha" type="password" balao={BALAO} />);

      const campo = screen.getByLabelText('Senha');
      const regiao = container.querySelector('#senha-balao');
      expect(regiao).not.toBeNull();
      expect(regiao).toHaveAttribute('aria-live', 'polite');
      expect(regiao).toHaveTextContent(BALAO);
      expect(campo.getAttribute('aria-describedby').split(' ')).toContain('senha-balao');
      expect(campo).toHaveAccessibleDescription(contem(BALAO));
      expect(campo).not.toHaveAttribute('aria-invalid');
    });

    // Fase 7 (RNF-10 / CA-23): o balão é alerta (triângulo) e o aviso imediato da senha é erro (círculo com X); até a Fase 7, os dois
    // tinham o mesmo ícone, e este teste afirmava isso
    it('RF-01 / CA-19, RNF-10 / CA-23: o ícone do balão é o de alerta, decorativo, diferente do ícone de erro do aviso', () => {
      const { container: doAviso } = render(<FormField id="a" label="Campo A" aviso="A senha não pode ter acentos." />);
      const iconeDoAviso = doAviso.querySelector('svg[aria-hidden="true"]');

      const { container } = render(<FormField id="b" label="Campo B" balao={BALAO} />);

      const icones = container.querySelector('#b-balao').querySelectorAll('svg[aria-hidden="true"]');
      expect(icones).toHaveLength(1);
      expect(icones[0]).toHaveAttribute('data-icone', 'alerta');
      expect(icones[0].isEqualNode(iconeDoAviso)).toBe(false);
    });

    it('RF-01 / CA-19, RS-47: a região do balão existe sempre; sem texto, fica vazia e fora do aria-describedby; com texto, entra; tirando o texto, sai', () => {
      const { container, rerender } = render(<FormField id="senha" label="Senha" type="password" />);
      const regiao = container.querySelector('#senha-balao');
      expect(regiao).not.toBeNull();
      expect(regiao).toHaveAttribute('aria-live', 'polite');
      expect(regiao).toBeEmptyDOMElement();
      expect(screen.getByLabelText('Senha')).not.toHaveAttribute('aria-describedby');

      rerender(<FormField id="senha" label="Senha" type="password" balao={BALAO} />);

      // a mesma região, já presente, recebe o texto: é o que faz o leitor de tela anunciar
      expect(container.querySelector('#senha-balao')).toBe(regiao);
      expect(regiao).toHaveTextContent(BALAO);
      expect(screen.getByLabelText('Senha').getAttribute('aria-describedby').split(' ')).toContain('senha-balao');

      rerender(<FormField id="senha" label="Senha" type="password" />);

      expect(container.querySelector('#senha-balao')).toBe(regiao);
      expect(regiao).toBeEmptyDOMElement();
      expect(screen.getByLabelText('Senha')).not.toHaveAttribute('aria-describedby');
    });

    it('RF-01 / CA-19: o balão fica abaixo do campo e do aviso, e entra no aria-describedby depois da dica e do aviso', () => {
      const { container } = render(<FormField id="senha" label="Senha" dica="Dica do campo." aviso="A senha pode ter até 72 caracteres." balao={BALAO} />);

      const campo = screen.getByLabelText('Senha');
      const balao = container.querySelector('#senha-balao');
      const aviso = screen.getByText('A senha pode ter até 72 caracteres.');
      expect(depois(campo, balao)).toBe(true);
      expect(depois(aviso, balao)).toBe(true);
      expect(campo).toHaveAccessibleDescription(/Dica do campo\..*A senha pode ter até 72 caracteres\..*Esta senha já apareceu/);
    });

    it('RF-01 / CA-19: com erro, o balão continua, abaixo do erro, e entra no aria-describedby depois dele', () => {
      const { container } = render(<FormField id="senha" label="Senha" erro="Mensagem do servidor sobre a senha." balao={BALAO} />);

      const campo = screen.getByLabelText('Senha');
      const balao = container.querySelector('#senha-balao');
      expect(balao).toHaveTextContent(BALAO);
      expect(depois(screen.getByText('Mensagem do servidor sobre a senha.'), balao)).toBe(true);
      expect(campo).toHaveAccessibleDescription(/Mensagem do servidor sobre a senha\..*Esta senha já apareceu/);
      expect(campo).toHaveAttribute('aria-invalid', 'true');
    });
  });

  describe('contador (RF-03 / CA-11, RF-09 / CA-11, CA-15)', () => {
    it('RF-03 / CA-11: com limite e sem contagem, conta o valor aparado', () => {
      render(<FormField id="motivo" label="Motivo" limite={[10, 500]} value="  Mudança  " onChange={() => {}} />);

      expect(screen.getByText('7 de 500 caracteres (mínimo 10)')).toBeInTheDocument();
    });

    it('RF-09 / CA-11: com contagem, o contador mostra o número que ela devolve para o valor (o Motivo conta o valor bruto)', () => {
      render(<FormField id="motivo" label="Motivo" limite={[10, 500]} contagem={(valor) => valor.length} value="Mudança   " onChange={() => {}} />);

      expect(screen.getByText('10 de 500 caracteres (mínimo 10)')).toBeInTheDocument();
      expect(screen.getByLabelText('Motivo')).toHaveAccessibleDescription(contem('10 de 500 caracteres (mínimo 10)'));
    });
  });

  describe('aria-describedby recebido (RNF-10 / CA-4)', () => {
    // um aviso da tela, fora do campo (como o de sessão expirada do login), lido junto com ele
    it('RNF-10 / CA-4: o aria-describedby recebido entra no fim da descrição, depois da dica e do erro do próprio campo, sem tirá-los', () => {
      render(
        <>
          <p id="aviso-da-tela">Aviso da tela.</p>
          <FormField id="email" label="E-mail" type="email" dica="Use o e-mail da conta." erro="Informe o e-mail." aria-describedby="aviso-da-tela" />
        </>,
      );

      const campo = screen.getByRole('textbox', { name: 'E-mail' });
      expect(campo.getAttribute('aria-describedby').split(' ')).toEqual(['email-dica', 'email-erro', 'aviso-da-tela']);
      expect(campo).toHaveAccessibleDescription('Use o e-mail da conta. Erro: Informe o e-mail. Aviso da tela.');
    });

    it('RNF-10 / CA-4: com aviso e balão do próprio campo, o aria-describedby recebido continua no fim, depois deles', () => {
      render(
        <>
          <p id="aviso-da-tela">Aviso da tela.</p>
          <FormField id="senha" label="Senha" type="password" aviso="A senha não pode ter acentos." balao="Senha vazada." aria-describedby="aviso-da-tela" />
        </>,
      );

      const campo = screen.getByLabelText('Senha');
      expect(campo.getAttribute('aria-describedby').split(' ')).toEqual(['senha-aviso', 'senha-balao', 'aviso-da-tela']);
      expect(campo).toHaveAccessibleDescription(/A senha não pode ter acentos\..*Senha vazada\..*Aviso da tela\./);
    });
  });

  // etapa acesso-e-ajuda (P3 do PR #39 e item 8): o FormField já tem as duas saídas, `dica` (neutra) e `aviso`/`erro` (alerta); as telas
  // escolhem uma por uso. No Vitest o CSS Module vira "_nome_hash": as classes de alerta são as de erro, aviso e balão.
  describe('dica neutra e aviso de erro (RNF-10 / CA-20)', () => {
    const temClasseDeAlerta = (elemento) => elemento.className.split(/\s+/).some((classe) => /^_(erro|aviso|balao)_/.test(classe));

    it('RNF-10 / CA-20: a dica neutra fica na descrição do campo, sem ícone de alerta, sem a classe de alerta, sem "Erro:" e sem aria-invalid', () => {
      render(<FormField id="cidade" label="Cidade" dica="Cidade fora da lista do IBGE. Escolha a cidade na lista para atualizar." />);

      const campo = screen.getByLabelText('Cidade');
      const dica = document.getElementById('cidade-dica');
      expect(campo).toHaveAccessibleDescription('Cidade fora da lista do IBGE. Escolha a cidade na lista para atualizar.');
      expect(campo.getAttribute('aria-describedby').split(' ')).toContain('cidade-dica');
      expect(dica.querySelector('svg')).toBeNull();
      expect(temClasseDeAlerta(dica)).toBe(false);
      expect(screen.queryByText('Erro:')).not.toBeInTheDocument();
      expect(campo).not.toHaveAttribute('aria-invalid');
    });

    it('RNF-10 / CA-20: o aviso e o erro continuam com o ícone de alerta e a classe de alerta, então a diferença para a dica não depende só da cor', () => {
      render(
        <>
          <FormField id="senha" label="Senha" aviso="A senha não pode ter acentos." />
          <FormField id="nome" label="Nome" erro="Informe o nome." />
        </>,
      );

      for (const id of ['senha-aviso', 'nome-erro']) {
        const regiao = document.getElementById(id);
        expect(regiao.querySelector('svg[aria-hidden="true"]'), `${id} sem o ícone de alerta`).not.toBeNull();
        expect(temClasseDeAlerta(regiao)).toBe(true);
      }
      expect(screen.getByLabelText('Nome')).toHaveAttribute('aria-invalid', 'true');
    });
  });
});

// `b` vem depois de `a` na ordem do documento (o que aparece abaixo, no fluxo da página)
function depois(a, b) {
  return Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
}

function contem(texto) {
  return new RegExp(texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
}

// Fase 7 (RNF-10 / CA-23, CA-20; classes.md, IconeDoAviso e FormField): o erro de campo e os avisos imediatos (o `aviso` sem `sucesso`)
// com o círculo com X (`erro`); o `aviso` com `sucesso`, o ✓; o balão de senha vazada, o triângulo (`alerta`). O desenho é reconhecido
// pelo data-icone do svg do IconeDoAviso; a dica neutra continua sem ícone.
describe('FormField, ícone por tipo (Fase 7; RNF-10 / CA-23)', () => {
  const iconesEm = (id) => document.getElementById(id).querySelectorAll('svg');

  it.each([
    ['o erro de campo', { erro: 'Informe o nome.' }, 'campo-erro', 'erro'],
    ['o aviso imediato da senha', { aviso: 'A senha não pode ter acentos.' }, 'campo-aviso', 'erro'],
    ['o aviso com sucesso', { aviso: 'As senhas são iguais.', sucesso: true }, 'campo-aviso', 'sucesso'],
    ['o balão de senha vazada', { balao: 'Esta senha já apareceu em vazamentos de dados. Recomendamos escolher outra.' }, 'campo-balao', 'alerta'],
  ])('RNF-10 / CA-23: %s mostra um svg com aria-hidden e o ícone do tipo certo', (_caso, props, regiao, tipo) => {
    render(<FormField id="campo" label="Campo" {...props} />);

    const icones = iconesEm(regiao);
    expect(icones).toHaveLength(1);
    expect(icones[0]).toHaveAttribute('aria-hidden', 'true');
    expect(icones[0]).toHaveAttribute('data-icone', tipo);
  });

  it('RNF-10 / CA-23: o erro de campo e o resumo mostram o mesmo ícone do aviso de erro', () => {
    render(<FormField id="campo" label="Campo" erro="Informe o nome." />);
    const { container } = render(<Alert tipo="erro">Mensagem de erro.</Alert>);

    expect(iconesEm('campo-erro')[0].isEqualNode(container.querySelector('svg'))).toBe(true);
  });

  it('RNF-10 / CA-23: nenhum "!" em texto como ícone, e a dica neutra continua sem ícone', () => {
    render(<FormField id="campo" label="Campo" dica="Como está no seu documento." erro="Informe o nome." />);

    expect(document.getElementById('campo-erro').textContent).toBe('Erro: Informe o nome.');
    expect(document.getElementById('campo-dica').querySelector('svg')).toBeNull();
  });
});
