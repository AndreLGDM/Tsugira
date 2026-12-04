package br.com.tsugira.model;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.HashSet;
import java.util.List;
import java.util.stream.Stream;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.MethodSource;
import org.springframework.test.util.ReflectionTestUtils;

/** DecisaoOrganizacao.confereCnpj, a regra única do selo "CNPJ verificado" (RS-52, ADR-039). */
class DecisaoOrganizacaoTest {

    private static final String CNPJ = "11222333000181";

    private static DecisaoOrganizacao decisao(StatusOrganizacao tipo, String cnpjCopiado, ConferenciaAprovacao... conferencias) {
        DecisaoOrganizacao decisao = new DecisaoOrganizacao();
        decisao.setDecisao(tipo);
        decisao.setConferencias(new HashSet<>(List.of(conferencias)));
        ReflectionTestUtils.setField(decisao, "cnpj", cnpjCopiado);
        return decisao;
    }

    static Stream<Arguments> casos() {
        return Stream.of(
                Arguments.of("aprovada, com a conferência e a mesma cópia", decisao(StatusOrganizacao.APROVADA, CNPJ,
                        ConferenciaAprovacao.CONTATO, ConferenciaAprovacao.CNPJ_CONFERIDO), CNPJ, true),
                Arguments.of("aprovada sem a conferência do CNPJ", decisao(StatusOrganizacao.APROVADA, CNPJ,
                        ConferenciaAprovacao.CONTATO), CNPJ, false),
                Arguments.of("aprovada antes da V4, sem cópia", decisao(StatusOrganizacao.APROVADA, null,
                        ConferenciaAprovacao.CONTATO, ConferenciaAprovacao.CNPJ_CONFERIDO), CNPJ, false),
                Arguments.of("o CNPJ gravado mudou depois da conferência", decisao(StatusOrganizacao.APROVADA, CNPJ,
                        ConferenciaAprovacao.CONTATO, ConferenciaAprovacao.CNPJ_CONFERIDO), "12ABC34501DE35", false),
                Arguments.of("a organização apagou o CNPJ", decisao(StatusOrganizacao.APROVADA, CNPJ,
                        ConferenciaAprovacao.CONTATO, ConferenciaAprovacao.CNPJ_CONFERIDO), null, false),
                Arguments.of("a última decisão é a rejeição", decisao(StatusOrganizacao.REJEITADA, CNPJ), CNPJ, false));
    }

    @ParameterizedTest(name = "{0}: {3}")
    @MethodSource("casos")
    @DisplayName("RS-52: o selo exige a decisão APROVADA, com a conferência do CNPJ e a cópia igual ao CNPJ gravado")
    void confereCnpj_deveExigirAprovadaConferenciaECopiaIgual(String caso, DecisaoOrganizacao decisao, String cnpjGravado,
            boolean esperado) {
        assertThat(decisao.confereCnpj(cnpjGravado)).isEqualTo(esperado);
    }
}
