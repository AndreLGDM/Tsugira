import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router';
import { useSessao } from '../../SessaoProvider';
import categoriaService from '../../services/categoriaService';
import inscricaoService from '../../services/inscricaoService';
import oportunidadeService from '../../services/oportunidadeService';
import organizacaoService from '../../services/organizacaoService';
import Alert from '../../components/Alert/Alert';
import AvisoDeSaida from '../../components/AvisoDeSaida/AvisoDeSaida';
import BotaoCancelar from '../../components/BotaoCancelar/BotaoCancelar';
import Button from '../../components/Button/Button';
import Card from '../../components/Card/Card';
import ErroAoCarregar from '../../components/ErroAoCarregar/ErroAoCarregar';
import ResumoDeErros from '../../components/ResumoDeErros/ResumoDeErros';
import { semConfirmacao } from '../../mensagens';
import { chaveDeComparacao } from '../../normalizarTexto';
import useCampoDeLink from '../../useCampoDeLink';
import useResumoDeErros from '../../useResumoDeErros';
import useValidacaoAoSair from '../../useValidacaoAoSair';
import layout from '../../styles/pagina-formulario.module.css';
import CamposDaOportunidade from './CamposDaOportunidade';
import { VAZIO_DATA, VAZIO_DATA_E_HORA, dadosDaOportunidade, daOportunidade, validarOportunidade } from './regrasDaOportunidade';

// Ordem da tela: o foco vai ao primeiro campo com erro; as datas levam o foco ao "Dia" do grupo. [chave do erro, id do elemento que recebe o foco, rótulo]
const CAMPOS = [
  ['titulo', 'titulo', 'Título'],
  ['descricao', 'descricao', 'Descrição'],
  ['categoriaId', 'categoriaId', 'Categoria'],
  ['publicoPrioritario', 'publicoPrioritario', 'Público prioritário'],
  ['modalidade', 'modalidade', 'Modalidade'],
  ['uf', 'uf', 'Estado (UF)'],
  ['cidade', 'cidade', 'Cidade'],
  ['local', 'local', 'Local'],
  ['prazo', 'prazo-dia', 'Prazo para se inscrever'],
  ['inicio', 'inicio-dia', 'Início'],
  ['vagas', 'vagas', 'Vagas'],
  ['link', 'link', 'Link'],
];
const INICIAL = {
  titulo: '',
  descricao: '',
  categoriaId: '',
  publicoPrioritario: '',
  modalidade: '',
  cidade: '',
  uf: '',
  local: '',
  link: '',
  vagas: '',
  prazo: VAZIO_DATA,
  inicio: VAZIO_DATA_E_HORA,
};
const AVISO_EDITAL =
  'Publique apenas oportunidades gratuitas, para pessoas com 18 anos ou mais. Oportunidades de saúde, esporte ou religião não são aceitas e serão removidas.';
const MENSAGEM_DE_RASCUNHO = 'Mantivemos o que você tinha preenchido. Confira e envie de novo.';

// UC-15, UC-17, RF-11, RF-13: publicar e editar oportunidade (a mesma tela; a rota com `:id` é a edição). Organização que não está aprovada vê o
// aviso no lugar do formulário.
export default function OportunidadeFormPage() {
  const { id } = useParams();
  const modo = id ? 'editar' : 'criar';
  const { pathname, state } = useLocation();
  const navigate = useNavigate();
  const { guardarRascunho, retomarRascunho } = useSessao();
  const [estado, setEstado] = useState('carregando'); // carregando | erro | naoEncontrada | pronto
  const [tentativa, setTentativa] = useState(0);
  const [statusDaOrganizacao, setStatusDaOrganizacao] = useState(null);
  const [categorias, setCategorias] = useState([]);
  const [inicial, setInicial] = useState(INICIAL); // o que a tela abriu mostrando, para saber se algo mudou
  const [valores, setValores] = useState(INICIAL);
  const [naLista, setNaLista] = useState(); // RF-11 / CA-18: dito pelo CampoDeCidade; indefinido sem a lista da UF, e então o servidor decide
  const [foraDaLista, setForaDaLista] = useState(false); // RF-13 / CA-11: a marca do dado antigo, vinda da consulta das inscrições
  const [travados, setTravados] = useState(false); // RF-13 / CA-8: há inscrição aceita; local, início e modalidade não mudam
  const [erros, setErros] = useState({});
  const [erroGeral, setErroGeral] = useState('');
  const [semConfirmar, setSemConfirmar] = useState(false); // RF-11 / CA-16: falha de rede ou 5xx: não se sabe se o servidor gravou
  const [mensagem, setMensagem] = useState(''); // a do rascunho retomado orienta o próximo passo: fica no Alert do topo, com o foco
  const [enviando, setEnviando] = useState(false);
  const [guardado, setGuardado] = useState(false); // o rascunho está na sessão: sair da tela não perde o que foi preenchido
  const [concluido, setConcluido] = useState(null); // { para, state }: o envio foi aceito e a tela vai à lista
  const formulario = useRef(null);
  const alerta = useRef(null);
  const h1 = useRef(null);
  const refazendo = useRef(false); // "Tentar de novo" foi acionado e a resposta ainda não chegou
  const tentarDeNovo = useRef(null);
  const campoDoLink = useCampoDeLink(valores.link, (link) => setValores((atuais) => ({ ...atuais, link })), setErros);
  // RNF-10 / CA-13: os campos de texto e os seletores são conferidos ao sair; o link e as datas têm o comportamento próprio
  const aoSair = useValidacaoAoSair(valores, erros, setErros, (atuais) => validarOportunidade(atuais, new Date(), modo));

  // UC-13: o status da organização (a da sessão) decide se há formulário; aprovada, vêm as categorias e, na edição, a oportunidade (UC-11)
  useEffect(() => {
    let ativo = true;
    // RF-13 / CA-5: identificador que não é número não existe: nem chama a API
    if (id && !/^[0-9]+$/.test(id)) {
      setEstado('naoEncontrada');
      return undefined;
    }
    setEstado('carregando');
    (async () => {
      try {
        const minha = await organizacaoService.buscarMinha();
        if (!ativo) return;
        setStatusDaOrganizacao(minha.status);
        if (minha.status === 'APROVADA') {
          // RF-13 / CA-8: só a dona lê as vagas preenchidas; se a consulta falha, os campos ficam editáveis e a garantia é o 409 do PUT
          const [lista, detalhe, inscricoes] = await Promise.all([
            categoriaService.listar(),
            id ? oportunidadeService.detalhar(id) : null,
            id ? inscricaoService.listarPorOportunidade({ oportunidadeId: id, size: 1 }).catch(() => null) : null,
          ]);
          if (!ativo) return;
          setCategorias(lista);
          setTravados((inscricoes?.vagasPreenchidas ?? 0) > 0);
          setForaDaLista(inscricoes?.cidadeForaDaLista === true);
          const aberta = detalhe ? daOportunidade(detalhe) : INICIAL;
          // RF-06 / CA-8: depois de um 401 no envio, a tela volta preenchida, sem enviar nada
          const rascunho = retomarRascunho(pathname);
          setInicial(aberta);
          setValores(rascunho ?? aberta);
          setMensagem(rascunho ? MENSAGEM_DE_RASCUNHO : '');
        }
        setEstado('pronto');
      } catch (erro) {
        if (ativo) setEstado(erro.status === 404 ? 'naoEncontrada' : 'erro');
      }
    })();
    return () => {
      ativo = false;
    };
  }, [id, tentativa, pathname, retomarRascunho]);

  // RNF-10 / CA-4: depois de "Tentar de novo" o botão some; quando a resposta chega, o foco vai ao título (ou ao novo "Tentar de novo", se falhou)
  useEffect(() => {
    if (estado === 'pronto' && refazendo.current) h1.current.focus();
    if (estado === 'erro' && refazendo.current) tentarDeNovo.current.focus();
    if (estado !== 'carregando') refazendo.current = false;
  }, [estado]);

  // RNF-10 / CA-4: o rascunho retomado, o aviso de envio sem confirmação e o erro que não é de um campo recebem o foco
  useEffect(() => {
    if (mensagem || erroGeral || semConfirmar) alerta.current?.focus();
  }, [mensagem, erroGeral, semConfirmar]);

  // RF-11 / CA-17, RF-13 / CA-10: a ida à lista espera o AvisoDeSaida saber que não há mais alteração (ele roda antes deste efeito)
  useEffect(() => {
    if (concluido) navigate(concluido.para, { state: concluido.state });
  }, [concluido, navigate]);

  // RNF-10 / CA-7: qualquer campo diferente do que a tela abriu mostrando é "alterado"
  const alterado = !concluido && !guardado && JSON.stringify(valores) !== JSON.stringify(inicial);

  const mudar = (campo, valor) => {
    setValores((atuais) => ({ ...atuais, [campo]: valor }));
    setGuardado(false);
  };
  const alterar = (evento) => {
    const { name, value } = evento.target;
    const limpo = name === 'vagas' ? value.replace(/[^0-9]/g, '') : value; // só algarismos nas vagas, também ao colar
    mudar(name, limpo);
    // RF-11 / CA-19: com "Online" a cidade vazia deixa de ser erro, e o "Informe a cidade." sai na hora
    const cidadeDispensada = name === 'modalidade' && value === 'ONLINE' && !valores.cidade.trim();
    setErros((atuais) => ({ ...atuais, [name]: undefined, ...(cidadeDispensada && { cidade: undefined }) }));
    if (name === 'link') campoDoLink.aoAlterar(value);
    else aoSair.aoAlterar({ target: { name, value: limpo } }); // a mensagem se refaz com o valor que ficou no campo
  };

  // RF-11 / CA-18: o CampoDeCidade chama a cada texto novo e quando a lista chega; só o texto diferente conta como alteração
  const mudarCidade = (cidade, daLista) => {
    setNaLista(daLista);
    if (cidade !== valores.cidade) alterar({ target: { name: 'cidade', value: cidade } });
  };
  // decisão A (RF-13 / CA-11): o dado antigo sem mudança (cidade e UF como vieram, a cidade comparada pela chave, como o servidor) segue ao
  // servidor, que decide; só cidade ou UF mudadas são barradas pela lista
  const cidadeMudou = chaveDeComparacao(valores.cidade) !== chaveDeComparacao(inicial.cidade) || valores.uf !== inicial.uf;

  // RNF-10 / CA-11, CA-13: a data é conferida ao sair do grupo, só se algo foi digitado; com a mensagem na tela, a cada mudança
  const mudarGrupo = (nome, novos) => {
    mudar(nome, novos);
    if (erros[nome]) setErros((atuais) => ({ ...atuais, [nome]: validarOportunidade({ ...valores, [nome]: novos }, new Date(), modo)[nome] }));
  };
  const sairDoGrupo = (nome) => {
    if (!Object.values(valores[nome]).some(Boolean)) return;
    const erro = validarOportunidade(valores, new Date(), modo)[nome];
    if (erro) setErros((atuais) => ({ ...atuais, [nome]: erro }));
  };

  const validarTudo = () => validarOportunidade({ ...valores, naLista: cidadeMudou ? naLista : undefined }, new Date(), modo); // a do envio, também a do resumo
  const { ref: refDoResumo, resumo, anunciar } = useResumoDeErros(erros, CAMPOS, validarTudo);

  const focar = (comErro) => {
    if (anunciar(comErro)) return true; // dois ou mais erros: o foco vai ao resumo
    const primeiro = CAMPOS.find(([chave]) => comErro[chave]);
    if (primeiro) {
      document.getElementById(primeiro[1])?.focus();
    }
    return Boolean(primeiro);
  };

  // RF-11 / CA-14: a categoria sumiu: a lista é pedida de novo e a escolha que já não existe é limpa
  function recarregarCategorias() {
    categoriaService.listar().then((lista) => {
      setCategorias(lista);
      setValores((atuais) => (lista.some(({ id: outra }) => String(outra) === atuais.categoriaId) ? atuais : { ...atuais, categoriaId: '' }));
    }, () => {});
  }

  async function enviar(evento) {
    evento.preventDefault();
    setErroGeral('');
    setSemConfirmar(false);
    setMensagem('');
    campoDoLink.aoEnviar();
    const invalidos = validarTudo();
    setErros(invalidos);
    if (focar(invalidos)) return;

    setEnviando(true);
    try {
      const dados = dadosDaOportunidade(valores); // RS-12: sem organização, status nem id
      if (modo === 'criar') {
        const criada = await oportunidadeService.criar(dados);
        setConcluido({ para: '/minhas-oportunidades', state: { mensagem: `Oportunidade "${criada.titulo}" publicada.`, oportunidadeId: criada.id } });
      } else {
        await oportunidadeService.atualizar(id, dados);
        // volta à página da lista de onde a edição partiu (`state.origem`, posta pelo link "Editar"); sem ela, à primeira
        setConcluido({ para: `/minhas-oportunidades${state?.origem ?? ''}`, state: { mensagem: 'Alterações salvas.', oportunidadeId: Number(id) } });
      }
    } catch (erro) {
      if (erro.status === 401) {
        guardarRascunho(pathname, valores); // RF-06 / CA-8: sem campo de senha aqui
        setGuardado(true);
      }
      if (erro.campos?.categoriaId) recarregarCategorias();
      // RF-11 / CA-13: o 409 do título fica junto ao campo; os outros 409 (vagas, trava) ficam junto do botão
      const campos = erro.status === 409 && erro.message.startsWith('Sua organização já tem') ? { titulo: erro.message } : (erro.campos ?? {});
      setErros(campos); // RS-17: a mensagem da API fica ao lado de cada campo
      if (!focar(campos)) {
        if (semConfirmacao(erro)) setSemConfirmar(true);
        else setErroGeral(erro.message);
      }
    } finally {
      setEnviando(false);
    }
  }

  const naoAprovada = statusDaOrganizacao !== null && statusDaOrganizacao !== 'APROVADA';

  return (
    <div className={layout.pagina}>
      <title>{`${modo === 'criar' ? 'Nova oportunidade' : 'Editar oportunidade'} · Tsugira`}</title>
      <h1 ref={h1} tabIndex="-1">
        {modo === 'criar' ? 'Nova oportunidade' : 'Editar oportunidade'}
      </h1>
      {/* W3C ARIA22: a região viva já está na página quando o texto entra */}
      <div role="status">{estado === 'carregando' && 'Carregando...'}</div>
      {estado === 'erro' && (
        <ErroAoCarregar
          botao={tentarDeNovo}
          aoTentarDeNovo={() => {
            refazendo.current = true;
            setTentativa(tentativa + 1);
          }}
        />
      )}
      {estado === 'naoEncontrada' && (
        <>
          <Alert tipo="erro">Oportunidade não encontrada.</Alert>
          <p className={layout.alternativa}>
            <Link to="/minhas-oportunidades">Minhas oportunidades</Link>
          </p>
        </>
      )}
      {/* RF-11 / CA-9: organização sem aprovação não tem formulário, só a orientação */}
      {estado === 'pronto' && naoAprovada && (
        <Alert tipo="informativo">
          {statusDaOrganizacao === 'PENDENTE' ? (
            <>
              Sua organização está em análise. Você poderá publicar oportunidades depois que ela for aprovada. Acompanhe o resultado em{' '}
              <Link to="/minha-organizacao">Minha organização</Link>: não enviamos aviso por e-mail.
            </>
          ) : (
            <>
              Sua organização não foi aprovada. Veja o motivo em <Link to="/minha-organizacao">Minha organização</Link>, corrija os dados e salve para pedir uma nova análise.
            </>
          )}
        </Alert>
      )}
      {estado === 'pronto' && naoAprovada && (
        <p className={layout.alternativa}>
          <Link to="/minhas-oportunidades">Voltar para Minhas oportunidades</Link>
        </p>
      )}
      {estado === 'pronto' && !naoAprovada && (
        <>
          <AvisoDeSaida alterado={alterado} />
          <Card>
            <form ref={formulario} onSubmit={enviar} noValidate className={layout.formulario}>
              <Alert tipo="informativo">{AVISO_EDITAL}</Alert>
              <ResumoDeErros campos={resumo} ref={refDoResumo} />
              {mensagem && (
                <Alert tipo="sucesso" ref={alerta}>
                  {mensagem}
                </Alert>
              )}
              <CamposDaOportunidade
                valores={valores}
                erros={erros}
                categorias={categorias}
                aoAlterar={alterar}
                aoSair={aoSair.aoSair}
                aoMudarGrupo={mudarGrupo}
                aoSairDoGrupo={sairDoGrupo}
                aoSairDoLink={campoDoLink.aoSair}
                aoMudarCidade={mudarCidade}
                cidadeOriginal={inicial}
                foraDaLista={foraDaLista && !cidadeMudou}
                travados={travados}
              />
              {erroGeral && (
                <Alert tipo="erro" ref={alerta}>
                  {erroGeral}
                </Alert>
              )}
              {semConfirmar && (
                <Alert tipo="alerta" ref={alerta}>
                  {modo === 'criar' ? 'Não sabemos se a oportunidade foi publicada.' : 'Não sabemos se as alterações foram salvas.'} Confira em{' '}
                  <Link to="/minhas-oportunidades">Minhas oportunidades</Link> antes de enviar de novo.
                </Alert>
              )}
              <div className={layout.acoes}>
                <Button type="submit" carregando={enviando}>
                  {modo === 'criar' ? 'Publicar oportunidade' : 'Salvar alterações'}
                </Button>
                <BotaoCancelar disabled={enviando} />
              </div>
            </form>
          </Card>
        </>
      )}
    </div>
  );
}
