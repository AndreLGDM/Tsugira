package br.com.tsugira.service;

import java.util.Optional;

import org.springframework.stereotype.Service;

import br.com.tsugira.exception.CampoInvalidoException;
import br.com.tsugira.model.Municipio;
import br.com.tsugira.model.Uf;
import br.com.tsugira.repository.MunicipioRepository;

/**
 * RS-57: a cidade só vale se é um município da UF enviada na lista do IBGE. Sem @Transactional de propósito: a exceção
 * do resolver não deve marcar a transação de quem chama para desfazer; quem não pode responder 400 usa buscar.
 */
@Service
public class MunicipioService {

    private static final String FORA_DA_LISTA = "Escolha uma cidade da lista.";

    private final MunicipioRepository municipioRepository;

    public MunicipioService(MunicipioRepository municipioRepository) {
        this.municipioRepository = municipioRepository;
    }

    /** A cidade já vem normalizada. Fora da regra do campo, devolve vazio sem consultar a lista; nunca lança. */
    public Optional<Municipio> buscar(Uf uf, String cidade) {
        if (!dentroDaRegraDoCampo(cidade)) {
            return Optional.empty();
        }
        // shortcut: a chave é calculada sobre a lista da UF (no máximo 853 linhas), sem cache, porque a tabela não tem coluna de chave; cachear se a lista pesar
        String chave = TextoNormalizado.chaveDeComparacao(cidade);
        return municipioRepository.findByUf(uf).stream()
                .filter(m -> TextoNormalizado.chaveDeComparacao(m.getNome()).equals(chave)).findFirst();
    }

    public Municipio resolver(Uf uf, String cidade) {
        return buscar(uf, cidade).orElseThrow(() -> new CampoInvalidoException("cidade", FORA_DA_LISTA));
    }

    // RS-16, passo 4: de 2 a 80 caracteres, ao menos uma letra, e só letras, espaço, hífen e apóstrofo (U+0027 ou U+2019)
    private static boolean dentroDaRegraDoCampo(String cidade) {
        int tamanho = cidade.codePointCount(0, cidade.length());
        return tamanho >= 2 && tamanho <= 80 && cidade.codePoints().anyMatch(Character::isLetter)
                && cidade.codePoints().allMatch(cp -> Character.isLetter(cp) || cp == ' ' || cp == '-' || cp == '\''
                        || cp == '’');
    }
}
