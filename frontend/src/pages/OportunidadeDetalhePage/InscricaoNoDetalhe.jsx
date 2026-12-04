import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import inscricaoService from '../../services/inscricaoService';
import Alert from '../../components/Alert/Alert';
import Button from '../../components/Button/Button';
import FormField from '../../components/FormField/FormField';
import { semConfirmacao } from '../../mensagens';
import styles from './InscricaoNoDetalhe.module.css';

const JA_INSCRITO = 'Você já está inscrito nesta oportunidade.';
const MENSAGEM_LONGA = 'A mensagem pode ter no máximo 500 caracteres.';
const DICA = 'Não inclua dados sensíveis, como números de documentos, renda ou endereço completo.';
const validar = (mensagem) => (mensagem.length > 500 ? MENSAGEM_LONGA : undefined);

// UC-11, UC-21, RF-16 / CA-2, CA-3, CA-11 a CA-13, RF-19: a área de inscrição do CIDADAO no detalhe. Confere a própria inscrição
// (UC-22 com oportunidadeId), mostra "Inscrever-se" ou "Você já está inscrito" e leva o formulário. `focarBotao`: a volta do login.
export default function InscricaoNoDetalhe({ oportunidade, usuario, focarBotao }) {
  const [conferencia, setConferencia] = useState('carregando'); // carregando | erro | pronto
  const [tentativa, setTentativa] = useState(0);
  const [inscrito, setInscrito] = useState(false);
  const [aberto, setAberto] = useState(false); // o formulário está aberto
  const [mensagem, setMensagem] = useState('');
  const [erro, setErro] = useState();
  const [aviso, setAviso] = useState(null); // { tipo: 'enviada' | 'incerta' | 'erro', texto }: o objeto novo a cada resposta leva o foco a ele
  const [enviando, setEnviando] = useState(false);
  const incerta = useRef(false); // um envio anterior terminou sem confirmação (RF-19 / CA-12)
  const abriu = useRef(false);
  const botao = useRef(null);
  const campo = useRef(null);
  const alerta = useRef(null);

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
    const invalido = validar(mensagem);
    setErro(invalido);
    if (invalido) return campo.current.focus();

    setAviso(null);
    setEnviando(true);
    try {
      await inscricaoService.criar({ oportunidadeId: oportunidade.id, mensagem });
      setAviso({ tipo: 'enviada' });
    } catch (falha) {
      if (falha.status === 409 && incerta.current && falha.message === JA_INSCRITO) setAviso({ tipo: 'enviada' }); // o primeiro envio tinha gravado
      else if (semConfirmacao(falha)) {
        incerta.current = true;
        setAviso({ tipo: 'incerta' });
      } else if (falha.campos?.mensagem) setErro(falha.campos.mensagem);
      else setAviso({ tipo: 'erro', texto: falha.message });
    } finally {
      setEnviando(false);
    }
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

  return (
    <div className={styles.area}>
      <div role="status">{conferencia === 'carregando' && 'Carregando...'}</div>
      {conferencia === 'erro' && (
        <>
          <Alert tipo="erro">Não foi possível conferir sua inscrição.</Alert>
          <Button onClick={() => setTentativa(tentativa + 1)}>Tentar de novo</Button>
        </>
      )}
      {conferencia === 'pronto' && inscrito && (
        <p className={styles.texto}>
          <strong>{JA_INSCRITO}</strong> Veja em {minhasInscricoes}.
        </p>
      )}
      {conferencia === 'pronto' && !inscrito && oportunidade.aberta && !aberto && (
        <Button ref={botao} onClick={() => setAberto(true)}>
          Inscrever-se
        </Button>
      )}
      {conferencia === 'pronto' && !inscrito && oportunidade.aberta && aberto && (
        <form onSubmit={enviar} noValidate className={styles.formulario}>
          <FormField
            id="mensagem"
            ref={campo}
            label="Mensagem (opcional)"
            type="textarea"
            rows="4"
            autoComplete="off"
            autoCapitalize="sentences"
            dica={DICA}
            limite={[0, 500]}
            contagem={(valor) => valor.length}
            value={mensagem}
            onChange={({ target }) => {
              setMensagem(target.value);
              if (erro) setErro(validar(target.value));
            }}
            onBlur={() => mensagem && setErro(validar(mensagem))}
            erro={erro}
          />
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
            <Button variant="secondary" disabled={enviando} onClick={() => setAberto(false)}>
              Cancelar
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
