import { createRef } from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ResumoDeErros from './ResumoDeErros';
import FormField from '../FormField/FormField';

// classes.md, "Componentes reutilizáveis" e "O que a Fase 6 (integração) acrescentou": ResumoDeErros({ campos, ref }), dentro do
// Alert de erro; `campos` é a lista, na ordem da tela, dos campos que ainda têm erro, cada um { id, rotulo }. Sem role="alert" nem
// aria-live: role="group" com aria-labelledby no texto "Corrija N campos para continuar." (RNF-10 / CA-21; RS-17).
const NOME = { id: 'nome', rotulo: 'Nome completo' };
const EMAIL = { id: 'email', rotulo: 'E-mail' };
const DATA = { id: 'dia', rotulo: 'Data de nascimento' };

const resumo = () => screen.queryByRole('group', { name: /^Corrija \d+ campos? para continuar\.$/ });
const links = () => within(resumo()).getAllByRole('link');

// os campos que o resumo aponta, como a página os teria, com valores digitados e a mensagem junto de cada um
function Formulario({ campos, ref }) {
  return (
    <form>
      <ResumoDeErros campos={campos} ref={ref} />
      <label htmlFor="nome">Nome completo</label>
      <input id="nome" defaultValue="Joana Exemplo" aria-describedby="nome-erro" />
      <p id="nome-erro">O nome deve ter de 2 a 120 caracteres.</p>
      <label htmlFor="email">E-mail</label>
      <input id="email" defaultValue="joana@" aria-describedby="email-erro" />
      <p id="email-erro">Informe um e-mail válido, só com letras sem acento, números e símbolos comuns.</p>
      <fieldset>
        <legend>Data de nascimento</legend>
        <label htmlFor="dia">Dia</label>
        <input id="dia" />
      </fieldset>
    </form>
  );
}

beforeEach(() => {
  window.history.replaceState(null, '', '/cadastro');
});

describe('ResumoDeErros', () => {
  it('RNF-10 / CA-21: com três campos, mostra "Corrija 3 campos para continuar." e um link por campo, na ordem recebida, só com o rótulo', () => {
    render(<Formulario campos={[NOME, EMAIL, DATA]} />);

    expect(resumo()).toBeInTheDocument();
    expect(resumo()).toHaveTextContent(/^Corrija 3 campos para continuar\./);
    expect(links().map((link) => link.textContent)).toEqual(['Nome completo', 'E-mail', 'Data de nascimento']);
    // a lista é um <ul>, com um item por campo
    const lista = within(resumo()).getByRole('list');
    expect(lista.tagName).toBe('UL');
    expect(within(lista).getAllByRole('listitem')).toHaveLength(3);
  });

  it('RNF-10 / CA-21: com um só campo, o texto fica no singular: "Corrija 1 campo para continuar."', () => {
    render(<Formulario campos={[DATA]} />);

    expect(screen.getByRole('group', { name: 'Corrija 1 campo para continuar.' })).toBeInTheDocument();
    expect(links().map((link) => link.textContent)).toEqual(['Data de nascimento']);
  });

  it('RNF-10 / CA-21: com campos vazio, não desenha nada', () => {
    const { container } = render(<ResumoDeErros campos={[]} />);

    expect(container).toBeEmptyDOMElement();
  });

  it('RNF-10 / CA-21: o nome acessível do aviso é o texto "Corrija N campos para continuar.", ligado por aria-labelledby', () => {
    render(<Formulario campos={[NOME, EMAIL]} />);

    const aviso = screen.getByRole('group', { name: 'Corrija 2 campos para continuar.' });
    const rotulador = document.getElementById(aviso.getAttribute('aria-labelledby'));
    expect(rotulador).not.toBeNull();
    expect(aviso).toContainElement(rotulador);
    expect(rotulador.textContent.trim()).toBe('Corrija 2 campos para continuar.');
  });

  it('RNF-10 / CA-21, RS-17: o aviso não tem role="alert" nem aria-live, nem dentro dele: o leitor de tela o anuncia ao receber o foco', () => {
    render(<Formulario campos={[NOME, EMAIL]} />);

    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(resumo()).not.toHaveAttribute('aria-live');
    expect(resumo().querySelector('[aria-live], [role="alert"], [role="status"]')).toBeNull();
  });

  it('RNF-10 / CA-21, CA-4: a página põe o foco no aviso pela ref (tabindex="-1")', () => {
    const ref = createRef();
    render(<Formulario campos={[NOME, EMAIL]} ref={ref} />);

    ref.current.focus();

    expect(resumo()).toHaveFocus();
    expect(resumo()).toHaveAttribute('tabindex', '-1');
  });

  it('RNF-10 / CA-21: cada link aponta para o id do campo (href="#id")', () => {
    render(<Formulario campos={[NOME, EMAIL, DATA]} />);

    expect(links().map((link) => link.getAttribute('href'))).toEqual(['#nome', '#email', '#dia']);
  });

  it.each([
    ['Nome completo', 'nome'],
    ['E-mail', 'email'],
    ['Data de nascimento', 'dia'],
  ])('RNF-10 / CA-21: escolher o link "%s" leva o foco ao campo de id "%s", sem mudar o endereço', async (rotulo, id) => {
    const user = userEvent.setup();
    render(<Formulario campos={[NOME, EMAIL, DATA]} />);

    await user.click(within(resumo()).getByRole('link', { name: rotulo }));

    expect(document.getElementById(id)).toHaveFocus();
    expect(window.location.hash).toBe('');
    expect(window.location.pathname).toBe('/cadastro');
  });

  it('RNF-10 / CA-21: o clique no link é cancelado (preventDefault), para não mexer no histórico nem disparar "Sair sem salvar?"', () => {
    render(<Formulario campos={[NOME, EMAIL]} />);

    const naoCancelado = fireEvent.click(within(resumo()).getByRole('link', { name: 'E-mail' }));

    expect(naoCancelado).toBe(false);
    expect(document.getElementById('email')).toHaveFocus();
  });

  it('RS-17, RS-46, RNF-10 / CA-21: o texto do aviso é só a contagem e os rótulos: nem o valor digitado, nem a mensagem do campo', () => {
    render(<Formulario campos={[NOME, EMAIL]} />);

    const texto = resumo().textContent;
    // sem espaços, o texto inteiro é a contagem seguida dos dois rótulos, e nada mais
    expect(texto.replace(/\s+/g, '')).toBe('Corrija2camposparacontinuar.NomecompletoE-mail');
    expect(texto).not.toContain('Joana Exemplo');
    expect(texto).not.toContain('joana@');
    expect(texto).not.toContain('O nome deve ter de 2 a 120 caracteres.');
    expect(texto).not.toContain('Informe um e-mail válido');
  });

  it('RNF-10 / CA-21: recebendo menos campos, o texto passa a contar os que sobraram e o foco não sai de onde estava', () => {
    const { rerender } = render(<Formulario campos={[NOME, EMAIL, DATA]} />);
    document.getElementById('nome').focus();

    rerender(<Formulario campos={[EMAIL, DATA]} />);

    expect(screen.getByRole('group', { name: 'Corrija 2 campos para continuar.' })).toBeInTheDocument();
    expect(links().map((link) => link.textContent)).toEqual(['E-mail', 'Data de nascimento']);
    expect(document.getElementById('nome')).toHaveFocus();

    rerender(<Formulario campos={[DATA]} />);
    expect(screen.getByRole('group', { name: 'Corrija 1 campo para continuar.' })).toBeInTheDocument();

    rerender(<Formulario campos={[]} />);
    expect(resumo()).not.toBeInTheDocument();
    expect(document.getElementById('nome')).toHaveFocus();
  });
});

// Fase 7 (RNF-10 / CA-23; classes.md, ResumoDeErros e IconeDoAviso): o resumo "Corrija N campos para continuar." é erro: o círculo com X,
// pelo Alert de erro, o mesmo da mensagem de erro junto do campo. O desenho é reconhecido pelo data-icone do svg.
describe('ResumoDeErros, ícone (Fase 7; RNF-10 / CA-23)', () => {
  it('RNF-10 / CA-23: o erro de campo e o resumo mostram o mesmo ícone do aviso de erro', () => {
    render(
      <>
        <ResumoDeErros campos={[NOME, EMAIL]} />
        <FormField id="outro" label="Outro campo" erro="Informe o nome." />
      </>,
    );

    const icones = resumo().querySelectorAll('svg');
    expect(icones).toHaveLength(1);
    expect(icones[0]).toHaveAttribute('aria-hidden', 'true');
    expect(icones[0]).toHaveAttribute('data-icone', 'erro');
    expect(icones[0].isEqualNode(document.querySelector('#outro-erro svg'))).toBe(true);
    // nenhum caractere como ícone: o nome do resumo é só o texto
    expect(resumo()).toHaveAccessibleName('Corrija 2 campos para continuar.');
  });
});
