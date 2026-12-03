import { useState } from 'react';
import { render, screen, waitFor } from '@testing-library/react';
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

  it('RNF-10 / CA-12: depois de "Próxima", o foco vai para "Página 2 de 2", sem rolar a tela por conta própria', async () => {
    const focar = vi.spyOn(HTMLElement.prototype, 'focus');
    const user = userEvent.setup();
    render(<Lista />);

    await user.click(screen.getByRole('button', { name: 'Próxima' }));

    const texto = await screen.findByText('Página 2 de 2');
    await waitFor(() => expect(texto).toHaveFocus());
    expect(texto).toHaveAttribute('tabindex', '-1');
    const chamada = focar.mock.contexts.findIndex((elemento) => elemento === texto);
    expect(focar.mock.calls[chamada]).toEqual([{ preventScroll: true }]);
    focar.mockRestore();
  });

  it('RNF-10 / CA-12: depois de "Anterior", o foco vai para "Página 1 de 2"', async () => {
    const user = userEvent.setup();
    render(<Lista inicial={2} />);

    await user.click(screen.getByRole('button', { name: 'Anterior' }));

    const texto = await screen.findByText('Página 1 de 2');
    await waitFor(() => expect(texto).toHaveFocus());
  });
});
