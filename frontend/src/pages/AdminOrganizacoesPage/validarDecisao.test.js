import { validarAprovacao } from './validarDecisao';

const OBSERVACAO = 'Site e telefone conferidos com a coordenadora.';

// UC-26, "Validação na tela": a regra de RS-52 (SG-8) entra na mesma função da aprovação
describe('validarAprovacao', () => {
  it('RF-08 / CA-37, RS-52, RS-17: só a caixa do CNPJ marcada pede "Marque pelo menos um item além do CNPJ."', () => {
    expect(validarAprovacao(['CNPJ_CONFERIDO'], OBSERVACAO)).toEqual({ conferencias: 'Marque pelo menos um item além do CNPJ.' });
  });

  it('RF-08 / CA-37: o CNPJ junto de outro item passa', () => {
    expect(validarAprovacao(['CONTATO', 'CNPJ_CONFERIDO'], OBSERVACAO)).toEqual({});
  });

  it('RF-08 / CA-13: sem nenhuma caixa, continua "Marque pelo menos um item conferido."', () => {
    expect(validarAprovacao([], OBSERVACAO)).toEqual({ conferencias: 'Marque pelo menos um item conferido.' });
  });
});
