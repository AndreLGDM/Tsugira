import { render, screen } from '@testing-library/react';
import DadosDaOportunidade from './DadosDaOportunidade';

// dados fictícios: MinhaOportunidadeResponse (RF-12 / CA-1, CA-3)
const oportunidade = (extra = {}) => ({
  id: 13,
  titulo: 'Plantão de documentação',
  organizacaoNome: 'Coletivo Travessia',
  categoriaNome: 'Documentação e cidadania',
  publicoPrioritario: 'GERAL',
  modalidade: 'PRESENCIAL',
  cidade: 'Recife',
  uf: 'PE',
  local: 'Rua da Aurora, 100 — Boa Vista',
  inicio: '2027-01-05T14:00:00',
  prazo: '2026-12-31',
  vagas: 30,
  aberta: true,
  removidaPeloAdminEm: null,
  motivoRemocao: null,
  ...extra,
});

const SEMPRE = ['Organização', 'Categoria', 'Público', 'Modalidade', 'Cidade', 'Local', 'Início'];
const SO_DA_DISPONIVEL = ['Prazo para se inscrever', 'Vagas'];

describe('DadosDaOportunidade (RF-12 / CA-3)', () => {
  it('RF-12 / CA-1: a oportunidade disponível mostra todas as linhas, com prazo e vagas', () => {
    render(<DadosDaOportunidade oportunidade={oportunidade()} />);

    for (const rotulo of [...SEMPRE, ...SO_DA_DISPONIVEL]) expect(screen.getByText(rotulo)).toBeInTheDocument();
    expect(screen.getByText('31/12/2026')).toBeInTheDocument();
    expect(screen.getByText('30 vagas no total')).toBeInTheDocument();
  });

  it('RF-12 / CA-3: a removida pelo ADMIN esconde "Prazo para se inscrever" e "Vagas" pelo rótulo e mantém todas as outras linhas', () => {
    render(<DadosDaOportunidade oportunidade={oportunidade({ removidaPeloAdminEm: '2026-12-01T10:30:00', motivoRemocao: 'Fora das regras do edital.' })} />);

    for (const rotulo of SO_DA_DISPONIVEL) expect(screen.queryByText(rotulo)).not.toBeInTheDocument();
    expect(screen.queryByText('31/12/2026')).not.toBeInTheDocument();
    expect(screen.queryByText('30 vagas no total')).not.toBeInTheDocument();
    for (const rotulo of SEMPRE) expect(screen.getByText(rotulo)).toBeInTheDocument();
    expect(screen.getByText('Rua da Aurora, 100 — Boa Vista')).toBeInTheDocument();
    expect(screen.getByText('05/01/2027 às 14:00')).toBeInTheDocument();
  });
});
