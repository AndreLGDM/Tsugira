import { useEffect, useRef, useState } from 'react';
import Alert from '../../components/Alert/Alert';
import Button from '../../components/Button/Button';
import FormField from '../../components/FormField/FormField';
import Modal from '../../components/Modal/Modal';
import useValidacaoAoSair from '../../useValidacaoAoSair';
import { semConfirmacao } from '../../mensagens';
import { contarPontos, normalizarTexto } from '../../normalizarTexto';
import { validarCategoria } from './regrasDaCategoria';
import styles from './AdminCategoriasPage.module.css';

const AVISO_EDITAL = 'Não crie categorias de saúde, esporte ou religião: o edital não permite.';
const AVISO_NOME_NOVO = 'As oportunidades desta categoria vão mostrar o nome novo.';
const SEM_CONFIRMACAO = { criar: 'criada', editar: 'alterada', remover: 'removida' };
const CAMPOS = ['nome', 'motivo'];

const VERBO_DA_FALHA = { editar: 'alterar', remover: 'remover' };

// RF-09 / CA-13, CA-17: o título é a pergunta da ação; depois de uma falha final (404, 409) diz o que não deu certo
const tituloDe = (modo, categoria, falhou) =>
  falhou
    ? `Não foi possível ${VERBO_DA_FALHA[modo]} a categoria "${categoria.nome}"`
    : modo === 'criar'
      ? 'Nova categoria'
      : modo === 'editar'
        ? `Editar a categoria "${categoria.nome}"`
        : `Remover a categoria "${categoria.nome}"?`;

// UC-28, UC-29, UC-30, RF-09 / CA-13: uma janela só para criar, editar e remover. `aoEnviar(dados)` é da página: devolve a promessa do
// pedido, rejeita com o erro da API e, no sucesso, fecha a janela. `aoFechar(recarregar)` descarta tudo. Os erros dos campos ficam na
// página (`erros`), para o título da aba ganhar "Erro: ".
export default function JanelaDeCategoria({ modo, categoria, erros, setErros, aoRecusar, aoEnviar, aoFechar }) {
  const [valores, setValores] = useState({ nome: categoria?.nome ?? '', motivo: '' });
  const [falha, setFalha] = useState(null); // { texto, final }: o objeto novo a cada falha leva o foco ao aviso de novo
  const [enviando, setEnviando] = useState(false);
  const formulario = useRef(null);
  const alerta = useRef(null);
  const validacao = useValidacaoAoSair(valores, erros, setErros, (atuais) => validarCategoria(atuais, modo, categoria?.nome));

  // RF-09 / CA-13: foco inicial no primeiro campo (o Motivo, ao remover), nunca no botão destrutivo; vem depois do foco que o Modal põe na janela
  useEffect(() => {
    formulario.current.elements[modo === 'remover' ? 'motivo' : 'nome'].focus();
  }, []);

  useEffect(() => {
    if (falha) alerta.current?.focus();
  }, [falha]);

  // RF-09 / CA-16, CA-17: com o envio em andamento, Cancelar e Esc não fecham a janela; a categoria que sumiu recarrega a lista ao fechar
  const fechar = () => !enviando && aoFechar(falha?.recarregar);

  function mudar(evento) {
    setValores({ ...valores, [evento.target.name]: evento.target.value });
    validacao.aoAlterar(evento);
  }

  // o foco vai ao primeiro campo com mensagem
  function recusar(mensagens) {
    setErros(mensagens);
    formulario.current.elements[CAMPOS.find((campo) => mensagens[campo])].focus();
    aoRecusar();
  }

  async function enviar(evento) {
    evento.preventDefault();
    setFalha(null);
    const invalidos = validarCategoria(valores, modo, categoria?.nome);
    if (Object.values(invalidos).some(Boolean)) return recusar(invalidos);
    setErros({});

    setEnviando(true);
    try {
      await aoEnviar({
        ...(modo !== 'remover' && { nome: valores.nome }),
        ...(modo !== 'criar' && { motivo: valores.motivo }),
      });
    } catch (erro) {
      if (erro.status === 404) {
        setFalha({ texto: `A categoria "${categoria.nome}" não existe mais. Ela pode ter sido removida há pouco.`, final: true, recarregar: true });
      } else if (erro.status === 409 && modo === 'remover') {
        setFalha({ texto: erro.message, final: true });
      } else if (erro.status === 409) {
        recusar({ nome: erro.message });
      } else if (erro.campos?.nome || erro.campos?.motivo) {
        recusar({ nome: erro.campos.nome, motivo: erro.campos.motivo });
      } else {
        setFalha({ texto: semConfirmacao(erro) ? `Não foi possível confirmar se a categoria foi ${SEM_CONFIRMACAO[modo]}. Feche esta janela e confira na lista antes de tentar de novo.` : erro.message });
      }
    } finally {
      setEnviando(false);
    }
  }

  return (
    <Modal titulo={tituloDe(modo, categoria, falha?.final)} aoFechar={fechar}>
      {falha?.final ? (
        <>
          <Alert tipo="erro" ref={alerta}>
            {falha.texto}
          </Alert>
          <div className={styles.botoes}>
            <Button variant="secondary" onClick={fechar}>
              Fechar
            </Button>
          </div>
        </>
      ) : (
        <form ref={formulario} onSubmit={enviar} noValidate className={styles.formulario}>
          {modo !== 'remover' && <Alert tipo="informativo">{AVISO_EDITAL}</Alert>}
          {modo === 'editar' && <Alert tipo="informativo">{AVISO_NOME_NOVO}</Alert>}
          {modo === 'remover' && (
            <p className={styles.confirmacao}>A categoria deixará de aparecer na lista e no filtro da busca. Esta ação não pode ser desfeita.</p>
          )}
          {modo !== 'remover' && (
            <FormField
              id="nome"
              label="Nome"
              autoComplete="off"
              obrigatorio
              dica="É assim que a categoria aparece para quem busca oportunidades."
              limite={[3, 60]}
              contagem={(valor) => contarPontos(normalizarTexto(valor))}
              autoCapitalize="sentences"
              value={valores.nome}
              onChange={mudar}
              onBlur={validacao.aoSair}
              erro={erros.nome}
            />
          )}
          {modo !== 'criar' && (
            <FormField
              id="motivo"
              label="Motivo"
              type="textarea"
              rows="3"
              autoComplete="off"
              obrigatorio
              dica="De 10 a 500 caracteres. Fica no histórico das categorias."
              limite={[10, 500]}
              contagem={(valor) => valor.length}
              autoCapitalize="sentences"
              value={valores.motivo}
              onChange={mudar}
              onBlur={validacao.aoSair}
              erro={erros.motivo}
            />
          )}
          {falha && (
            <Alert tipo="erro" ref={alerta}>
              {falha.texto}
            </Alert>
          )}
          <div className={styles.botoes}>
            <Button type="submit" variant={modo === 'remover' ? 'danger' : 'primary'} carregando={enviando}>
              {modo === 'remover' ? 'Remover categoria' : 'Salvar'}
            </Button>
            <Button variant="secondary" disabled={enviando} onClick={fechar}>
              Cancelar
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
