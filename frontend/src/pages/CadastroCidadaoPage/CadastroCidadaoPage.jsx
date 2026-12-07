import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import usuarioService from '../../services/usuarioService';
import Alert from '../../components/Alert/Alert';
import AvisoDeSaida from '../../components/AvisoDeSaida/AvisoDeSaida';
import BotaoCancelar from '../../components/BotaoCancelar/BotaoCancelar';
import Button from '../../components/Button/Button';
import CamposDaConta from '../../components/CamposDaConta/CamposDaConta';
import Card from '../../components/Card/Card';
import ResumoDeErros from '../../components/ResumoDeErros/ResumoDeErros';
import TipoDeConta from '../../components/TipoDeConta/TipoDeConta';
import useFormularioDeConta, { CONTA_INICIAL } from '../../useFormularioDeConta';
import useResumoDeErros from '../../useResumoDeErros';
import { SEM_CONFIRMACAO_DA_CONTA, semConfirmacao } from '../../mensagens';
import { montarData } from './validacao';
import layout from '../../styles/pagina-formulario.module.css';

// Ordem da tela: o foco vai ao primeiro com erro. [chave do erro, id do campo que recebe o foco, rótulo]: o erro da data vai para "Dia".
const CAMPOS = [
  ['nome', 'nome', 'Nome completo'],
  ['email', 'email', 'E-mail'],
  ['senha', 'senha', 'Senha'],
  ['confirmacao', 'confirmacao', 'Confirmar senha'],
  ['dataNascimento', 'dia', 'Data de nascimento'],
  ['aceitePrivacidade', 'aceitePrivacidade', 'Aviso de privacidade'],
];
const MENSAGEM_DE_CONTA_CRIADA = 'Conta criada. Entre para continuar.';

export default function CadastroCidadaoPage() {
  const conta = useFormularioDeConta();
  const { valores, erros, setErros, validar } = conta;
  const [erroGeral, setErroGeral] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [emailCriado, setEmailCriado] = useState(null); // com valor, o cadastro foi aceito e a tela vai ao login
  const navigate = useNavigate();
  // RS-43: o destino do login (vindo do "Inscrever-se") passa pelo cadastro só no estado da navegação, nunca pelo endereço
  const destino = useLocation().state?.destino;
  const formulario = useRef(null);
  const alertaDoErro = useRef(null);
  const { ref: refDoResumo, resumo, anunciar } = useResumoDeErros(erros, CAMPOS, validar);

  // RNF-10 / CA-7: qualquer campo diferente do inicial é "alterado"; depois do 201 não há mais o que perder
  // RF-01 / CA-24: com o aviso "Não sabemos se…" na tela, o link Entrar dele não pede "Sair sem salvar?" (shortcut: a saída por outro caminho também não pergunta, até o próximo envio)
  const alterado = emailCriado === null && erroGeral !== SEM_CONFIRMACAO_DA_CONTA && Object.keys(CONTA_INICIAL).some((chave) => valores[chave] !== CONTA_INICIAL[chave]);

  // RNF-10 / CA-4: o erro que não é de um campo leva o foco à mensagem
  useEffect(() => {
    if (erroGeral) alertaDoErro.current?.focus();
  }, [erroGeral]);

  // RF-01 / CA-11: a ida ao login espera o AvisoDeSaida saber que não há mais alteração (ele roda antes deste efeito)
  useEffect(() => {
    if (emailCriado !== null) navigate('/entrar', { state: { mensagem: MENSAGEM_DE_CONTA_CRIADA, email: emailCriado, ...(destino && { destino }) } });
  }, [emailCriado, navigate, destino]);

  async function enviar(evento) {
    evento.preventDefault();
    setErroGeral('');
    const invalidos = validar();
    setErros(invalidos);
    const focar = (erros) => {
      if (anunciar(erros)) return true; // dois ou mais erros: o foco vai ao resumo
      const primeiro = CAMPOS.find(([chave]) => erros[chave]);
      if (primeiro) {
        formulario.current.elements[primeiro[1]].focus();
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
      if (!focar(campos)) setErroGeral(semConfirmacao(erro) ? SEM_CONFIRMACAO_DA_CONTA : erro.message); // sem campo conhecido, a mensagem leva o foco
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className={layout.pagina}>
      <title>Criar conta · Tsugira</title>
      <h1>Criar conta</h1>
      <AvisoDeSaida alterado={alterado} />
      <Card>
        <TipoDeConta />
        <form ref={formulario} onSubmit={enviar} noValidate className={layout.formulario}>
          <ResumoDeErros campos={resumo} ref={refDoResumo} />
          <CamposDaConta conta={conta} />
          {erroGeral && (
            <Alert tipo={erroGeral === SEM_CONFIRMACAO_DA_CONTA ? 'alerta' : 'erro'} ref={alertaDoErro}>
              {erroGeral} {erroGeral === SEM_CONFIRMACAO_DA_CONTA && <Link to="/entrar">Entrar</Link>}
            </Alert>
          )}
          <div className={layout.acoes}>
            <Button type="submit" carregando={enviando}>
              Criar conta
            </Button>
            <BotaoCancelar />
          </div>
        </form>
      </Card>
      <p className={layout.alternativa}>
        Já tem conta?{' '}
        <Link to="/entrar" state={destino && { destino }}>
          Entrar
        </Link>
      </p>
    </div>
  );
}
