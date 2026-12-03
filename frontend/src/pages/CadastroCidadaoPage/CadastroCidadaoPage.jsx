import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import usuarioService from '../../services/usuarioService';
import Alert from '../../components/Alert/Alert';
import AvisoDeSaida from '../../components/AvisoDeSaida/AvisoDeSaida';
import Button from '../../components/Button/Button';
import CamposDaConta from '../../components/CamposDaConta/CamposDaConta';
import Card from '../../components/Card/Card';
import useFormularioDeConta, { CONTA_INICIAL } from '../../useFormularioDeConta';
import useTituloDoFormulario from '../../useTituloDoFormulario';
import { montarData } from './validacao';
import layout from '../../styles/pagina-formulario.module.css';
import styles from './CadastroCidadaoPage.module.css';

// Ordem da tela: o foco vai ao primeiro com erro. [chave do erro, id do campo que recebe o foco]: o erro da data vai para "Dia".
const CAMPOS = [
  ['nome', 'nome'],
  ['email', 'email'],
  ['senha', 'senha'],
  ['confirmacao', 'confirmacao'],
  ['dataNascimento', 'dia'],
  ['aceitePrivacidade', 'aceitePrivacidade'],
];
const MENSAGEM_DE_CONTA_CRIADA = 'Conta criada. Entre para continuar.';

export default function CadastroCidadaoPage() {
  const conta = useFormularioDeConta();
  const { valores, erros, setErros, validar } = conta;
  const [erroGeral, setErroGeral] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [emailCriado, setEmailCriado] = useState(null); // com valor, o cadastro foi aceito e a tela vai ao login
  const navigate = useNavigate();
  const { key } = useLocation();
  const formulario = useRef(null);
  const alertaDoErro = useRef(null);
  const [titulo, recusar] = useTituloDoFormulario('Criar conta', erros);

  // RNF-10 / CA-7: qualquer campo diferente do inicial é "alterado"; depois do 201 não há mais o que perder
  const alterado = emailCriado === null && Object.keys(CONTA_INICIAL).some((chave) => valores[chave] !== CONTA_INICIAL[chave]);

  // RNF-10 / CA-4: o erro que não é de um campo leva o foco à mensagem
  useEffect(() => {
    if (erroGeral) alertaDoErro.current?.focus();
  }, [erroGeral]);

  // RF-01 / CA-11: a ida ao login espera o AvisoDeSaida saber que não há mais alteração (ele roda antes deste efeito)
  useEffect(() => {
    if (emailCriado !== null) navigate('/entrar', { state: { mensagem: MENSAGEM_DE_CONTA_CRIADA, email: emailCriado } });
  }, [emailCriado, navigate]);

  async function enviar(evento) {
    evento.preventDefault();
    setErroGeral('');
    const invalidos = validar();
    setErros(invalidos);
    const focar = (erros) => {
      const primeiro = CAMPOS.find(([chave]) => erros[chave]);
      if (primeiro) {
        formulario.current.elements[primeiro[1]].focus();
        recusar();
      }
      return Boolean(primeiro);
    };
    if (focar(invalidos)) return undefined;

    setEnviando(true);
    try {
      // a confirmação e os três campos da data são da tela: a API recebe a data montada e o nome aparado (RF-01 / CA-13, CA-21)
      const { confirmacao: _conferencia, dia, mes, ano, ...resto } = valores;
      const dados = { ...resto, nome: valores.nome.trim(), dataNascimento: montarData(dia, mes, ano) };
      await usuarioService.cadastrarCidadao(dados); // RS-12: o corpo nunca leva perfil
      setEmailCriado(valores.email.trim());
    } catch (erro) {
      const campos = erro.campos ?? {};
      setErros(campos); // RF-01 / CA-3: a mensagem da API fica ao lado de cada campo
      if (!focar(campos)) setErroGeral(erro.message); // sem campo conhecido, a mensagem leva o foco
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className={layout.pagina}>
      <title>{titulo}</title>
      <h1>Criar conta</h1>
      <AvisoDeSaida alterado={alterado} />
      <Card>
        <form ref={formulario} onSubmit={enviar} noValidate className={layout.formulario}>
          {erroGeral && (
            <Alert tipo="erro" ref={alertaDoErro}>
              {erroGeral}
            </Alert>
          )}
          <CamposDaConta conta={conta} />
          <div className={styles.acoes}>
            <Button type="submit" carregando={enviando}>
              Criar conta
            </Button>
            {/* RNF-10 / CA-7: volta à tela anterior; aberto direto (key 'default', sem tela anterior no app), vai para a página inicial; com campo alterado, o AvisoDeSaida pergunta antes */}
            <Button variant="secondary" onClick={() => (key === 'default' ? navigate('/') : navigate(-1))}>
              Cancelar
            </Button>
          </div>
        </form>
      </Card>
      <p className={layout.alternativa}>
        Já tem conta? <Link to="/entrar">Entrar</Link>
      </p>
      <p className={layout.alternativa}>
        Representa uma organização? <Link to="/cadastro/organizacao">Cadastrar uma organização</Link>
      </p>
    </div>
  );
}
