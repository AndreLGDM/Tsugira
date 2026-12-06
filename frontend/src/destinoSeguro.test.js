import destinoSeguro from './destinoSeguro';

// RS-43 (UC-03, tabela "Na tela"; trecho comum, seção 3): só caminho interno é aceito; o resto vira "/", sem mensagem.
describe('destinoSeguro', () => {
  it.each([
    ['endereço de outro site', 'https://exemplo.org'],
    ['endereço sem esquema', '//exemplo.org'],
    ['barra seguida de barra invertida', '/\\exemplo.org'],
    ['duas barras invertidas', '\\\\exemplo.org'],
    ['javascript:', 'javascript:alert(1)'],
    ['data:', 'data:text/html,x'],
    ['barra, tabulação e outro site', '/\t/exemplo.org'],
    ['caractere de controle no caminho', '/minhas-inscricoes\u0000'],
    ['caminho sem a barra inicial', 'minhas-inscricoes'],
    ['texto vazio', ''],
    ['valor ausente', undefined],
    ['nulo', null],
  ])('RS-43: %s (%j) vira "/"', (_caso, destino) => {
    expect(destinoSeguro(destino)).toBe('/');
  });

  it.each([
    '/',
    '/minhas-inscricoes',
    '/oportunidades/7',
    '/minhas-inscricoes?pagina=2#topo',
  ])('RS-43: o caminho interno "%s" é devolvido igual, com consulta e fragmento', (destino) => {
    expect(destinoSeguro(destino)).toBe(destino);
  });

  // acesso com sessão ativa (RS-43, AS-1; RF-04 / CA-8, CA-13): o caminho, sem a consulta, o fragmento e a barra final, é comparado com as telas de acesso
  it.each([
    '/entrar',
    '/cadastro',
    '/cadastro/organizacao',
    '/esqueci-minha-senha',
    '/nova-senha',
    '/entrar?x=1',
    '/nova-senha#token=abc',
    '/cadastro/',
  ])('RS-43: destino que é tela de acesso vira a página inicial (%s)', (destino) => {
    expect(destinoSeguro(destino)).toBe('/');
  });

  it.each(['/entrar-depois', '/cadastro/organizacao/7'])(
    'RS-43: caminho que só começa como tela de acesso é devolvido igual (%s)',
    (destino) => {
      expect(destinoSeguro(destino)).toBe(destino);
    },
  );
});

// /gate da etapa acesso-e-ajuda, rodada 1: o React Router não diferencia maiúsculas, então /Entrar abre a tela de entrar e também não é destino
describe('destinoSeguro, maiúsculas (RS-43)', () => {
  it.each(['/Entrar', '/NOVA-SENHA', '/Cadastro/Organizacao', '/Esqueci-Minha-Senha', '/CADASTRO', '/Entrar?x=1', '/Cadastro/'])(
    'RS-43: tela de acesso escrita com maiúsculas também vira a página inicial (%s)',
    (destino) => {
      expect(destinoSeguro(destino)).toBe('/');
    },
  );

  it('RS-43: caminho interno com maiúsculas que não é tela de acesso é devolvido igual', () => {
    expect(destinoSeguro('/Minhas-Inscricoes')).toBe('/Minhas-Inscricoes');
  });
});
