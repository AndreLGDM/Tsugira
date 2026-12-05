import LinkExterno from '../../components/LinkExterno/LinkExterno';
import { Fragment, useEffect, useRef, useState } from 'react';
import organizacaoService from '../../services/organizacaoService';
import Alert from '../../components/Alert/Alert';
import Button from '../../components/Button/Button';
import ErroAoCarregar from '../../components/ErroAoCarregar/ErroAoCarregar';
import FormField from '../../components/FormField/FormField';
import Input, { IconeDoAviso } from '../../components/Input/Input';
import Modal from '../../components/Modal/Modal';
import { formatarCnpj } from '../../cnpj';
import { CONFERENCIA_APROVACAO, STATUS_ORGANIZACAO } from '../../textosDeLista';
import { UltimaDecisao } from './PecasDaOrganizacao';
import { mensagemDaFalha, validarAprovacao } from './validarDecisao';
import styles from './JanelaDeAprovacao.module.css';

const PRIMEIRA = Object.keys(CONFERENCIA_APROVACAO)[0];
const DADOS_MUDARAM = 'Os dados da organização mudaram. Confira de novo.'; // o 409 da versão; outro 409 não refaz a consulta nem desmarca as caixas
const DICA_OBSERVACAO = 'De 10 a 500 caracteres. Fica no histórico da organização.';
// RS-30: a observação fica guardada mesmo que a organização exclua a conta
const AVISO_DADOS_PESSOAIS =
  'Não escreva dados pessoais do responsável, como nome, e-mail, telefone ou documento: este registro continua guardado mesmo que a organização exclua a conta.';

// UC-44, RF-08 / CA-20, CA-21, RS-48: o que o ADMIN confere antes de aprovar, tudo como texto (RS-20).
function DadosParaConferir({ analise: { organizacao, emailResponsavel, nomesRepetidos, cnpjsRepetidos = [] } }) {
  return (
    <section className={styles.dados} aria-label="Dados para conferir">
      <p>{organizacao.descricao}</p>
      <p>
        {organizacao.cidade}, {organizacao.uf}
      </p>
      <LinkExterno link={organizacao.link} />
      <p>E-mail informado no cadastro (não confirmado): {emailResponsavel}</p>
      {nomesRepetidos.length > 0 && (
        <p className={styles.repetido}>
          Já existe outra organização com este nome: {nomesRepetidos.map(({ nome, status }) => `${nome} (${STATUS_ORGANIZACAO[status]})`).join(', ')}. Confira se não é
          uma imitação antes de aprovar.
        </p>
      )}
      <p>{organizacao.cnpj ? `CNPJ informado: ${formatarCnpj(organizacao.cnpj)}` : 'Esta organização não informou CNPJ.'}</p>
      {cnpjsRepetidos.length > 0 && (
        <p className={styles.repetido}>
          Outra organização informou o mesmo CNPJ ou um da mesma empresa: {cnpjsRepetidos.map(({ nome, status }) => `${nome} (${STATUS_ORGANIZACAO[status]})`).join(', ')}. Confira se não
          é uma imitação antes de aprovar.
        </p>
      )}
      <UltimaDecisao organizacao={organizacao} />
    </section>
  );
}

// UC-26, UC-44, RF-08 / CA-19: a janela de aprovação. `aoAprovar(dados)` é da página: devolve a promessa do pedido, rejeita com o erro
// da API e, no sucesso, fecha a janela. `erros`, `setErros` e `aoRecusar` são da página, que põe "Erro: " no título da aba (como na janela de rejeição). `aoFechar(recarregar)` descarta tudo, sem "Sair sem salvar?": a janela vem vazia a cada abertura.
export default function JanelaDeAprovacao({ organizacao, erros, setErros, aoRecusar, aoAprovar, aoFechar }) {
  const [consulta, setConsulta] = useState({ estado: 'carregando' }); // carregando | erro | naoEncontrada | pronto (com `analise`)
  const [conferencias, setConferencias] = useState([]);
  const [observacao, setObservacao] = useState('');
  const [falha, setFalha] = useState(null); // { texto }: o objeto novo a cada falha leva o foco ao aviso de novo
  const [enviando, setEnviando] = useState(false);
  const formulario = useRef(null);
  const alerta = useRef(null);
  const titulo = useRef(null);
  const refazendo = useRef(false); // "Tentar de novo" foi acionado e a resposta ainda não chegou
  const tentarDeNovo = useRef(null);
  const mudou = useRef({ conferencias: false, observacao: false }); // RNF-10 / CA-13: só confere ao sair o que a pessoa mexeu

  // Depois do 409 a consulta refaz sem tirar o formulário da tela (`silenciosa`): a observação e o foco ficam onde estão.
  function consultar(silenciosa = false) {
    if (!silenciosa) setConsulta({ estado: 'carregando' });
    organizacaoService
      .consultarAnalise(organizacao.id)
      .then((analise) => setConsulta({ estado: 'pronto', analise }))
      .catch((erro) => setConsulta({ estado: erro.status === 404 ? 'naoEncontrada' : 'erro' }));
  }

  // uma consulta por abertura da janela
  useEffect(() => {
    consultar();
  }, []);

  // RNF-10 / CA-4: depois de "Tentar de novo" o botão some; o foco fica no título da janela enquanto carrega (e quando o conteúdo chega)
  // e vai ao novo "Tentar de novo" se falhar outra vez, em vez de cair no body
  useEffect(() => {
    if (!refazendo.current) return;
    if (consulta.estado === 'carregando') titulo.current.focus();
    else {
      if (consulta.estado === 'erro') tentarDeNovo.current.focus();
      refazendo.current = false;
    }
  }, [consulta.estado]);

  useEffect(() => {
    if (falha) alerta.current?.focus();
  }, [falha]);

  // RF-08 / CA-19: com o envio em andamento, Cancelar e Esc não fecham a janela
  const fechar = (recarregar) => !enviando && aoFechar(recarregar);

  const alternar = (codigo) => {
    mudou.current.conferencias = true;
    const novas = conferencias.includes(codigo) ? conferencias.filter((c) => c !== codigo) : [...conferencias, codigo];
    setConferencias(novas);
    if (erros.conferencias) setErros({ ...erros, conferencias: validarAprovacao(novas, observacao).conferencias });
  };

  const mudarObservacao = ({ target }) => {
    mudou.current.observacao = true;
    setObservacao(target.value);
    if (erros.observacao) setErros({ ...erros, observacao: validarAprovacao(conferencias, target.value).observacao });
  };

  // só acrescenta mensagem: o 400 do servidor (RS-17) não some ao tirar o foco
  const sairDe = (campo) => {
    const mensagem = mudou.current[campo] && validarAprovacao(conferencias, observacao)[campo];
    if (mensagem) setErros((atuais) => ({ ...atuais, [campo]: mensagem }));
  };
  // passar de uma caixa para outra do grupo não conta
  const sairDoGrupo = (evento) => {
    if (!evento.currentTarget.contains(evento.relatedTarget)) sairDe('conferencias');
  };

  async function enviar(evento) {
    evento.preventDefault();
    setFalha(null);
    const invalidos = validarAprovacao(conferencias, observacao);
    setErros(invalidos);
    if (invalidos.conferencias || invalidos.observacao) aoRecusar(); // RNF-10 / CA-14: "Erro: " no título da aba
    if (invalidos.conferencias) return formulario.current.elements[PRIMEIRA].focus();
    if (invalidos.observacao) return formulario.current.elements.observacao.focus();

    setEnviando(true);
    try {
      // conferências na ordem da tela; a versão é a da última consulta (RS-15)
      await aoAprovar({
        conferencias: Object.keys(CONFERENCIA_APROVACAO).filter((codigo) => conferencias.includes(codigo)),
        observacao: observacao.trim(),
        versao: consulta.analise.versao,
      });
    } catch (erro) {
      if (erro.status === 409) {
        setFalha({ texto: erro.message });
        // a conferência anterior foi feita sobre outros dados: as caixas voltam desmarcadas (o 409 do CNPJ já conferido as mantém, RF-08 / CA-39)
        if (erro.message === DADOS_MUDARAM) {
          setConferencias([]);
          consultar(true);
        }
      } else if (erro.campos?.conferencias || erro.campos?.observacao) {
        setErros({ conferencias: erro.campos.conferencias, observacao: erro.campos.observacao });
        aoRecusar();
      } else {
        setFalha({ texto: mensagemDaFalha(erro, 'aprovar', organizacao.nome) });
      }
    } finally {
      setEnviando(false);
    }
  }

  const { estado, analise } = consulta;
  return (
    <Modal titulo={`Aprovar a organização '${organizacao.nome}'`} refDoTitulo={titulo} aoFechar={() => fechar(estado === 'naoEncontrada')}>
      {/* a região viva já está na janela quando o texto entra */}
      <div role="status">{estado === 'carregando' && 'Carregando...'}</div>
      {estado === 'erro' && (
        <ErroAoCarregar
          botao={tentarDeNovo}
          aoTentarDeNovo={() => {
            refazendo.current = true;
            consultar();
          }}
        />
      )}
      {estado === 'naoEncontrada' && <Alert tipo="erro">Organização não encontrada.</Alert>}
      {estado === 'pronto' && <DadosParaConferir analise={analise} />}
      {estado === 'pronto' && (
        <form ref={formulario} onSubmit={enviar} noValidate className={styles.formulario}>
          <fieldset className={styles.grupo} aria-describedby="conferencias-erro" onBlur={sairDoGrupo}>
            <legend className={styles.legenda}>
              O que você conferiu?
              <span className={styles.obrigatorio} aria-hidden="true">
                {' '}
                (obrigatório)
              </span>
            </legend>
            {Object.entries(CONFERENCIA_APROVACAO)
              .filter(([codigo]) => codigo !== 'CNPJ_CONFERIDO' || analise.organizacao.cnpj) // RS-52: a caixa do CNPJ só para organização com CNPJ
              .map(([codigo, texto]) => (
                <Fragment key={codigo}>
                  <div className={styles.caixa}>
                    <Input type="checkbox" id={codigo} name={codigo} checked={conferencias.includes(codigo)} onChange={() => alternar(codigo)} />
                    <label htmlFor={codigo}>{texto}</label>
                  </div>
                  {/* RF-08 / CA-20: sem link, a primeira conferência não tem o que conferir; o aviso fica junto dela */}
                  {codigo === PRIMEIRA && !analise.organizacao.link && <p className={styles.semLink}>Esta organização não informou link.</p>}
                </Fragment>
            ))}
            <p id="conferencias-erro" className={styles.erro} aria-live="polite">
              {erros.conferencias && (
                <>
                  <IconeDoAviso />
                  <span className={styles.oculto}>Erro:</span> <span>{erros.conferencias}</span>
                </>
              )}
            </p>
          </fieldset>
          <FormField
            id="observacao"
            label="Observação"
            type="textarea"
            rows="3"
            autoComplete="off"
            obrigatorio
            dica={`${DICA_OBSERVACAO} ${AVISO_DADOS_PESSOAIS}`}
            limite={[10, 500]}
            value={observacao}
            onChange={mudarObservacao}
            onBlur={() => sairDe('observacao')}
            erro={erros.observacao}
          />
          {falha && (
            <Alert tipo="erro" ref={alerta}>
              {falha.texto}
            </Alert>
          )}
          <div className={styles.botoes}>
            <Button type="submit" carregando={enviando}>
              Aprovar
            </Button>
            <Button variant="secondary" disabled={enviando} onClick={() => fechar(false)}>
              Cancelar
            </Button>
          </div>
        </form>
      )}
      {estado !== 'pronto' && (
        <div className={styles.botoes}>
          <Button variant="secondary" onClick={() => aoFechar(estado === 'naoEncontrada')}>
            {estado === 'naoEncontrada' ? 'Fechar' : 'Cancelar'}
          </Button>
        </div>
      )}
    </Modal>
  );
}
