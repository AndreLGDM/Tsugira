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
});
