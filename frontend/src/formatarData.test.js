import formatarData from './formatarData';

describe('formatarData', () => {
  it('RNF-10 / CA-5: data sem hora vira dd/mm/aaaa', () => {
    expect(formatarData('2026-12-31')).toBe('31/12/2026');
  });

  it.each(['2027-01-05T14:00', '2027-01-05T14:00:30'])('RNF-10 / CA-5: %s vira "05/01/2027 às 14:00", sem mudar de dia', (valor) => {
    expect(formatarData(valor)).toBe('05/01/2027 às 14:00');
  });

  it('RNF-10 / CA-5: meia-noite não muda de dia por fuso', () => {
    expect(formatarData('2026-12-01T00:00:00')).toBe('01/12/2026 às 00:00');
  });
});
