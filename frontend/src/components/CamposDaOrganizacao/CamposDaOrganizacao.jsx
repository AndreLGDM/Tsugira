import { NOMES_DAS_UFS, UFS } from '../../validarOrganizacao';
import styles from './CamposDaOrganizacao.module.css';
import CampoDeCidade from '../CampoDeCidade/CampoDeCidade';
import FormField from '../FormField/FormField';

const DICA_CNPJ = 'Coletivos e grupos sem CNPJ também podem se cadastrar. Se tiver, digite com ou sem pontos, barra e traço. O número só aparece para a equipe do Tsugira e para a sua organização.';
const MSG_NOME_BLOQUEADO = 'O nome não pode ser alterado depois da aprovação.';

// Campos da organização (RF-03, RF-07), iguais no cadastro e em "Minha organização". `aoSairDoLink` completa e confere o link (RS-21);
// `aoSair` confere os outros campos ao sair deles (RNF-10 / CA-13).
// RF-07 / CA-6: com `nomeBloqueado`, o nome só se lê, com a explicação ligada ao campo (readOnly: continua focável e lido).
// RF-03 / CA-17: "Estado (UF)" vem antes da cidade; `aoMudarCidade(cidade, naLista)`, `dicaDaCidade` e `cidadeOriginal` ({ cidade, uf } carregados) são do CampoDeCidade (RF-07 / CA-8, CA-9).
// RF-07 / CA-7: `dicaDoSelo` (texto, dica neutra) avisa junto do CNPJ que trocá-lo tira o selo; a página decide quando.
export default function CamposDaOrganizacao({ valores, erros, aoAlterar, aoSair, aoSairDoLink, aoMudarCidade, dicaDaCidade, cidadeOriginal, nomeBloqueado = false, dicaDoSelo }) {
  return (
    <>
      <FormField
        id="nomeOrganizacao"
        label="Nome da organização"
        autoComplete="organization"
        obrigatorio={!nomeBloqueado}
        readOnly={nomeBloqueado}
        dica={nomeBloqueado ? MSG_NOME_BLOQUEADO : undefined}
        value={valores.nomeOrganizacao}
        onChange={aoAlterar}
        onBlur={aoSair}
        erro={erros.nomeOrganizacao}
      />
      <FormField
        id="descricao"
        label="Descrição"
        type="textarea"
        rows="4"
        autoComplete="off"
        obrigatorio
        dica="Conte o que a organização faz, de 20 a 1000 caracteres."
        limite={[20, 1000]}
        value={valores.descricao}
        onChange={aoAlterar}
        onBlur={aoSair}
        erro={erros.descricao}
      />
      <FormField id="uf" label="Estado (UF)" type="select" autoComplete="address-level1" obrigatorio value={valores.uf} onChange={aoAlterar} onBlur={aoSair} erro={erros.uf}>
        <option value="">Escolha o estado</option>
        {UFS.map((uf) => (
          <option key={uf} value={uf}>
            {NOMES_DAS_UFS[uf]} ({uf})
          </option>
        ))}
      </FormField>
      <CampoDeCidade id="cidade" uf={valores.uf} valor={valores.cidade} aoMudar={aoMudarCidade} erro={erros.cidade} dica={dicaDaCidade} original={cidadeOriginal} />
      <FormField
        id="link"
        label="Link (opcional)"
        type="url"
        inputMode="url"
        autoComplete="url"
        placeholder="exemplo.org"
        dica="Pode ser o site ou a página da organização numa rede social, como instagram.com/suaorganizacao. Se não tiver, deixe em branco."
        value={valores.link}
        onChange={aoAlterar}
        onBlur={aoSairDoLink}
        erro={erros.link}
      />
      <div>
        <FormField
          id="cnpj"
          label="CNPJ (opcional)"
          autoComplete="off"
          spellCheck={false}
          dica={DICA_CNPJ}
          aria-describedby={dicaDoSelo ? 'cnpj-selo' : undefined}
          value={valores.cnpj}
          onChange={aoAlterar}
          onBlur={aoSair}
          erro={erros.cnpj}
        />
        {/* RF-07 / CA-7, RNF-10 / CA-20: a dica do selo é neutra (não é erro); a região viva existe antes da troca e o leitor de tela anuncia o texto (ARIA22) */}
        <p id="cnpj-selo" className={styles.dicaDoSelo} aria-live="polite">
          {dicaDoSelo}
        </p>
      </div>
    </>
  );
}
