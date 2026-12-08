import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import CartaoDeOportunidade from './CartaoDeOportunidade';

// dados fictícios: O2 de RF-15, com o resumo que a API manda (RF-15 / CA-22)
const RESUMO = 'Como formalizar o seu negócio, com horário flexível.';
const O2 = {
  id: 2,
  titulo: 'Oficina de empreendedorismo para mulheres',
  resumo: RESUMO,
  organizacaoNome: 'Coletivo Travessia',
  categoriaNome: 'Empreendedorismo',
  publicoPrioritario: 'MULHERES',
  modalidade: 'ONLINE',
  cidade: 'Recife',
  uf: 'PE',
  local: null,
  inicio: '2027-01-05T14:00:00',
  prazo: '2026-12-20',
  vagas: 1,
  aberta: true,
  demonstracao: true,
};

const segue = (antes, depois) => Boolean(antes.compareDocumentPosition(depois) & Node.DOCUMENT_POSITION_FOLLOWING);

function renderizar(oportunidade, extra = {}) {
  return render(
    <MemoryRouter>
      <CartaoDeOportunidade oportunidade={oportunidade} linkDoTitulo={{ to: `/oportunidades/${oportunidade.id}` }} {...extra} />
    </MemoryRouter>,
  );
}

describe('CartaoDeOportunidade, resumo da descrição (RF-15 / CA-22, RF-12 / CA-8)', () => {
  it('RF-15 / CA-22: o resumo vem depois dos selos e fora do link do título', () => {
    renderizar(O2, { situacao: 'Aberta' });

    const titulo = screen.getByRole('heading', { level: 3, name: O2.titulo });
    const link = screen.getByRole('link', { name: O2.titulo });
    const resumo = screen.getByText(RESUMO);
    const ultimoSelo = screen.getByText('Exemplo fictício');

    expect(segue(titulo, resumo)).toBe(true);
    expect(segue(screen.getByText('Para mulheres'), resumo)).toBe(true);
    expect(segue(ultimoSelo, resumo)).toBe(true);
    expect(titulo).not.toContainElement(resumo);
    expect(link).not.toContainElement(resumo);
    expect(resumo.closest('a, h3')).toBeNull();
    // o nome acessível do link continua só o título
    expect(link).toHaveAccessibleName(O2.titulo);
    // e o resumo vem antes da situação (classes.md, "O que a descrição no cartão acrescentou")
    expect(segue(resumo, screen.getByText('Aberta'))).toBe(true);
  });

  it('RF-15 / CA-22: o resumo aparece como veio da API, sem novo corte nem "…" a mais', () => {
    const longo = `${Array(14).fill('abcdefghi').join(' ')}…`;
    renderizar({ ...O2, resumo: longo });

    expect(screen.getByText(longo)).toBeInTheDocument();
    expect(screen.queryByText(`${longo}…`)).not.toBeInTheDocument();
  });

  it.each([
    ['sem o campo resumo', (() => { const { resumo: _sem, ...resto } = O2; return resto; })()],
    ['com resumo vazio', { ...O2, resumo: '' }],
  ])('RF-15 / CA-22: %s (resposta antiga em cache), o cartão não mostra parágrafo vazio', (_caso, dados) => {
    const { container } = renderizar(dados);

    expect(screen.getByRole('heading', { level: 3, name: O2.titulo })).toBeInTheDocument();
    const vazios = [...container.querySelectorAll('p')].filter((p) => p.textContent.trim() === '');
    expect(vazios).toHaveLength(0);
  });
});
