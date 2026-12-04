import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import inscricaoService from '../../services/inscricaoService';
import Alert from '../../components/Alert/Alert';
import AvisoDeSaida, { JanelaSairSemSalvar } from '../../components/AvisoDeSaida/AvisoDeSaida';
import Button from '../../components/Button/Button';
import CampoDeMensagem, { validarMensagem } from '../../components/CampoDeMensagem/CampoDeMensagem';
import { semConfirmacao } from '../../mensagens';
import styles from './InscricaoNoDetalhe.module.css';

const JA_FEITA = 'Sua inscrição nesta oportunidade já foi feita.';
const JA_INSCRITO_API = 'Você já está inscrito nesta oportunidade.'; // o 409 da API; a tela usa a linguagem neutra de JA_FEITA

// UC-11, UC-21, RF-16 / CA-2, CA-3, CA-11 a CA-13, RF-19: a área de inscrição do CIDADAO no detalhe. Confere a própria inscrição
// (UC-22 com oportunidadeId), mostra "Inscrever-se" ou "Sua inscrição nesta oportunidade já foi feita" e leva o formulário. `focarBotao`: a volta do
// login. `aoMudarErro(erro)` e `aoRecusar()` levam o erro do campo ao título da aba ("Erro: ", RNF-10 / CA-14), que é da página.
export default function InscricaoNoDetalhe({ oportunidade, usuario, focarBotao, aoMudarErro, aoRecusar }) {
  const [conferencia, setConferencia] = useState('carregando'); // carregando | erro | pronto
  const [tentativa, setTentativa] = useState(0);
  const [inscrito, setInscrito] = useState(false);
  const [aberto, setAberto] = useState(false); // o formulário está aberto
  const [mensagem, setMensagem] = useState('');
  const [erro, setErro] = useState();
  const [aviso, setAviso] = useState(null); // { tipo: 'enviada' | 'incerta' | 'erro' | 'ja' | 'saiu', texto }: o objeto novo a cada resposta leva o foco a ele
  const [saindo, setSaindo] = useState(false); // "Cancelar" com a mensagem alterada pergunta "Sair sem salvar?"
  const [enviando, setEnviando] = useState(false);
  const incerta = useRef(false); // um envio anterior terminou sem confirmação (RF-19 / CA-12)
  const abriu = useRef(false);
  const botao = useRef(null);
  const campo = useRef(null);
  const alerta = useRef(null);
  const tentarDeNovo = useRef(null);
  const refazendo = useRef(false); // "Tentar de novo" foi acionado e a resposta ainda não chegou

  useEffect(() => {
    let ativo = true;
    setConferencia('carregando');
    inscricaoService
      .listarMinhas({ oportunidadeId: oportunidade.id })
      .then((minhas) => {
        if (!ativo) return;
        setInscrito(minhas.totalElementos > 0);
        setConferencia('pronto');
      })
      .catch(() => ativo && setConferencia('erro'));
    return () => {
      ativo = false;
    };
  }, [oportunidade.id, tentativa]);

  // RF-16 / CA-12: na volta do login, o foco fica em "Inscrever-se"
  useEffect(() => {
    if (conferencia === 'pronto' && focarBotao) botao.current?.focus();
  }, [conferencia, focarBotao]);

  // RNF-10 / CA-4: depois de "Tentar de novo" o botão some; quando a resposta chega, o foco vai a "Inscrever-se" ou ao texto de inscrição já feita
  // (ou ao novo "Tentar de novo", se falhou de novo)
  useEffect(() => {
    if (conferencia === 'pronto' && refazendo.current) (inscrito ? alerta : botao).current?.focus();
    if (conferencia === 'erro' && refazendo.current) tentarDeNovo.current?.focus();
    if (conferencia !== 'carregando') refazendo.current = false;
  }, [conferencia]);

  useEffect(() => {
    aoMudarErro(erro);
    return () => aoMudarErro(undefined);
  }, [erro, aoMudarErro]);

  // abrir leva o foco ao campo; fechar o devolve a "Inscrever-se"
  useEffect(() => {
    if (aberto) campo.current?.focus();
    else if (abriu.current) botao.current?.focus();
    abriu.current = aberto;
  }, [aberto]);

  useEffect(() => {
    if (aviso) alerta.current?.focus();
  }, [aviso]);

  async function enviar(evento) {
    evento.preventDefault();
    const invalido = validarMensagem(mensagem);
    setErro(invalido);
    if (invalido) {
      aoRecusar();
      return campo.current.focus();
    }

    setAviso(null);
    setEnviando(true);
    try {
      await inscricaoService.criar({ oportunidadeId: oportunidade.id, mensagem });
      setAviso({ tipo: 'enviada' });
    } catch (falha) {
      const repetida = falha.status === 409 && falha.message === JA_INSCRITO_API;
      if (repetida && incerta.current) setAviso({ tipo: 'enviada' }); // o primeiro envio tinha gravado
      else if (repetida) {
        // RF-19 / CA-2: a inscrição já existe; o texto fixo toma o lugar do formulário
        setInscrito(true);
        fechar();
        setAviso({ tipo: 'ja' });
      } else if (falha.status === 404 || falha.status === 409) setAviso({ tipo: 'saiu', texto: falha.message }); // RF-19 / CA-4, CA-5: encerrada ou removida
      else if (semConfirmacao(falha)) {
        incerta.current = true;
        setAviso({ tipo: 'incerta' });
      } else if (falha.campos?.mensagem) {
        setErro(falha.campos.mensagem); // RS-17: a mensagem da API fica junto do campo, com o foco
        aoRecusar();
        campo.current.focus();
      } else setAviso({ tipo: 'erro', texto: falha.message });
    } finally {
      setEnviando(false);
    }
  }

  // fecha o formulário e limpa o que foi digitado
  function fechar() {
    setAberto(false);
    setMensagem('');
    setErro(undefined);
    setSaindo(false);
  }

  const minhasInscricoes = <Link to="/minhas-inscricoes">Minhas inscrições</Link>;

  if (aviso?.tipo === 'enviada') {
    return (
      <Alert tipo="sucesso" ref={alerta}>
        <strong>Inscrição enviada.</strong> Próximo passo: a organização vai analisar sua inscrição. Acompanhe a resposta em {minhasInscricoes}. A organização vai responder para {usuario.email}.
        Confira também a caixa de spam.
      </Alert>
    );
  }

  // RF-19 / CA-4, CA-5: a inscrição não pode mais ser feita (encerrada ou oportunidade removida): fica o aviso e o caminho para outras
  if (aviso?.tipo === 'saiu') {
    return (
      <Alert tipo="erro" ref={alerta}>
        {aviso.texto} <Link to="/oportunidades">Buscar oportunidades</Link>
      </Alert>
    );
  }

  return (
    <div className={styles.area}>
      {/* a região viva existe sempre; vazia, não ocupa espaço (nem a folga do grid) */}
      <div role="status" className={conferencia === 'carregando' ? undefined : styles.oculto}>
        {conferencia === 'carregando' && 'Carregando...'}
      </div>
      {conferencia === 'erro' && (
        <>
          <Alert tipo="erro">Não foi possível conferir sua inscrição. Confira sua internet e tente de novo.</Alert>
          <Button
            ref={tentarDeNovo}
            onClick={() => {
              refazendo.current = true;
              setTentativa(tentativa + 1);
            }}
          >
            Tentar de novo
          </Button>
        </>
      )}
      {inscrito && (
        <p ref={alerta} tabIndex="-1" className={styles.texto}>
          <strong>{JA_FEITA}</strong> Veja em {minhasInscricoes}.
        </p>
      )}
      {conferencia === 'pronto' && !inscrito && oportunidade.aberta && !aberto && (
        <Button ref={botao} onClick={() => setAberto(true)}>
          Inscrever-se
        </Button>
      )}
      {conferencia === 'pronto' && !inscrito && oportunidade.aberta && aberto && (
        <form onSubmit={enviar} noValidate aria-label="Inscrever-se nesta oportunidade" className={styles.formulario}>
          {/* RNF-10 / CA-7: sair da tela com a mensagem alterada pergunta antes */}
          <AvisoDeSaida alterado={mensagem !== ''} />
          <CampoDeMensagem id="mensagem" ref={campo} label="Mensagem (opcional)" valor={mensagem} erro={erro} aoMudar={setMensagem} aoErro={setErro} />
          <p className={styles.texto}>A organização verá seu nome, seu e-mail e esta mensagem.</p>
          {aviso?.tipo === 'incerta' && (
            <Alert tipo="erro" ref={alerta}>
              Não sabemos se a inscrição foi enviada. Confira em {minhasInscricoes}.
            </Alert>
          )}
          {aviso?.tipo === 'erro' && (
            <Alert tipo="erro" ref={alerta}>
              {aviso.texto}
            </Alert>
          )}
          <div className={styles.botoes}>
            <Button type="submit" carregando={enviando}>
              Enviar inscrição
            </Button>
            <Button variant="secondary" disabled={enviando} onClick={() => (mensagem ? setSaindo(true) : fechar())}>
              Cancelar
            </Button>
          </div>
        </form>
      )}
      {saindo && <JanelaSairSemSalvar aoSair={fechar} aoContinuar={() => setSaindo(false)} />}
    </div>
  );
}
