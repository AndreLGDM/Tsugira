---
name: react-components
description: Organização do frontend React do projeto - componentes reutilizáveis, páginas, cliente HTTP único, mobile-first, acessibilidade e estados de tela. Carregue antes de criar ou alterar qualquer componente, página ou chamada de API no frontend.
---

# Componentes React

O edital exige frontend **componentizado**: nenhuma página monolítica. Uma página só compõe
componentes e chama `services/`.

## Árvore

```
frontend/src/
├── components/     # reutilizáveis, sem regra de negócio nem chamada de API
│   └── Button/     # Button.jsx, Button.module.css, Button.test.jsx
├── pages/          # uma pasta por tela; compõe componentes e chama services
├── services/       # apiClient.js (único cliente HTTP) + um arquivo por recurso
├── styles/         # variáveis CSS globais (paleta, tipografia, espaçamentos, breakpoints)
└── App.jsx         # rotas (React Router)
```

Componentes reutilizáveis previstos: `Navbar`, `Footer`, `Card`, `Button`, `Input`, `FormField`,
`Table`, `Modal`, `Alert`, `Pagination`, `ProtectedRoute`. Antes de criar um componente novo,
confira se um destes resolve. Elemento que se repete em duas telas vira componente.

## Regras

- **Cliente HTTP único:** só `services/apiClient.js` fala com a rede. Página e componente nunca
  chamam `fetch` direto. Toda chamada de API existe em um diagrama de sequência (regra 3).
- **Token:** guardado apenas onde o ADR de sessão da Fase 2 definir; só o `apiClient` o lê.
- **Rotas protegidas:** por `ProtectedRoute`, por perfil. A interface esconde o que o perfil não
  pode fazer, mas quem garante é o backend.
- **Sem `dangerouslySetInnerHTML`.** Link externo: só `https`, com `target="_blank"` e
  `rel="noopener noreferrer"`.
- **Validação espelhada:** o formulário repete as regras do DTO (obrigatório, tamanho, formato) e
  mostra, por campo, os erros `campos` devolvidos pela API.

## Estilo: CSS Modules, mobile-first

- Um `.module.css` por componente. Cores, fontes e espaçamentos **só por variável CSS** de
  `styles/`. A paleta e a tipografia são escolhidas uma vez (skill `frontend-design`) e não mudam.
- Escreva primeiro para **360 px**; amplie com `@media (min-width: 768px)` e
  `@media (min-width: 1280px)`. Nada de `max-width` para "consertar" o celular depois.
- Nenhuma rolagem horizontal em 360 px. Tabela larga vira lista de cartões no celular.
- Alvo de toque com no mínimo 44 × 44 px.

## Acessibilidade (não negociável)

- HTML semântico: `header`, `nav`, `main`, `footer`, `button` para ação, `a` para navegação.
- Todo campo tem `<label>` associado; erro ligado ao campo por `aria-describedby`.
- Foco visível em todo elemento interativo; nunca `outline: none` sem substituto.
- Contraste mínimo de 4,5:1 para texto. Informação nunca só por cor.
- `Modal` prende o foco, fecha com Esc e devolve o foco a quem o abriu.
- Imagem com `alt`; ícone decorativo com `aria-hidden="true"`.

## Estados de toda tela com dados

Toda tela que busca dados trata, e testa, os quatro estados: **carregando**, **vazio** (com
orientação do que fazer), **erro** (com mensagem em português e opção de tentar de novo) e
**sucesso**.

## Exemplo

```jsx
// components/Button/Button.jsx
import styles from './Button.module.css';

export default function Button({ variant = 'primary', type = 'button', children, ...rest }) {
  return (
    <button type={type} className={`${styles.button} ${styles[variant]}`} {...rest}>
      {children}
    </button>
  );
}
```

```jsx
// components/Button/Button.test.jsx
it('RF-xx: chama onClick ao ser acionado', async () => {
  const onClick = vi.fn();
  render(<Button onClick={onClick}>Inscrever-se</Button>);
  await userEvent.click(screen.getByRole('button', { name: 'Inscrever-se' }));
  expect(onClick).toHaveBeenCalledOnce();
});
```
