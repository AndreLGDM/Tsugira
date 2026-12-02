// Espelha o CadastroUsuarioRequest do backend (RS-02, RS-16, RS-17, RS-34); quem decide é a API.
const EMAIL = /^\s*[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)+\s*$/;

export const MSG_IDADE = 'É preciso ter 18 anos ou mais para se cadastrar.';
export const MSG_ACEITE = 'Para criar a conta, marque que você leu o aviso de privacidade.';

function validarSenha(senha) {
  if ([...senha].length < 8) return 'A senha deve ter pelo menos 8 caracteres.';
  if (new TextEncoder().encode(senha).length > 72) return 'A senha é longa demais. Use uma senha menor.'; // limite do BCrypt (ADR-022)
  if (!/\p{L}/u.test(senha) || !/\p{Nd}/u.test(senha)) return 'A senha deve ter pelo menos uma letra e um número.';
  return undefined;
}

// Quem completa 18 anos hoje pode se cadastrar: compara a data de nascimento com "hoje, 18 anos atrás".
function validarIdade(dataNascimento) {
  if (!dataNascimento) return 'Informe a data de nascimento.';
  const hoje = new Date();
  const limite = [hoje.getFullYear() - 18, hoje.getMonth() + 1, hoje.getDate()].map((n) => String(n).padStart(2, '0')).join('-');
  return dataNascimento > limite ? MSG_IDADE : undefined;
}

export default function validarCadastro({ nome, email, senha, dataNascimento, aceitePrivacidade }) {
  const erros = {
    nome: !nome.trim() ? 'Informe o nome.' : nome.trim().length < 2 || nome.trim().length > 120 ? 'O nome deve ter de 2 a 120 caracteres.' : undefined,
    email: !email.trim()
      ? 'Informe o e-mail.'
      : email.trim().length > 254 || !EMAIL.test(email)
        ? 'Informe um e-mail válido, só com letras sem acento, números e símbolos comuns.'
        : undefined,
    senha: validarSenha(senha),
    dataNascimento: validarIdade(dataNascimento),
    aceitePrivacidade: aceitePrivacidade ? undefined : MSG_ACEITE,
  };
  return Object.fromEntries(Object.entries(erros).filter(([, mensagem]) => mensagem));
}
