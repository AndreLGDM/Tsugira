// RS-43: só caminho interno serve de destino depois do login; qualquer outra coisa vira "/", sem mensagem.
// Tela de acesso também vira "/": quem tem sessão ativa não volta a ela (RF-04 / CA-8, CA-13).
const TELAS_DE_ACESSO = ['/entrar', '/cadastro', '/cadastro/organizacao', '/esqueci-minha-senha', '/nova-senha'];

export default function destinoSeguro(destino) {
  if (typeof destino !== 'string' || !destino.startsWith('/') || destino.startsWith('//')) return '/';
  // caractere de controle e barra invertida nunca entram num caminho interno
  if (/[\\\u0000-\u001f\u007f]/.test(destino)) return '/';
  // o caminho, sem consulta, fragmento e barra final e sem diferenciar maiúsculas (o roteador também não diferencia), é o que se compara
  if (TELAS_DE_ACESSO.includes(destino.split(/[?#]/)[0].replace(/\/+$/, '').toLowerCase())) return '/';
  return destino;
}
