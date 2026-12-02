// RS-43: só caminho interno serve de destino depois do login; qualquer outra coisa vira "/", sem mensagem.
export default function destinoSeguro(destino) {
  if (typeof destino !== 'string' || !destino.startsWith('/') || destino.startsWith('//')) return '/';
  // caractere de controle e barra invertida nunca entram num caminho interno
  if (/[\\\u0000-\u001f\u007f]/.test(destino)) return '/';
  try {
    return new URL(destino, window.location.origin).origin === window.location.origin ? destino : '/';
  } catch {
    return '/';
  }
}
