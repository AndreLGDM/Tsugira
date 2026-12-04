import { semConfirmacao } from './mensagens';

// classes.md, "Frontend da fatia 4": semConfirmacao sai de regrasDaCategoria.js e passa a src/mensagens.js, para a
// AdminCategoriasPage, a OportunidadeFormPage, a MinhasOportunidadesPage e a OportunidadeDetalhePage usarem a mesma regra.
describe('semConfirmacao', () => {
  it.each([
    [0, true],
    [500, true],
    [503, true],
    [400, false],
    [401, false],
    [403, false],
    [404, false],
    [409, false],
  ])('RF-11 / CA-16, RNF-10 / CA-16: status %s → %s (falha de rede, 20 s sem resposta ou 5xx: não se sabe se o servidor gravou)', (status, esperado) => {
    expect(semConfirmacao({ status })).toBe(esperado);
  });
});
