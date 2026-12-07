import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import organizacaoService from '../../services/organizacaoService';
import Alert from '../../components/Alert/Alert';
import AvisoDeSaida from '../../components/AvisoDeSaida/AvisoDeSaida';
import BotaoCancelar from '../../components/BotaoCancelar/BotaoCancelar';
import Button from '../../components/Button/Button';
import CamposDaConta from '../../components/CamposDaConta/CamposDaConta';
import CamposDaOrganizacao from '../../components/CamposDaOrganizacao/CamposDaOrganizacao';
import Card from '../../components/Card/Card';
import Secao from '../../components/Secao/Secao';
import ResumoDeErros from '../../components/ResumoDeErros/ResumoDeErros';
import TipoDeConta from '../../components/TipoDeConta/TipoDeConta';
import useCampoDeLink from '../../useCampoDeLink';
import useFormularioDeConta, { CONTA_INICIAL } from '../../useFormularioDeConta';
import useResumoDeErros from '../../useResumoDeErros';
import useValidacaoAoSair from '../../useValidacaoAoSair';
import validarOrganizacao, { dadosDaOrganizacao } from '../../validarOrganizacao';
import { SEM_CONFIRMACAO_DA_CONTA, semConfirmacao } from '../../mensagens';
import { montarData } from '../CadastroCidadaoPage/validacao';
import layout from '../../styles/pagina-formulario.module.css';

// Ordem da tela: o foco vai ao primeiro com erro. [chave do erro, id do campo que recebe o foco, rótulo]: o erro da data vai para "Dia".
const CAMPOS = [
  ['nome', 'nome', 'Nome completo'],
  ['email', 'email', 'E-mail'],
  ['senha', 'senha', 'Senha'],
  ['confirmacao', 'confirmacao', 'Confirmar senha'],
  ['dataNascimento', 'dia', 'Data de nascimento'],
  ['nomeOrganizacao', 'nomeOrganizacao', 'Nome da organização'],
  ['descricao', 'descricao', 'Descrição'],
  ['uf', 'uf', 'Estado (UF)'],
  ['cidade', 'cidade', 'Cidade'],
  ['link', 'link', 'Link'],
  ['cnpj', 'cnpj', 'CNPJ'],
  ['aceitePrivacidade', 'aceitePrivacidade', 'Aviso de privacidade'],
];
const ORGANIZACAO_INICIAL = { nomeOrganizacao: '', descricao: '', cidade: '', uf: '', link: '', cnpj: '' };
const INICIAL = { ...CONTA_INICIAL, ...ORGANIZACAO_INICIAL };
const MENSAGEM_DE_CADASTRO_RECEBIDO =
  'Cadastro recebido. Sua organização será analisada antes de poder publicar. Acompanhe o resultado em Minha organização, depois de entrar.';

// "responsavel.email" e "organizacao.uf" da API são os campos "email" e "uf" da tela; só o nome da organização muda de chave.
const chaveDaTela = (caminho) => (caminho === 'organizacao.nome' ? 'nomeOrganizacao' : caminho.split('.').pop());

// RS-31, decisão do usuário (2026-12-03, PR #23): dados da organização e do responsável, para análise e publicação
const AVISO_DE_PRIVACIDADE =
  'Para criar a conta da organização, guardamos o nome, o e-mail e a data de nascimento da pessoa responsável (a data só para confirmar que ela ' +
  'tem 18 anos ou mais) e o nome, a descrição, a cidade, a UF e o link da organização. A equipe do Tsugira usa esses dados para analisar o cadastro ' +
  'e pode escrever para o e-mail da pessoa responsável para confirmar o contato. ' +
  'Usamos o e-mail da pessoa responsável para ela entrar e, se ela pedir, para enviar o link de criar uma nova senha. ' +
  'No site publicado na internet, seus dados ficam guardados em servidores nos Estados Unidos, e o e-mail com o link de nova senha é enviado pelo Gmail, do Google. ' +
  'Depois da aprovação, o nome e a descrição da organização aparecem para o público junto das oportunidades que ela publicar. Os dados da pessoa responsável não são publicados. O CNPJ é opcional e o número ' +
  'só é visto pela equipe do Tsugira e pela própria organização. Não pedimos foto de documento, endereço, telefone nem renda. Você pode corrigir os dados da organização em "Minha organização" e os seus em "Meus dados".';

// UC-02, RF-03: cadastra o responsável e a organização num só envio; nenhuma sessão é aberta.
export default function CadastroOrganizacaoPage() {
  const conta = useFormularioDeConta(ORGANIZACAO_INICIAL);
  const { valores, setValores, erros, setErros, alterar, validar } = conta;
  const [erroGeral, setErroGeral] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [naLista, setNaLista] = useState(); // RF-03 / CA-18: dito pelo CampoDeCidade; indefinido sem a lista da UF, e então o servidor decide
  const [emailCriado, setEmailCriado] = useState(null); // com valor, o cadastro foi aceito e a tela vai ao login
  const navigate = useNavigate();
  const formulario = useRef(null);
  const alertaDoErro = useRef(null);
  const validarTudo = () => ({ ...validar(), ...validarOrganizacao({ ...valores, naLista }) }); // a do envio, também a do resumo
  const { ref: refDoResumo, resumo, anunciar } = useResumoDeErros(erros, CAMPOS, validarTudo);

  // RNF-10 / CA-7: qualquer campo diferente do inicial é "alterado"; depois do 201 não há mais o que perder
  // RF-01 / CA-24: com o aviso "Não sabemos se…" na tela, o link Entrar dele não pede "Sair sem salvar?" (shortcut: a saída por outro caminho também não pergunta, até o próximo envio)
  const alterado = emailCriado === null && erroGeral !== SEM_CONFIRMACAO_DA_CONTA && Object.keys(INICIAL).some((chave) => valores[chave] !== INICIAL[chave]);

  // RNF-10 / CA-4: o erro que não é de um campo leva o foco à mensagem
  useEffect(() => {
    if (erroGeral) alertaDoErro.current?.focus();
  }, [erroGeral]);

  // RF-03 / CA-9: a ida ao login espera o AvisoDeSaida saber que não há mais alteração (ele roda antes deste efeito)
  useEffect(() => {
    if (emailCriado !== null) navigate('/entrar', { state: { mensagem: MENSAGEM_DE_CADASTRO_RECEBIDO, email: emailCriado, destino: '/minha-organizacao' } });
  }, [emailCriado, navigate]);

  // RF-03 / CA-3, RS-21: o link é completado ao sair do campo e conferido de novo no envio
  const campoDoLink = useCampoDeLink(valores.link, (link) => setValores((atuais) => ({ ...atuais, link })), setErros);
  // RNF-10 / CA-13: os outros campos da organização são conferidos ao sair; o link tem o comportamento acima
  const aoSair = useValidacaoAoSair(valores, erros, setErros, validarOrganizacao);
  const alterarCampo = (evento) => {
    alterar(evento);
    if (evento.target.name === 'link') campoDoLink.aoAlterar(evento.target.value);
    else aoSair.aoAlterar(evento);
  };

  // RF-03 / CA-18: o CampoDeCidade chama a cada texto novo e quando a lista chega; só o texto diferente conta como alteração
  const mudarCidade = (cidade, daLista) => {
    setNaLista(daLista);
    if (cidade !== valores.cidade) alterarCampo({ target: { name: 'cidade', value: cidade } });
  };

  async function enviar(evento) {
    evento.preventDefault();
    setErroGeral('');
    campoDoLink.aoEnviar();
    const invalidos = validarTudo();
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
      const { nome, email, senha, dia, mes, ano, aceitePrivacidade } = valores;
      // RS-12: o corpo nunca leva perfil nem status; a confirmação e os três campos da data são da tela
      const responsavel = { nome: nome.trim(), email: email.trim(), senha, dataNascimento: montarData(dia, mes, ano), aceitePrivacidade };
      await organizacaoService.cadastrar({ responsavel, organizacao: dadosDaOrganizacao(valores) });
      setEmailCriado(email.trim());
    } catch (erro) {
      const campos = Object.fromEntries(Object.entries(erro.campos ?? {}).map(([caminho, mensagem]) => [chaveDaTela(caminho), mensagem]));
      setErros(campos); // RS-17: a mensagem da API fica ao lado de cada campo
      if (!focar(campos)) setErroGeral(semConfirmacao(erro) ? SEM_CONFIRMACAO_DA_CONTA : erro.message); // sem campo conhecido, a mensagem leva o foco
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className={layout.pagina}>
      <title>Cadastrar organização · Tsugira</title>
      <h1>Cadastrar organização</h1>
      <AvisoDeSaida alterado={alterado} />
      <Card>
        <TipoDeConta />
        <form ref={formulario} onSubmit={enviar} noValidate className={layout.formulario}>
          <ResumoDeErros campos={resumo} ref={refDoResumo} />
          <CamposDaConta conta={conta} titulo="Seus dados" dicaDoEmail="Use um e-mail diferente do da sua conta de cidadão." avisoDePrivacidade={AVISO_DE_PRIVACIDADE}>
            <Secao titulo="Dados da organização">
              <CamposDaOrganizacao valores={valores} erros={erros} aoAlterar={alterarCampo} aoSair={aoSair.aoSair} aoSairDoLink={campoDoLink.aoSair} aoMudarCidade={mudarCidade} />
            </Secao>
          </CamposDaConta>
          {erroGeral && (
            <Alert tipo={erroGeral === SEM_CONFIRMACAO_DA_CONTA ? 'alerta' : 'erro'} ref={alertaDoErro}>
              {erroGeral} {erroGeral === SEM_CONFIRMACAO_DA_CONTA && <Link to="/entrar">Entrar</Link>}
            </Alert>
          )}
          <div className={layout.acoes}>
            <Button type="submit" carregando={enviando}>
              Enviar cadastro
            </Button>
            <BotaoCancelar />
          </div>
        </form>
      </Card>
      <p className={layout.alternativa}>
        Já tem conta? <Link to="/entrar">Entrar</Link>
      </p>
    </div>
  );
}
