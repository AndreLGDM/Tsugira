import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import inscricaoService from '../../services/inscricaoService';
import Alert from '../../components/Alert/Alert';
import AvisoDeSaida from '../../components/AvisoDeSaida/AvisoDeSaida';
import Button from '../../components/Button/Button';
import Card from '../../components/Card/Card';
import CampoDeMensagem, { validarMensagem } from '../../components/CampoDeMensagem/CampoDeMensagem';
import Toast from '../../components/Toast/Toast';
import formatarData from '../../formatarData';
import { semConfirmacao } from '../../mensagens';
import { STATUS_INSCRICAO } from '../../textosDeLista';
import styles from './MinhasInscricoesPage.module.css';

const buscar = <Link to="/oportunidades">Buscar oportunidades</Link>;

// RF-20 / CA-5: "Início em 10/01/2027 às 09:00, em Rua da Aurora, 100." ou, online, "..., online."
function textoDoInicio({ oportunidadeInicio, oportunidadeLocal, oportunidadeModalidade }) {
  if (!oportunidadeInicio) return '';
  return ` Início em ${formatarData(oportunidadeInicio)}, ${oportunidadeModalidade === 'ONLINE' ? 'online' : `em ${oportunidadeLocal}`}.`;
}

// O que a pessoa precisa saber e fazer agora, pelo status e pela situação da oportunidade (RF-20 / CA-3, CA-5 a CA-8).
function ProximoPasso({ inscricao, email }) {
  if (!inscricao.oportunidadeDisponivel) {
    return (
      <Alert tipo="erro">
        Esta oportunidade saiu do Tsugira. Não vá ao local nem envie dinheiro ou documentos a quem falar em nome dela. {buscar}
      </Alert>
    );
  }
  const { status, criadoEm, oportunidadeEditadaEm, oportunidadeInicio } = inscricao;
  const atualizada = oportunidadeEditadaEm && oportunidadeEditadaEm > criadoEm;
  return (
    <>
      {atualizada && (
        <Alert tipo="informativo">
          {`A organização atualizou esta oportunidade em ${formatarData(oportunidadeEditadaEm.slice(0, 10))}, depois da sua inscrição. Confira o início e o local.`}
        </Alert>
      )}
      {status === 'ACEITA' && (
        <p className={styles.texto}>
          {`Próximo passo: a organização vai responder para ${email}. Confira também a caixa de spam.${textoDoInicio(inscricao)}`}
        </p>
      )}
      {status === 'RECUSADA' && (
        <>
          <p className={styles.texto}>
            Próximo passo: esta inscrição não foi aceita. Veja outras oportunidades na busca. Se cancelar esta inscrição, a organização deixa de ver seu nome, seu e-mail e sua mensagem.
          </p>
          <p className={styles.texto}>{buscar}</p>
        </>
      )}
      {status === 'PENDENTE' && oportunidadeInicio && new Date(oportunidadeInicio) < new Date() && (
        <>
          <p className={styles.texto}>A organização não respondeu e a oportunidade já começou. Veja outras oportunidades na busca.</p>
          <p className={styles.texto}>{buscar}</p>
        </>
      )}
    </>
  );
}

// UC-22, UC-23, RF-20, RF-21: uma inscrição da lista. O `id` e o `tabIndex` deixam a página levar o foco a ela; `aviso` é o resultado de uma
// ação: "Mensagem salva." fica no cartão, logo depois dos botões; com `avisoAntes`, o aviso fica acima dele (no lugar da inscrição cancelada).
// `aoSalvar(nova)` entrega a inscrição que a API devolveu. `aoMudarErro(id, erro)` e `aoRecusar()` levam o erro do campo ao título da aba
// ("Erro: ", RNF-10 / CA-14), que é da página.
export default function InscricaoNaLista({ inscricao, email, origem, aviso, avisoAntes, fecharAviso, aoCancelar, aoSalvar, aoMudarErro, aoRecusar }) {
  const [editando, setEditando] = useState(false);
  const [mensagem, setMensagem] = useState('');
  const [erro, setErro] = useState();
  const [falha, setFalha] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const campo = useRef(null);
  const botaoEditar = useRef(null);
  const alerta = useRef(null);
  const abriu = useRef(false);
  const { id, oportunidadeTitulo, oportunidadeDisponivel, status } = inscricao;

  // RF-21 / CA-7: abrir leva o foco ao campo; salvar ou descartar o devolve ao botão de editar
  useEffect(() => {
    if (editando) campo.current?.focus();
    else if (abriu.current) botaoEditar.current?.focus();
    abriu.current = editando;
  }, [editando]);

  useEffect(() => {
    if (falha) alerta.current?.focus();
  }, [falha]);

  useEffect(() => {
    aoMudarErro(id, erro);
    return () => aoMudarErro(id, undefined);
  }, [id, erro, aoMudarErro]);

  function abrir() {
    setMensagem(inscricao.mensagem ?? '');
    setErro(undefined);
    setFalha(null);
    setEditando(true);
  }

  async function salvar(evento) {
    evento.preventDefault();
    const invalido = validarMensagem(mensagem);
    setErro(invalido);
    if (invalido) {
      aoRecusar();
      return campo.current.focus();
    }

    setFalha(null);
    setEnviando(true);
    try {
      const nova = await inscricaoService.atualizarMensagem(id, { mensagem });
      setEditando(false);
      aoSalvar(nova);
    } catch (e) {
      if (e.campos?.mensagem) {
        setErro(e.campos.mensagem); // RS-17: a mensagem da API fica junto do campo, com o foco
        aoRecusar();
        campo.current.focus();
      } else setFalha({ texto: semConfirmacao(e) ? 'Não foi possível confirmar se a mensagem foi salva. Atualize a página e confira antes de tentar de novo.' : e.message });
    } finally {
      setEnviando(false);
    }
  }

  const avisoDaAcao = aviso && (
    <Toast noLugar aoFechar={fecharAviso}>
      {aviso}
    </Toast>
  );

  return (
    <li id={`inscricao-${id}`} tabIndex="-1" className={styles.item}>
      {/* RNF-10 / CA-7: só enquanto edita (a lista tem até 20 inscrições) */}
      {editando && <AvisoDeSaida alterado={mensagem !== (inscricao.mensagem ?? '')} />}
      {avisoAntes && avisoDaAcao}
      <Card>
        <h3 className={styles.titulo}>
          {oportunidadeDisponivel ? (
            <Link to={`/oportunidades/${inscricao.oportunidadeId}`} state={{ minhasInscricoes: origem }}>
              {oportunidadeTitulo}
            </Link>
          ) : (
            oportunidadeTitulo
          )}
        </h3>
        <p className={styles.texto}>{inscricao.organizacaoNome}</p>
        <p className={styles.texto}>Inscrição feita em {formatarData(inscricao.criadoEm.slice(0, 10))}</p>
        <p className={styles.texto}>
          {status === 'PENDENTE' ? (
            <>
              <strong aria-live="polite">{STATUS_INSCRICAO[status]}</strong>: a organização ainda não respondeu.
            </>
          ) : (
            <>
              Status: <strong aria-live="polite">{STATUS_INSCRICAO[status]}</strong>
            </>
          )}
        </p>
        {editando ? (
          <form onSubmit={salvar} noValidate className={styles.formulario}>
            <CampoDeMensagem id={`mensagem-${id}`} ref={campo} label="Mensagem" valor={mensagem} erro={erro} aoMudar={setMensagem} aoErro={setErro} />
            {falha && (
              <Alert tipo="erro" ref={alerta}>
                {falha.texto}
              </Alert>
            )}
            <div className={styles.botoes}>
              <Button type="submit" carregando={enviando}>
                Salvar mensagem
              </Button>
              <Button variant="secondary" disabled={enviando} onClick={() => setEditando(false)}>
                Descartar alterações
              </Button>
            </div>
          </form>
        ) : (
          inscricao.mensagem && (
            <>
              <p className={styles.rotulo}>Sua mensagem</p>
              <p className={styles.mensagem}>{inscricao.mensagem}</p>
            </>
          )
        )}
        <ProximoPasso inscricao={inscricao} email={email} />
        {!editando && (
          <div className={styles.acoes}>
            {oportunidadeDisponivel && status === 'PENDENTE' && (
              <Button ref={botaoEditar} variant="secondary" aria-label={`Editar mensagem da inscrição em "${oportunidadeTitulo}"`} onClick={abrir}>
                Editar mensagem
              </Button>
            )}
            <Button variant="secondary" aria-label={`Cancelar inscrição em "${oportunidadeTitulo}"`} onClick={aoCancelar}>
              Cancelar inscrição
            </Button>
          </div>
        )}
        {!avisoAntes && avisoDaAcao}
      </Card>
    </li>
  );
}
