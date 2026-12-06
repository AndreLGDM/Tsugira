import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { useSessao } from '../../SessaoProvider';
import organizacaoService from '../../services/organizacaoService';
import Alert from '../../components/Alert/Alert';
import AvisoDeSaida from '../../components/AvisoDeSaida/AvisoDeSaida';
import BotaoCancelar from '../../components/BotaoCancelar/BotaoCancelar';
import Button from '../../components/Button/Button';
import CamposDaOrganizacao from '../../components/CamposDaOrganizacao/CamposDaOrganizacao';
import Card from '../../components/Card/Card';
import ErroAoCarregar from '../../components/ErroAoCarregar/ErroAoCarregar';
import ResumoDeErros from '../../components/ResumoDeErros/ResumoDeErros';
import Toast from '../../components/Toast/Toast';
import { formatarCnpj, semPontuacao } from '../../cnpj';
import { chaveDeComparacao } from '../../normalizarTexto';
import { AVISO_DE_CIDADE, STATUS_ORGANIZACAO } from '../../textosDeLista';
import useCampoDeLink from '../../useCampoDeLink';
import useResumoDeErros from '../../useResumoDeErros';
import useValidacaoAoSair from '../../useValidacaoAoSair';
import validarOrganizacao, { dadosDaOrganizacao } from '../../validarOrganizacao';
import layout from '../../styles/pagina-formulario.module.css';
import styles from './MinhaOrganizacaoPage.module.css';

// Ordem da tela: o foco vai ao primeiro com erro. [chave do erro e do valor, id do campo, rótulo]
const CAMPOS = [
  ['nomeOrganizacao', 'nomeOrganizacao', 'Nome da organização'],
  ['descricao', 'descricao', 'Descrição'],
  ['uf', 'uf', 'Estado (UF)'],
  ['cidade', 'cidade', 'Cidade'],
  ['link', 'link', 'Link'],
  ['cnpj', 'cnpj', 'CNPJ'],
];
const EM_ANALISE =
  'Sua organização está em análise. Você poderá publicar oportunidades depois que ela for aprovada. Acompanhe o resultado nesta página: não enviamos aviso por e-mail.';
const NOVA_ANALISE = 'Dados enviados para nova análise. Você poderá publicar oportunidades depois da aprovação.';
const DICA_DO_SELO = 'Se você trocar o CNPJ, o selo "CNPJ verificado" sai das suas oportunidades até a equipe conferir de novo.';
// RF-07 / CA-9: o aviso fixo e o aviso junto do campo, do dado antigo (cidade que a lista do IBGE não tem); o texto gravado não é trocado
const CIDADE_FORA_DA_LISTA = 'A cidade da sua organização não está na lista de cidades do IBGE. Escolha a cidade na lista e salve.';
const MENSAGEM_DE_RASCUNHO = 'Mantivemos o que você tinha preenchido. Confira e envie de novo.';

// A API chama o nome de "nome"; na tela ele é "nomeOrganizacao", como no cadastro, para os campos serem os mesmos.
const daOrganizacao = ({ nome, descricao, cidade, uf, link, cnpj }) => ({
  nomeOrganizacao: nome,
  descricao,
  cidade,
  uf,
  link: link ?? '',
  cnpj: cnpj ? formatarCnpj(cnpj) : '',
});
const chaveDaTela = (campo) => (campo === 'nome' ? 'nomeOrganizacao' : campo);

// UC-13, UC-14, RF-07: a situação do cadastro e a edição dos dados da própria organização.
export default function MinhaOrganizacaoPage() {
  const { pathname } = useLocation();
  const { guardarRascunho, retomarRascunho } = useSessao();
  const [estado, setEstado] = useState('carregando'); // carregando | erro | pronto
  const [tentativa, setTentativa] = useState(0);
  const [organizacao, setOrganizacao] = useState(null);
  const [valores, setValores] = useState(null);
  const [erros, setErros] = useState({});
  const [erroGeral, setErroGeral] = useState('');
  const [mensagem, setMensagem] = useState(''); // a do rascunho retomado orienta o próximo passo: fica no Alert do topo do formulário, com o foco
  const [novaAnalise, setNovaAnalise] = useState(false); // RF-07 / CA-3: o aviso fixo logo abaixo do botão, com o foco; sai o aviso de situação do topo
  const [sucesso, setSucesso] = useState(''); // RNF-10 / CA-15: "Dados atualizados.", num Toast sem foco, junto do botão
  const [enviando, setEnviando] = useState(false);
  const [naLista, setNaLista] = useState(); // RF-07 / CA-8: dito pelo CampoDeCidade; indefinido sem a lista da UF, e então o servidor decide
  const [guardado, setGuardado] = useState(false); // o rascunho está na sessão: sair da tela não perde o que foi preenchido
  const formulario = useRef(null);
  const alerta = useRef(null);
  const h1 = useRef(null);
  const refazendo = useRef(false); // "Tentar de novo" foi acionado e a resposta ainda não chegou
  const tentarDeNovo = useRef(null);
  const botaoSalvar = useRef(null);
  const devolverFoco = useRef(false); // depois de salvar, o botão volta a valer e recebe o foco que perdeu ao ficar desabilitado
  const campoDoLink = useCampoDeLink(valores?.link, (link) => setValores((atuais) => ({ ...atuais, link })), setErros);
  const aoSair = useValidacaoAoSair(valores, erros, setErros, validarOrganizacao); // RNF-10 / CA-13: nome, descrição, cidade e UF

  // UC-13: a organização é a da sessão; a rota não leva identificador (RS-11)
  useEffect(() => {
    let ativo = true;
    setEstado('carregando');
    organizacaoService
      .buscarMinha()
      .then((minha) => {
        if (!ativo) return;
        // RF-06 / CA-8: depois de um 401 no envio, a tela volta preenchida, sem enviar nada
        const rascunho = retomarRascunho(pathname);
        setOrganizacao(minha);
        setValores(rascunho ?? daOrganizacao(minha));
        setMensagem(rascunho ? MENSAGEM_DE_RASCUNHO : '');
        setEstado('pronto');
      })
      .catch(() => ativo && setEstado('erro'));
    return () => {
      ativo = false;
    };
  }, [tentativa, pathname, retomarRascunho]);

  // RNF-10 / CA-4: depois de "Tentar de novo" o botão some; quando a resposta chega, o foco vai ao título (ou ao novo "Tentar de novo", se falhou) em vez de cair no body
  useEffect(() => {
    if (estado === 'pronto' && refazendo.current) h1.current.focus();
    if (estado === 'erro' && refazendo.current) tentarDeNovo.current.focus();
    if (estado !== 'carregando') refazendo.current = false;
  }, [estado]);

  // RNF-10 / CA-4: o rascunho retomado e o erro que não é de um campo recebem o foco
  useEffect(() => {
    if (mensagem || erroGeral || novaAnalise) alerta.current?.focus();
  }, [mensagem, erroGeral, novaAnalise]);

  // RNF-10 / CA-4: o foco que o "Salvar" desabilitado perdeu volta a ele quando o envio termina bem
  useEffect(() => {
    if (!enviando && devolverFoco.current) {
      devolverFoco.current = false;
      botaoSalvar.current?.focus();
    }
  }, [enviando]);

  // RNF-10 / CA-7: qualquer campo diferente dos dados salvos é "alterado"
  const original = organizacao && daOrganizacao(organizacao);
  const diferente = estado === 'pronto' && CAMPOS.some(([chave]) => valores[chave] !== original[chave]);
  const alterado = diferente && !guardado;

  const alterar = ({ target }) => {
    setValores({ ...valores, [target.name]: target.value });
    setGuardado(false);
    setErros({ ...erros, [target.name]: undefined });
    if (target.name === 'link') campoDoLink.aoAlterar(target.value);
    else aoSair.aoAlterar({ target });
  };

  // RF-07 / CA-8: o CampoDeCidade chama a cada texto novo e quando a lista chega; só o texto diferente conta como alteração
  const mudarCidade = (cidade, daLista) => {
    setNaLista(daLista);
    if (cidade !== valores.cidade) alterar({ target: { name: 'cidade', value: cidade } });
  };
  // decisão A: o dado antigo sem mudança (cidade e UF como vieram, a cidade comparada pela chave, como o servidor) segue ao servidor, que decide;
  // só cidade ou UF mudadas são barradas pela lista
  const cidadeMudou = estado === 'pronto' && (chaveDeComparacao(valores.cidade) !== chaveDeComparacao(original.cidade) || valores.uf !== original.uf);

  const validarTudo = () => validarOrganizacao({ ...valores, naLista: cidadeMudou ? naLista : undefined }); // a do envio, também a do resumo
  const { ref: refDoResumo, resumo, anunciar } = useResumoDeErros(erros, CAMPOS, validarTudo);

  async function salvar(evento) {
    evento.preventDefault();
    setErroGeral('');
    setMensagem('');
    setNovaAnalise(false);
    setSucesso('');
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
    if (focar(invalidos)) return;

    setEnviando(true);
    try {
      const nova = await organizacaoService.atualizarMinha(dadosDaOrganizacao(valores)); // RS-12: sem status, id nem dono
      // RF-07 / CA-3: salvar uma organização rejeitada a devolve para análise; o aviso fica fixo até a pessoa salvar de novo ou sair da tela
      const reenviada = organizacao.status === 'REJEITADA';
      if (reenviada) setNovaAnalise(true);
      else setSucesso('Dados atualizados.');
      setOrganizacao(nova);
      setValores(daOrganizacao(nova));
      devolverFoco.current = !reenviada; // com a nova análise, o foco fica no aviso
    } catch (erro) {
      if (erro.status === 401 && diferente) {
        guardarRascunho(pathname, valores); // RF-06 / CA-8: sem campo de senha aqui
        setGuardado(true);
      }
      const campos = Object.fromEntries(Object.entries(erro.campos ?? {}).map(([campo, texto]) => [chaveDaTela(campo), texto]));
      setErros(campos); // RS-17: a mensagem da API fica ao lado de cada campo
      if (!focar(campos)) setErroGeral(erro.message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className={layout.pagina}>
      <title>Minha organização · Tsugira</title>
      <h1 ref={h1} tabIndex="-1">
        Minha organização
      </h1>
      {/* W3C ARIA22: a região viva já está na página quando o texto entra */}
      <div role="status">{estado === 'carregando' && 'Carregando...'}</div>
      {estado === 'erro' && <ErroAoCarregar botao={tentarDeNovo} aoTentarDeNovo={() => {
          refazendo.current = true;
          setTentativa(tentativa + 1);
        }} />}
      {estado === 'pronto' && (
        <>
          <AvisoDeSaida alterado={alterado} />
          <p className={styles.situacao}>
            Situação: <strong>{STATUS_ORGANIZACAO[organizacao.status]}</strong>
          </p>
          {organizacao.status === 'PENDENTE' && !novaAnalise && <p className={styles.aviso}>{EM_ANALISE}</p>}
          {organizacao.status === 'REJEITADA' && (
            <>
              <p className={styles.aviso}>
                Sua organização não foi aprovada. Veja o motivo abaixo, corrija os dados e salve para pedir uma nova análise. Se discordar do motivo, fale
                com a equipe pela página <Link to="/ajuda">Ajuda</Link>.
              </p>
              <p className={styles.motivo}>
                <strong>Motivo:</strong> {organizacao.motivoRejeicao}
              </p>
            </>
          )}
          {organizacao.cidadeForaDaLista && (
            <div className={styles.avisoDaCidade}>
              <Alert tipo="informativo">{CIDADE_FORA_DA_LISTA}</Alert>
            </div>
          )}
          <Card>
            <form ref={formulario} onSubmit={salvar} noValidate className={layout.formulario}>
              <ResumoDeErros campos={resumo} ref={refDoResumo} />
              {mensagem && (
                <Alert tipo="sucesso" ref={alerta}>
                  {mensagem}
                </Alert>
              )}
              {erroGeral && (
                <Alert tipo="erro" ref={alerta}>
                  {erroGeral}
                </Alert>
              )}
              <CamposDaOrganizacao
                valores={valores}
                erros={erros}
                aoAlterar={alterar}
                aoSair={aoSair.aoSair}
                aoSairDoLink={campoDoLink.aoSair}
                aoMudarCidade={mudarCidade}
                dicaDaCidade={organizacao.cidadeForaDaLista && !cidadeMudou ? AVISO_DE_CIDADE : undefined}
                cidadeOriginal={original}
                nomeBloqueado={organizacao.status === 'APROVADA'}
                dicaDoSelo={organizacao.status === 'APROVADA' && semPontuacao(valores.cnpj) !== semPontuacao(original.cnpj) ? DICA_DO_SELO : undefined}
              />
              <div className={layout.acoes}>
                <Button ref={botaoSalvar} type="submit" carregando={enviando}>
                  {organizacao.status === 'REJEITADA' ? 'Salvar e pedir nova análise' : 'Salvar'}
                </Button>
                <BotaoCancelar />
              </div>
              {novaAnalise && (
                <Alert tipo="sucesso" ref={alerta}>
                  {NOVA_ANALISE}
                </Alert>
              )}
              {/* regra 12 de interface: o resultado do salvar aparece junto do botão, sem cobrir nada */}
              {sucesso && (
                <Toast noLugar aoFechar={() => setSucesso('')}>
                  {sucesso}
                </Toast>
              )}
            </form>
          </Card>
        </>
      )}
    </div>
  );
}
