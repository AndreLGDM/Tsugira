import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import inscricaoService from '../../services/inscricaoService';
import Alert from '../../components/Alert/Alert';
import Button from '../../components/Button/Button';
import Card from '../../components/Card/Card';
import FormField from '../../components/FormField/FormField';
import Toast from '../../components/Toast/Toast';
import formatarData from '../../formatarData';
import { semConfirmacao } from '../../mensagens';
import { STATUS_INSCRICAO } from '../../textosDeLista';
import styles from './MinhasInscricoesPage.module.css';

const GRATUITA = 'A participação é gratuita. Desconfie de quem pedir pagamento, senha ou foto de documento.';
const MENSAGEM_LONGA = 'A mensagem pode ter no máximo 500 caracteres.';
const DICA = 'Não inclua dados sensíveis, como números de documentos, renda ou endereço completo.';
const validar = (mensagem) => (mensagem.length > 500 ? MENSAGEM_LONGA : undefined);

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
      <Alert tipo="informativo">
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
          {`Próximo passo: a organização vai responder para ${email}. Confira também a caixa de spam.${textoDoInicio(inscricao)} ${GRATUITA}`}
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
// ação (cancelar, salvar a mensagem), logo abaixo do cartão ou, com `avisoAntes`, logo acima (no lugar da inscrição cancelada). `aoSalvar(nova)`
// entrega a inscrição que a API devolveu.
export default function InscricaoNaLista({ inscricao, email, origem, aviso, avisoAntes, fecharAviso, aoCancelar, aoSalvar }) {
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

  function abrir() {
    setMensagem(inscricao.mensagem ?? '');
    setErro(undefined);
    setFalha(null);
    setEditando(true);
  }

  async function salvar(evento) {
    evento.preventDefault();
    const invalido = validar(mensagem);
    setErro(invalido);
    if (invalido) return campo.current.focus();

    setFalha(null);
    setEnviando(true);
    try {
      const nova = await inscricaoService.atualizarMensagem(id, { mensagem });
      setEditando(false);
      aoSalvar(nova);
    } catch (e) {
      if (e.campos?.mensagem) setErro(e.campos.mensagem);
      else setFalha({ texto: semConfirmacao(e) ? 'Não foi possível confirmar se a mensagem foi salva. Atualize a página e confira antes de tentar de novo.' : e.message });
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
      {avisoAntes && avisoDaAcao}
      <Card>
        <h2 className={styles.titulo}>
          {oportunidadeDisponivel ? (
            <Link to={`/oportunidades/${inscricao.oportunidadeId}`} state={{ minhasInscricoes: origem }}>
              {oportunidadeTitulo}
            </Link>
          ) : (
            oportunidadeTitulo
          )}
        </h2>
        <p className={styles.texto}>{inscricao.organizacaoNome}</p>
        <p className={styles.texto}>Inscrição feita em {formatarData(inscricao.criadoEm.slice(0, 10))}</p>
        <p className={styles.texto}>
          Status: <strong aria-live="polite">{STATUS_INSCRICAO[status]}</strong>
        </p>
        {editando ? (
          <form onSubmit={salvar} noValidate className={styles.formulario}>
            <FormField
              id={`mensagem-${id}`}
              ref={campo}
              label="Mensagem"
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
      </Card>
      {!avisoAntes && avisoDaAcao}
    </li>
  );
}
