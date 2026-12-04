import { useRef, useState } from 'react';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Pagination from './Pagination';

// classes.md, Pagination: não guarda estado; quem usa passa a página (contada a partir de 1) e muda no aoMudar
function Lista({ inicial = 1, totalPaginas = 2, aoMudar = () => {} }) {
  const [pagina, setPagina] = useState(inicial);
  return (
    <Pagination
      pagina={pagina}
      totalPaginas={totalPaginas}
      aoMudar={(nova) => {
        aoMudar(nova);
        setPagina(nova);
      }}
    />
  );
}

describe('Pagination', () => {
  it('RNF-10 / CA-12: na página 1 de 2, mostra "Página 1 de 2", "Próxima" habilitado e "Anterior" desabilitado', () => {
    render(<Pagination pagina={1} totalPaginas={2} aoMudar={() => {}} />);

    expect(screen.getByText('Página 1 de 2')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Próxima' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Anterior' })).toBeDisabled();
  });

  it('RNF-10 / CA-12: na última página, "Próxima" fica desabilitado e "Anterior" habilitado', () => {
    render(<Pagination pagina={2} totalPaginas={2} aoMudar={() => {}} />);

    expect(screen.getByText('Página 2 de 2')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Próxima' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Anterior' })).toBeEnabled();
  });

  it.each([1, 0])('RNF-10 / CA-12: com %i página(s), a paginação não aparece', (totalPaginas) => {
    render(<Pagination pagina={1} totalPaginas={totalPaginas} aoMudar={() => {}} />);

    expect(screen.queryByText(/^Página \d+ de \d+$/)).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Próxima' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Anterior' })).not.toBeInTheDocument();
  });

  it('RNF-10 / CA-12: "Próxima" chama aoMudar com a página seguinte e "Anterior", com a anterior', async () => {
    const aoMudar = vi.fn();
    const user = userEvent.setup();
    render(<Lista inicial={2} totalPaginas={3} aoMudar={aoMudar} />);

    await user.click(screen.getByRole('button', { name: 'Próxima' }));
    expect(aoMudar).toHaveBeenLastCalledWith(3);

    await user.click(screen.getByRole('button', { name: 'Anterior' }));
    expect(aoMudar).toHaveBeenLastCalledWith(2);
    expect(aoMudar).toHaveBeenCalledTimes(2);
  });

  // RNF-10 / CA-12 revisto em 2026-12-04 (1º item da fatia 5): o foco vai para o título da lista, recebido em `titulo`,
  // e a tela rola até ele; o texto "Página N de M" do próprio componente deixa de receber o foco
  describe('foco no título da lista (fatia 5)', () => {
    const original = Element.prototype.scrollIntoView;
    let focar;
    beforeEach(() => {
      Element.prototype.scrollIntoView = vi.fn();
      focar = vi.spyOn(HTMLElement.prototype, 'focus');
    });
    afterEach(() => {
      Element.prototype.scrollIntoView = original;
      focar.mockRestore();
    });

    // rolar até o título: por scrollIntoView nele ou pelo próprio focus sem preventScroll
    const rolouAte = (alvo) =>
      Element.prototype.scrollIntoView.mock.contexts.includes(alvo) ||
      focar.mock.contexts.some((elemento, i) => elemento === alvo && !focar.mock.calls[i][0]?.preventScroll);

    // a página renderiza o título no topo da lista, com tabIndex="-1" e "Página N de M" no texto anunciado
    function ListaComTitulo({ inicial = 1, totalPaginas = 2 }) {
      const [pagina, setPagina] = useState(inicial);
      const titulo = useRef(null);
      return (
        <>
          <h2 ref={titulo} tabIndex="-1">
            Resultados, página {pagina} de {totalPaginas}
          </h2>
          <ul>
            <li>Item da página {pagina}</li>
          </ul>
          <Pagination pagina={pagina} totalPaginas={totalPaginas} aoMudar={setPagina} titulo={titulo} />
        </>
      );
    }

    it.each([
      ['Próxima', 1, 'Resultados, página 2 de 2'],
      ['Anterior', 2, 'Resultados, página 1 de 2'],
    ])('RNF-10 / CA-12: depois de "%s", o foco vai para o título recebido em titulo e a tela rola até ele', async (botao, inicial, nome) => {
      const user = userEvent.setup();
      render(<ListaComTitulo inicial={inicial} />);

      await user.click(screen.getByRole('button', { name: botao }));

      const titulo = await screen.findByRole('heading', { name: nome });
      await waitFor(() => expect(titulo).toHaveFocus());
      expect(rolouAte(titulo)).toBe(true);
      const navegacao = screen.getByRole('navigation', { name: 'Paginação' });
      expect(navegacao).not.toContainElement(document.activeElement);
      expect(within(navegacao).getByText(/^Página \d de 2$/)).not.toHaveFocus();
    });

    it('RNF-10 / CA-12: a troca de página feita pela tela não move o foco', async () => {
      const titulo = { current: null };
      function Tela({ pagina }) {
        return (
          <>
            <h2 ref={titulo} tabIndex="-1">
              Resultados
            </h2>
            <button type="button">Outro botão</button>
            <Pagination pagina={pagina} totalPaginas={3} aoMudar={() => {}} titulo={titulo} />
          </>
        );
      }
      const { rerender } = render(<Tela pagina={3} />);
      const outro = screen.getByRole('button', { name: 'Outro botão' });
      outro.focus();
      focar.mockClear();

      rerender(<Tela pagina={2} />);

      expect(await screen.findByText('Página 2 de 3')).toBeInTheDocument();
      expect(outro).toHaveFocus();
      expect(screen.getByRole('heading', { name: 'Resultados' })).not.toHaveFocus();
      expect(Element.prototype.scrollIntoView).not.toHaveBeenCalled();
    });
  });
});
