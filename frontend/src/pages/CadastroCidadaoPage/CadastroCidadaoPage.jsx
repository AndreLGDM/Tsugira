import { useState } from 'react';
import { Link } from 'react-router';
import usuarioService from '../../services/usuarioService';
import Alert from '../../components/Alert/Alert';
import Button from '../../components/Button/Button';
import Card from '../../components/Card/Card';
import FormField from '../../components/FormField/FormField';
import validarCadastro from './validacao';
import layout from '../../styles/pagina-formulario.module.css';
import styles from './CadastroCidadaoPage.module.css';

const INICIAL = { nome: '', email: '', senha: '', dataNascimento: '', aceitePrivacidade: false };

export default function CadastroCidadaoPage() {
  const [valores, setValores] = useState(INICIAL);
  const [erros, setErros] = useState({});
  const [erroGeral, setErroGeral] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [criada, setCriada] = useState(false);

  const alterar = ({ target }) => setValores({ ...valores, [target.name]: target.type === 'checkbox' ? target.checked : target.value });

  async function enviar(evento) {
    evento.preventDefault();
    setErroGeral('');
    const invalidos = validarCadastro(valores);
    setErros(invalidos);
    const primeiro = Object.keys(invalidos)[0];
    if (primeiro) return evento.currentTarget.elements[primeiro].focus();

    setEnviando(true);
    try {
      await usuarioService.cadastrarCidadao(valores); // RS-12: o corpo nunca leva perfil
      setCriada(true);
    } catch (erro) {
      setErroGeral(erro.message);
      setErros(erro.campos ?? {}); // RF-01 / CA-3: a mensagem da API fica ao lado de cada campo
    } finally {
      setEnviando(false);
    }
  }

  if (criada) {
    return (
      <div className={layout.pagina}>
        <h1>Criar conta</h1>
        <Alert tipo="sucesso">Conta criada. Entre para continuar.</Alert>
        <p>
          <Link to="/entrar" className={styles.link}>Ir para a tela de entrada</Link>
        </p>
      </div>
    );
  }

  return (
    <div className={layout.pagina}>
      <h1>Criar conta</h1>
      <Card>
        <form onSubmit={enviar} noValidate className={layout.formulario}>
          {erroGeral && <Alert tipo="erro">{erroGeral}</Alert>}
          <FormField id="nome" label="Nome completo" autoComplete="name" obrigatorio value={valores.nome} onChange={alterar} erro={erros.nome} />
          <FormField id="email" label="E-mail" type="email" autoComplete="email" obrigatorio value={valores.email} onChange={alterar} erro={erros.email} />
          <FormField
            id="senha"
            label="Senha"
            type="password"
            autoComplete="new-password"
            obrigatorio
            dica="Use pelo menos 8 caracteres, com uma letra e um número. No máximo 72 caracteres."
            value={valores.senha}
            onChange={alterar}
            erro={erros.senha}
          />
          <FormField
            id="dataNascimento"
            label="Data de nascimento"
            type="date"
            autoComplete="bday"
            obrigatorio
            dica="Só para confirmar que você tem 18 anos ou mais."
            value={valores.dataNascimento}
            onChange={alterar}
            erro={erros.dataNascimento}
          />
          <div className={styles.aviso}>
            <h2>Aviso de privacidade</h2>
            <p>
              Para criar sua conta, guardamos seu nome, seu e-mail, sua data de nascimento (só para confirmar que você tem 18 anos ou mais) e sua senha, que fica
              protegida. Quando você se inscreve em uma oportunidade, a organização responsável vê seu nome, seu e-mail e a mensagem que você escrever. Não pedimos
              documentos, endereço, telefone nem renda. Você pode corrigir seus dados e excluir sua conta quando quiser, em &quot;Meus dados&quot;.
            </p>
          </div>
          <FormField
            id="aceitePrivacidade"
            label="Li o aviso de privacidade e concordo com o uso dos meus dados."
            type="checkbox"
            obrigatorio
            checked={valores.aceitePrivacidade}
            onChange={alterar}
            erro={erros.aceitePrivacidade}
          />
          <Button type="submit" carregando={enviando}>
            Criar conta
          </Button>
        </form>
      </Card>
    </div>
  );
}
