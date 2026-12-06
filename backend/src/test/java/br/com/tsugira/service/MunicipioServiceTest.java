package br.com.tsugira.service;

import static br.com.tsugira.service.MunicipiosDeTeste.BOM_JESUS_PI;
import static br.com.tsugira.service.MunicipiosDeTeste.BOM_JESUS_RS;
import static br.com.tsugira.service.MunicipiosDeTeste.CIDADE_FORA_DA_LISTA;
import static br.com.tsugira.service.MunicipiosDeTeste.EMBU_GUACU;
import static br.com.tsugira.service.MunicipiosDeTeste.OLINDA;
import static br.com.tsugira.service.MunicipiosDeTeste.RECIFE;
import static br.com.tsugira.service.MunicipiosDeTeste.SANTA_BARBARA_D_OESTE;
import static br.com.tsugira.service.MunicipiosDeTeste.SAO_PAULO;
import static br.com.tsugira.service.MunicipiosDeTeste.municipio;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatCode;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.verifyNoMoreInteractions;
import static org.mockito.Mockito.when;

import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import br.com.tsugira.exception.CampoInvalidoException;
import br.com.tsugira.model.Municipio;
import br.com.tsugira.model.Uf;
import br.com.tsugira.repository.MunicipioRepository;

/**
 * MunicipioService.buscar e resolver, com o MunicipioRepository dublê (classes.md, "O que a cidade pela lista do IBGE
 * acrescentou"; UC-14 e UC-17, diagrama 2). A cidade chega já normalizada por quem chama.
 */
@ExtendWith(MockitoExtension.class)
class MunicipioServiceTest {

    private static final String OITENTA_E_UMA_LETRAS = "a".repeat(81);

    @Mock
    private MunicipioRepository municipioRepository;

    @InjectMocks
    private MunicipioService service;

    private void listaDePernambuco() {
        when(municipioRepository.findByUf(Uf.PE)).thenReturn(List.of(OLINDA, RECIFE));
    }

    private void listaDeSaoPaulo() {
        when(municipioRepository.findByUf(Uf.SP)).thenReturn(List.of(EMBU_GUACU, SANTA_BARBARA_D_OESTE, SAO_PAULO));
    }

    @Test
    @DisplayName("RS-57: cidade fora da regra do campo não chega à consulta de municípios")
    void buscarEResolver_naoDevemConsultar_quandoForaDaRegraDoCampo() {
        for (String cidade : List.of("Recife 2", OITENTA_E_UMA_LETRAS)) {
            assertThat(service.buscar(Uf.PE, cidade)).as(cidade).isEmpty();
            CampoInvalidoException erro = assertThrows(CampoInvalidoException.class, () -> service.resolver(Uf.PE, cidade));
            assertThat(erro.getCampo()).isEqualTo("cidade");
            assertThat(erro.getMessage()).isEqualTo(CIDADE_FORA_DA_LISTA);
        }
        verifyNoInteractions(municipioRepository);

        listaDePernambuco();

        assertThat(service.buscar(Uf.PE, "recife")).map(Municipio::getCodigo).contains(2611606);
        verify(municipioRepository, times(1)).findByUf(Uf.PE);
        verifyNoMoreInteractions(municipioRepository);
    }

    @ParameterizedTest(name = "\"{0}\"")
    @ValueSource(strings = {"", "R", "Rec.", "81 99999-0000", "PIX: Recife", "Recife_PE", "-----", "''", "' -",
            "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"})
    @DisplayName("RS-16, RS-57: vazia, fora de 2 a 80, sem letra ou com caractere que não é letra, espaço, hífen nem apóstrofo não chega à lista, e buscar não lança")
    void buscar_deveDevolverVazioSemConsultar_quandoForaDaRegraDoCampo(String cidade) {
        assertThatCode(() -> assertThat(service.buscar(Uf.PE, cidade)).isEmpty()).doesNotThrowAnyException();

        CampoInvalidoException erro = assertThrows(CampoInvalidoException.class, () -> service.resolver(Uf.PE, cidade));

        assertThat(erro.getCampo()).isEqualTo("cidade");
        assertThat(erro.getMessage()).isEqualTo(CIDADE_FORA_DA_LISTA);
        verifyNoInteractions(municipioRepository);
    }

    @ParameterizedTest(name = "\"{0}\"")
    @ValueSource(strings = {"Ré", "Embu-Guaçu", "Santa Bárbara d'Oeste", "Santa Bárbara d’Oeste",
            "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"})
    @DisplayName("RS-16, RS-57: dentro da regra do campo (2 a 80, letras, espaço, hífen e os dois apóstrofos), a lista da UF enviada é lida uma vez")
    void buscar_deveLerAListaDaUfUmaVez_quandoDentroDaRegraDoCampo(String cidade) {
        when(municipioRepository.findByUf(Uf.SP)).thenReturn(List.of(EMBU_GUACU, SANTA_BARBARA_D_OESTE, SAO_PAULO));

        service.buscar(Uf.SP, cidade);

        verify(municipioRepository, times(1)).findByUf(Uf.SP);
        verifyNoMoreInteractions(municipioRepository);
    }

    @ParameterizedTest(name = "\"{0}\" com SP é \"{1}\"")
    @CsvSource(delimiter = '|', value = {
            "embu guacu|Embu-Guaçu|3515103",
            "EMBU-GUAÇU|Embu-Guaçu|3515103",
            "Santa Barbara d’Oeste|Santa Bárbara d'Oeste|3545803",
            "santa barbara doeste|Santa Bárbara d'Oeste|3545803",
            "SAO PAULO|São Paulo|3550308"})
    @DisplayName("RS-57, RS-16: buscar e resolver acham o município pela chave de comparação, só entre os da UF enviada")
    void buscarEResolver_devemAcharPelaChave(String enviada, String nomeDaLista, int codigo) {
        listaDeSaoPaulo();

        Optional<Municipio> achado = service.buscar(Uf.SP, enviada);
        Municipio resolvido = service.resolver(Uf.SP, enviada);

        assertThat(achado).map(Municipio::getNome).contains(nomeDaLista);
        assertThat(achado).map(Municipio::getCodigo).contains(codigo);
        assertThat(resolvido.getNome()).isEqualTo(nomeDaLista);
        assertThat(resolvido.getCodigo()).isEqualTo(codigo);
    }

    @Test
    @DisplayName("RS-57, RF-03 / CA-16: cidade que não existe e cidade de outra UF recebem a mesma exceção, sem repetir o valor")
    void resolver_deveLancarAMesmaExcecao_quandoNaoExisteOuEDeOutraUf() {
        listaDePernambuco();

        CampoInvalidoException inexistente = assertThrows(CampoInvalidoException.class,
                () -> service.resolver(Uf.PE, "Xyzópolis"));
        CampoInvalidoException deOutraUf = assertThrows(CampoInvalidoException.class,
                () -> service.resolver(Uf.PE, "Salvador"));

        assertThat(inexistente.getCampo()).isEqualTo("cidade").isEqualTo(deOutraUf.getCampo());
        assertThat(inexistente.getMessage()).isEqualTo(CIDADE_FORA_DA_LISTA).isEqualTo(deOutraUf.getMessage());
        assertThat(inexistente.getMessage()).doesNotContain("Xyzópolis");
        assertThat(deOutraUf.getMessage()).doesNotContain("Salvador", "BA");
        assertThat(service.buscar(Uf.PE, "Xyzópolis")).isEmpty();
        assertThat(service.buscar(Uf.PE, "Salvador")).isEmpty();
        verify(municipioRepository, never()).findByUf(Uf.BA);
    }

    @Test
    @DisplayName("RS-57: o homônimo é decidido pela UF enviada: Bom Jesus com PI e com RS")
    void resolver_deveDecidirOHomonimoPelaUf() {
        when(municipioRepository.findByUf(Uf.PI)).thenReturn(List.of(BOM_JESUS_PI, municipio(2211001, Uf.PI, "Teresina")));
        when(municipioRepository.findByUf(Uf.RS)).thenReturn(List.of(BOM_JESUS_RS, municipio(4314902, Uf.RS, "Porto Alegre")));

        assertThat(service.resolver(Uf.PI, "Bom Jesus").getCodigo()).isEqualTo(2201903);
        assertThat(service.resolver(Uf.RS, "bom jesus").getCodigo()).isEqualTo(4302303);
    }

    @Test
    @DisplayName("RS-57: a conferência não grava nada na tabela de municípios")
    void buscarEResolver_naoDevemGravar() {
        listaDePernambuco();

        service.buscar(Uf.PE, "Recife");
        service.resolver(Uf.PE, "Olinda");

        verify(municipioRepository, never()).save(any());
        verify(municipioRepository, never()).saveAll(any());
        verify(municipioRepository, never()).delete(any());
    }
}
