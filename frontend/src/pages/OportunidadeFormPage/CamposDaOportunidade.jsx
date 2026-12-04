import Alert from '../../components/Alert/Alert';
import CampoDeDataEHora from '../../components/CampoDeDataEHora/CampoDeDataEHora';
import FormField from '../../components/FormField/FormField';
import { contarPontos, normalizarTexto } from '../../normalizarTexto';
import { MODALIDADE, PUBLICO_PRIORITARIO } from '../../textosDeLista';
import { UFS } from '../../validarOrganizacao';

// RF-13 / CA-8: o mesmo texto da API (409), mostrado antes de a pessoa tentar mudar.
const TRAVA =
  'Esta oportunidade já tem inscrições aceitas: local, início e modalidade não podem mudar. Se remover a oportunidade para publicar outra, quem já foi aceito perde a vaga.';
const DICA_PESSOAS = 'Este texto aparece para todas as pessoas. Não escreva telefone nem endereço de uma pessoa.';

// Opções de um seletor a partir de um objeto { CODIGO: texto }.
const opcoes = (textos) =>
  Object.entries(textos).map(([codigo, texto]) => (
    <option key={codigo} value={codigo}>
      {texto}
    </option>
  ));

// RF-11, RF-13: os campos da oportunidade, iguais ao publicar e ao editar. `aoAlterar` e `aoSair` são dos campos de texto e seletores (o nome
// do campo é a chave do erro); com `travados` (inscrição aceita, RF-13 / CA-8), modalidade, local e início ficam desativados, com a explicação; os dois grupos de data têm `aoMudarGrupo(nome, valores)` e `aoSairDoGrupo(nome)`; `aoSairDoLink` completa e confere o link (RS-21).
export default function CamposDaOportunidade({ valores, erros, categorias, aoAlterar, aoSair, aoMudarGrupo, aoSairDoGrupo, aoSairDoLink, travados = false }) {
  const trava = travados ? { disabled: true, descritoPor: 'trava' } : {};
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
        <Alert tipo="informativo" id="trava">
          {TRAVA}
        </Alert>
      )}
      <FormField
        id="modalidade"
        label="Modalidade"
        type="select"
        obrigatorio
        dica="Para oportunidades online, não é preciso informar o endereço."
        {...trava}
        value={valores.modalidade}
        onChange={aoAlterar}
        onBlur={aoSair}
        erro={erros.modalidade}
      >
        <option value="">Escolha a modalidade</option>
        {opcoes(MODALIDADE)}
      </FormField>
      <FormField id="cidade" label="Cidade" autoComplete="address-level2" obrigatorio value={valores.cidade} onChange={aoAlterar} onBlur={aoSair} erro={erros.cidade} />
      <FormField id="uf" label="UF" type="select" autoComplete="address-level1" obrigatorio value={valores.uf} onChange={aoAlterar} onBlur={aoSair} erro={erros.uf}>
        <option value="">Escolha o estado</option>
        {UFS.map((uf) => (
          <option key={uf} value={uf}>
            {uf}
          </option>
        ))}
      </FormField>
      {/* RF-11 / CA-7: o local some com "Online"; o que foi digitado fica guardado e só é descartado no envio */}
      {valores.modalidade !== 'ONLINE' && (
        <FormField
          id="local"
          label="Local"
          autoComplete="off"
          obrigatorio
          dica={DICA_PESSOAS}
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
        dica="Data e horário em que a oportunidade começa."
        comHora
        desativado={travados}
        descritoPor={trava.descritoPor}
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
