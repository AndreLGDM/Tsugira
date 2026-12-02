// Regras do núcleo do ESLint que o RS-07, o RS-20 e o RS-33 pedem (docs/03-seguranca.md).
// Sem plugins: o projeto não adiciona biblioteca fora da lista de docs/05-arquitetura.md.

// RS-07: o token só existe em cookie HttpOnly; nada vai para o armazenamento do navegador.
const armazenamento = ['localStorage', 'sessionStorage'];

// RS-20: nenhum HTML vindo de dados.
const htmlDeDados = [
  { property: 'innerHTML', message: 'RS-20: não escreva HTML; o React exibe texto como texto.' },
  { property: 'outerHTML', message: 'RS-20: não escreva HTML; o React exibe texto como texto.' },
  { property: 'insertAdjacentHTML', message: 'RS-20: não escreva HTML.' },
  { object: 'document', property: 'write', message: 'RS-20: não use document.write.' },
];

export default [
  { ignores: ['dist/', 'coverage/', 'node_modules/'] },
  {
    files: ['**/*.{js,jsx}'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    rules: {
      // RS-07
      'no-restricted-globals': [
        'error',
        ...armazenamento.map((name) => ({ name, message: 'RS-07: não use armazenamento do navegador para a sessão.' })),
      ],
      'no-restricted-properties': [
        'error',
        ...['window', 'globalThis', 'self'].flatMap((object) =>
          armazenamento.map((property) => ({ object, property, message: 'RS-07: não use armazenamento do navegador.' })),
        ),
        ...htmlDeDados,
      ],
      // RS-20
      'no-restricted-syntax': [
        'error',
        {
          selector: "JSXAttribute[name.name='dangerouslySetInnerHTML']",
          message: 'RS-20: dangerouslySetInnerHTML é proibido.',
        },
        {
          selector: "Property[key.name='dangerouslySetInnerHTML'], Property[key.value='dangerouslySetInnerHTML']",
          message: 'RS-20: dangerouslySetInnerHTML é proibido (também via createElement).',
        },
      ],
      'no-eval': 'error',
      'no-implied-eval': 'error',
      'no-new-func': 'error',
      // RS-33: o frontend não usa console.
      'no-console': 'error',
    },
  },
  {
    // Os testes conferem justamente que nada vai para o armazenamento e podem espiar o console;
    // as regras de HTML (RS-20) continuam valendo neles.
    files: ['**/*.test.{js,jsx}', 'src/setupTests.js'],
    rules: {
      'no-restricted-globals': 'off',
      'no-restricted-properties': ['error', ...htmlDeDados],
      'no-console': 'off',
    },
  },
];
