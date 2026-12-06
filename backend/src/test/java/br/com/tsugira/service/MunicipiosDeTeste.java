package br.com.tsugira.service;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.lenient;

import java.util.List;
import java.util.Optional;

import org.springframework.beans.BeanUtils;
import org.springframework.test.util.ReflectionTestUtils;

import br.com.tsugira.exception.CampoInvalidoException;
import br.com.tsugira.model.Municipio;
import br.com.tsugira.model.Uf;

/**
 * Municípios reais da lista do IBGE (V5, ADR-045) para os testes sem banco, e o dublê do MunicipioService que os
 * services de organização e de oportunidade recebem (classes.md, "O que a cidade pela lista do IBGE acrescentou").
 * Também expõe, aos testes de outros pacotes, as funções da aplicação de TextoNormalizado, que é do pacote service.
 */
public final class MunicipiosDeTeste {

    public static final String CIDADE_FORA_DA_LISTA = "Escolha uma cidade da lista.";

    public static final Municipio RECIFE = municipio(2611606, Uf.PE, "Recife");
    public static final Municipio OLINDA = municipio(2609600, Uf.PE, "Olinda");
    public static final Municipio CARUARU = municipio(2604106, Uf.PE, "Caruaru");
    public static final Municipio BONITO_PE = municipio(2602308, Uf.PE, "Bonito");
    public static final Municipio BONITO_MS = municipio(5002209, Uf.MS, "Bonito");
    public static final Municipio EMBU_GUACU = municipio(3515103, Uf.SP, "Embu-Guaçu");
    public static final Municipio SANTA_BARBARA_D_OESTE = municipio(3545803, Uf.SP, "Santa Bárbara d'Oeste");
    public static final Municipio SAO_PAULO = municipio(3550308, Uf.SP, "São Paulo");
    public static final Municipio JOAO_PESSOA = municipio(2507507, Uf.PB, "João Pessoa");
    public static final Municipio BOM_JESUS_PI = municipio(2201903, Uf.PI, "Bom Jesus");
    public static final Municipio BOM_JESUS_RS = municipio(4302303, Uf.RS, "Bom Jesus");
    public static final Municipio BRASILIA = municipio(5300108, Uf.DF, "Brasília");
    public static final Municipio SALVADOR = municipio(2927408, Uf.BA, "Salvador");

    private static final List<Municipio> LISTA = List.of(RECIFE, OLINDA, CARUARU, BONITO_PE, BONITO_MS, EMBU_GUACU,
            SANTA_BARBARA_D_OESTE, SAO_PAULO, JOAO_PESSOA, BOM_JESUS_PI, BOM_JESUS_RS, BRASILIA, SALVADOR);

    private MunicipiosDeTeste() {
    }

    /** Municipio é só de leitura e não tem setters (classes.md): os campos entram por reflexão. */
    public static Municipio municipio(int codigo, Uf uf, String nome) {
        Municipio municipio = BeanUtils.instantiateClass(Municipio.class);
        ReflectionTestUtils.setField(municipio, "codigo", codigo);
        ReflectionTestUtils.setField(municipio, "uf", uf);
        ReflectionTestUtils.setField(municipio, "nome", nome);
        return municipio;
    }

    /** O município da lista acima com a mesma chave de comparação, só na UF pedida. */
    public static Optional<Municipio> naLista(Uf uf, String cidade) {
        if (uf == null || cidade == null) {
            return Optional.empty();
        }
        String chave = TextoNormalizado.chaveDeComparacao(cidade);
        return LISTA.stream()
                .filter(m -> m.getUf() == uf && TextoNormalizado.chaveDeComparacao(m.getNome()).equals(chave))
                .findFirst();
    }

    /**
     * O dublê responde como o MunicipioService do contrato, sobre a lista curta acima: buscar devolve o município ou
     * vazio e nunca lança; resolver devolve o município ou lança o 400 do campo cidade.
     */
    public static void imitarALista(MunicipioService municipioService) {
        lenient().when(municipioService.buscar(any(), any()))
                .thenAnswer(chamada -> naLista(chamada.getArgument(0), chamada.getArgument(1)));
        lenient().when(municipioService.resolver(any(), any()))
                .thenAnswer(chamada -> naLista(chamada.getArgument(0), chamada.getArgument(1))
                        .orElseThrow(() -> new CampoInvalidoException("cidade", CIDADE_FORA_DA_LISTA)));
    }

    /** TextoNormalizado.chaveDeComparacao, a função da aplicação (RS-16, RS-57). */
    public static String chaveDaAplicacao(String texto) {
        return TextoNormalizado.chaveDeComparacao(texto);
    }

    /** TextoNormalizado.normalizar, a função da aplicação (RS-16). */
    public static String normalizadoPelaAplicacao(String texto) {
        return TextoNormalizado.normalizar(texto);
    }
}
