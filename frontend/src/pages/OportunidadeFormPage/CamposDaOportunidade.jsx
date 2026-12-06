import Alert from '../../components/Alert/Alert';
import CampoDeCidade from '../../components/CampoDeCidade/CampoDeCidade';
import CampoDeDataEHora from '../../components/CampoDeDataEHora/CampoDeDataEHora';
import FormField from '../../components/FormField/FormField';
import { contarPontos, normalizarTexto } from '../../normalizarTexto';
import { MODALIDADE, PUBLICO_PRIORITARIO } from '../../textosDeLista';
import { NOMES_DAS_UFS, UFS } from '../../validarOrganizacao';

// RF-13 / CA-8: o mesmo texto da API (409), mostrado antes de a pessoa tentar mudar.
const TRAVA =
  'Esta oportunidade já tem inscrições aceitas: local, cidade, UF, início e modalidade não podem mudar. Se remover a oportunidade para publicar outra, quem já tem inscrição aceita perde a vaga.';
// RS-48: a explicação curta que fica junto de cada campo travado, dentro da descrição dele (aria-describedby).
const TRAVA_CURTA = 'Não pode mudar: esta oportunidade já tem inscrição aceita.';
// RF-13 / CA-11: o aviso do dado antigo; com a trava, a cidade não muda, então só se diz que ela está fora da lista.
const AVISO_ANTIGO = 'Cidade fora da lista do IBGE. Escolha uma cidade da lista.';
const AVISO_ANTIGO_TRAVADO = 'Cidade fora da lista do IBGE.';
const DICA_PESSOAS = 'Este texto aparece para todas as pessoas. Não escreva telefone nem endereço de uma pessoa.';

// Opções de um seletor a partir de um objeto { CODIGO: texto }.
const opcoes = (textos) =>
  Object.entries(textos).map(([codigo, texto]) => (
    <option key={codigo} value={codigo}>
      {texto}
    </option>
  ));

// RF-11 / CA-18, CA-19: "Estado (UF)" vem antes da cidade; a cidade é o CampoDeCidade (`aoMudarCidade(cidade, naLista)`), opcional com "Online"; `foraDaLista`
// (RF-13 / CA-11) é o dado antigo: o aviso junto do campo, ou, com a trava, junto da explicação.
// RF-11, RF-13: os campos da oportunidade, iguais ao publicar e ao editar. `aoAlterar` e `aoSair` são dos campos de texto e seletores (o nome
// do campo é a chave do erro); com `travados` (inscrição aceita, RF-13 / CA-8, RS-48), modalidade, cidade, UF, local e início ficam desativados, cada um com a explicação junto dele; os dois grupos de data têm `aoMudarGrupo(nome, valores)` e `aoSairDoGrupo(nome)`; `aoSairDoLink` completa e confere o link (RS-21).
export default function CamposDaOportunidade({ valores, erros, categorias, aoAlterar, aoSair, aoMudarGrupo, aoSairDoGrupo, aoSairDoLink, aoMudarCidade, foraDaLista = false, travados = false }) {
  const trava = travados ? { disabled: true } : {};
  const comNota = (dica) => (travados ? [dica, TRAVA_CURTA].filter(Boolean).join(' ') : dica);
  return (
    <>
      <FormField
        id="titulo"
        label="Título"
        autoComplete="off"
        obrigatorio
        limite={[5, 120]}
        contagem={(valor) => contarPontos(normalizarTexto(valor))}
        autoCapitalize="sentences"
        value={valores.titulo}
        onChange={aoAlterar}
        onBlur={aoSair}
        erro={erros.titulo}
      />
      <FormField
        id="descricao"
        label="Descrição"
        type="textarea"
        rows="5"
        autoComplete="off"
        obrigatorio
        dica={DICA_PESSOAS}
        limite={[20, 2000]}
        autoCapitalize="sentences"
        value={valores.descricao}
        onChange={aoAlterar}
        onBlur={aoSair}
        erro={erros.descricao}
      />
      <FormField id="categoriaId" label="Categoria" type="select" obrigatorio value={valores.categoriaId} onChange={aoAlterar} onBlur={aoSair} erro={erros.categoriaId}>
        <option value="">Escolha a categoria</option>
        {categorias.map(({ id, nome }) => (
          <option key={id} value={id}>
            {nome}
          </option>
        ))}
      </FormField>
      <FormField
        id="publicoPrioritario"
        label="Público prioritário"
        type="select"
        obrigatorio
        value={valores.publicoPrioritario}
        onChange={aoAlterar}
        onBlur={aoSair}
        erro={erros.publicoPrioritario}
      >
        <option value="">Escolha o público</option>
        {opcoes(PUBLICO_PRIORITARIO)}
      </FormField>
      {travados && (
        <Alert tipo="informativo">
          {TRAVA}
        </Alert>
      )}
      <FormField
        id="modalidade"
        label="Modalidade"
        type="select"
        obrigatorio
        dica={comNota('Para oportunidades online, não é preciso informar o endereço nem a cidade.')}
        {...trava}
        value={valores.modalidade}
        onChange={aoAlterar}
        onBlur={aoSair}
        erro={erros.modalidade}
      >
        <option value="">Escolha a modalidade</option>
        {opcoes(MODALIDADE)}
      </FormField>
      <FormField id="uf" label="Estado (UF)" type="select" autoComplete="address-level1" obrigatorio dica={comNota()} {...trava} value={valores.uf} onChange={aoAlterar} onBlur={aoSair} erro={erros.uf}>
        <option value="">Escolha o estado</option>
        {UFS.map((uf) => (
          <option key={uf} value={uf}>
            {NOMES_DAS_UFS[uf]} ({uf})
          </option>
        ))}
      </FormField>
      <CampoDeCidade
        id="cidade"
        uf={valores.uf}
        valor={valores.cidade}
        aoMudar={aoMudarCidade}
        opcional={valores.modalidade === 'ONLINE'}
        desativado={travados}
        dica={travados ? comNota(foraDaLista ? AVISO_ANTIGO_TRAVADO : undefined) : undefined}
        aviso={!travados && foraDaLista ? AVISO_ANTIGO : undefined}
        erro={erros.cidade}
      />
      {/* RF-11 / CA-7: o local some com "Online"; o que foi digitado fica guardado e só é descartado no envio */}
      {valores.modalidade !== 'ONLINE' && (
        <FormField
          id="local"
          label="Local"
          autoComplete="off"
          obrigatorio
          dica={comNota(DICA_PESSOAS)}
          autoCapitalize="sentences"
          {...trava}
          value={valores.local}
          onChange={aoAlterar}
          onBlur={aoSair}
          erro={erros.local}
        />
      )}
      <CampoDeDataEHora
        nome="prazo"
        legenda="Prazo para se inscrever"
        dica="Último dia para a pessoa se inscrever."
        valores={valores.prazo}
        aoMudar={(novos) => aoMudarGrupo('prazo', novos)}
        aoSairDoGrupo={() => aoSairDoGrupo('prazo')}
        erro={erros.prazo}
      />
      <CampoDeDataEHora
        nome="inicio"
        legenda="Início"
        dica={comNota('Data e horário em que a oportunidade começa.')}
        comHora
        desativado={travados}
        valores={valores.inicio}
        aoMudar={(novos) => aoMudarGrupo('inicio', novos)}
        aoSairDoGrupo={() => aoSairDoGrupo('inicio')}
        erro={erros.inicio}
      />
      <FormField id="vagas" label="Vagas" inputMode="numeric" autoComplete="off" obrigatorio value={valores.vagas} onChange={aoAlterar} onBlur={aoSair} erro={erros.vagas} />
      <FormField
        id="link"
        label="Link (opcional)"
        type="url"
        inputMode="url"
        autoComplete="url"
        placeholder="exemplo.org"
        dica="Página com mais informações ou para a inscrição, se houver. Se não tiver, deixe em branco."
        value={valores.link}
        onChange={aoAlterar}
        onBlur={aoSairDoLink}
        erro={erros.link}
      />
    </>
  );
}
