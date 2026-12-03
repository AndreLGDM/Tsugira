package br.com.tsugira.service;

import java.time.Clock;
import java.text.Normalizer;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;
import java.util.regex.Pattern;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import br.com.tsugira.dto.CategoriaRequest;
import br.com.tsugira.dto.CategoriaResponse;
import br.com.tsugira.dto.RemocaoCategoriaRequest;
import br.com.tsugira.dto.RenomeacaoCategoriaRequest;
import br.com.tsugira.exception.CampoInvalidoException;
import br.com.tsugira.exception.ConflitoException;
import br.com.tsugira.exception.NaoEncontradoException;
import br.com.tsugira.model.AcaoCategoria;
import br.com.tsugira.model.Categoria;
import br.com.tsugira.model.DecisaoCategoria;
import br.com.tsugira.repository.CategoriaRepository;
import br.com.tsugira.repository.DecisaoCategoriaRepository;
import br.com.tsugira.repository.OportunidadeRepository;

@Service
public class CategoriaService {

    private static final String NOME_REPETIDO = "Já existe uma categoria com este nome.";
    private static final Pattern MARCAS = Pattern.compile("\\p{M}");
    private static final Pattern NAO_LETRAS = Pattern.compile("\\P{L}");
    private static final String CATEGORIA_EM_USO = "Esta categoria tem ou já teve oportunidades vinculadas e não pode ser removida. "
            + "Se o nome não serve mais, edite a categoria.";

    private final CategoriaRepository categoriaRepository;
    private final OportunidadeRepository oportunidadeRepository;
    private final DecisaoCategoriaRepository decisaoCategoriaRepository;
    private final Clock clock;

    public CategoriaService(CategoriaRepository categoriaRepository, OportunidadeRepository oportunidadeRepository,
            DecisaoCategoriaRepository decisaoCategoriaRepository, Clock clock) {
        this.categoriaRepository = categoriaRepository;
        this.oportunidadeRepository = oportunidadeRepository;
        this.decisaoCategoriaRepository = decisaoCategoriaRepository;
        this.clock = clock;
    }

    @Transactional(readOnly = true)
    public List<CategoriaResponse> listar() {
        return categoriaRepository.findAllByOrderByNomeAsc().stream().map(CategoriaResponse::de).toList();
    }

    @Transactional
    public CategoriaResponse criar(CategoriaRequest request, Long usuarioId) {
        String nome = nomeValido(request.nome());
        String chave = chaveDe(nome);
        categoriaRepository.findByChave(chave).ifPresent(CategoriaService::recusarRepetida);
        Categoria categoria = new Categoria();
        categoria.setNome(nome);
        categoria.setChave(chave);
        categoria = gravar(categoria);
        registrar(AcaoCategoria.CRIADA, categoria.getId(), null, nome, null, usuarioId);
        return CategoriaResponse.de(categoria);
    }

    @Transactional
    public CategoriaResponse atualizar(Long id, RenomeacaoCategoriaRequest request, Long usuarioId) {
        Categoria categoria = buscar(id);
        String nome = nomeValido(request.nome());
        exigirMotivo(request.motivo());
        String nomeAnterior = categoria.getNome();
        if (nome.equals(nomeAnterior)) { // RF-09 / CA-18: nada a gravar nem a registrar
            return CategoriaResponse.de(categoria);
        }
        String chave = chaveDe(nome);
        categoriaRepository.findByChave(chave).filter(outra -> !outra.getId().equals(id))
                .ifPresent(CategoriaService::recusarRepetida);
        categoria.setNome(nome);
        categoria.setChave(chave);
        categoria = gravar(categoria);
        registrar(AcaoCategoria.RENOMEADA, id, nomeAnterior, nome, request.motivo(), usuarioId);
        return CategoriaResponse.de(categoria);
    }

    @Transactional
    public void remover(Long id, RemocaoCategoriaRequest request, Long usuarioId) {
        Categoria categoria = buscar(id);
        exigirMotivo(request.motivo());
        if (oportunidadeRepository.existsByCategoriaId(id)) {
            throw new ConflitoException(CATEGORIA_EM_USO);
        }
        categoriaRepository.delete(categoria);
        registrar(AcaoCategoria.REMOVIDA, id, categoria.getNome(), null, request.motivo(), usuarioId);
    }

    /**
     * Normaliza o nome da categoria (RS-16), nesta ordem: espaços do Unicode viram U+0020; controle, formato e a lista
     * fechada de invisíveis saem; pontas aparadas e espaços seguidos reduzidos a um. Um laço por code points, de passo
     * único e tempo linear, equivale aos três passos. Não valida: vazio, tamanho e letra são de quem chama.
     */
    static String normalizarNome(String nome) {
        StringBuilder texto = new StringBuilder(nome.length());
        boolean espacoPendente = false;
        for (int i = 0; i < nome.length();) {
            int cp = nome.codePointAt(i);
            i += Character.charCount(cp);
            if (ehEspaco(cp)) {
                espacoPendente = texto.length() > 0;
            } else if (!ehInvisivel(cp)) {
                if (espacoPendente) {
                    texto.append(' ');
                    espacoPendente = false;
                }
                texto.appendCodePoint(cp);
            }
        }
        return texto.toString();
    }

    /** Chave de unicidade (RF-09 / CA-19): sem acento, em minúsculas e só com letras. Recebe o nome já normalizado. */
    static String chaveDe(String nome) {
        String semMarcas = MARCAS.matcher(Normalizer.normalize(nome, Normalizer.Form.NFD)).replaceAll("");
        return NAO_LETRAS.matcher(semMarcas.toLowerCase(Locale.ROOT)).replaceAll("");
    }

    private static void recusarRepetida(Categoria existente) {
        throw new ConflitoException("Já existe a categoria \"" + existente.getNome() + "\".");
    }

    // passo 1 da tabela do RS-16: U+0020, tabulação e quebras (U+0009 a U+000D, U+0085) e os espaços do Unicode
    private static boolean ehEspaco(int cp) {
        return cp == ' ' || (cp >= 0x09 && cp <= 0x0D) || cp == 0x85 || cp == 0xA0 || cp == 0x1680
                || (cp >= 0x2000 && cp <= 0x200A) || cp == 0x2028 || cp == 0x2029 || cp == 0x202F || cp == 0x205F
                || cp == 0x3000;
    }

    // passo 2: categorias Cc e Cf, mais os sem desenho que o Unicode não classifica assim (lista fechada do RS-16)
    private static boolean ehInvisivel(int cp) {
        int tipo = Character.getType(cp);
        return tipo == Character.CONTROL || tipo == Character.FORMAT || cp == 0x34F || cp == 0x115F || cp == 0x1160
                || cp == 0x17B4 || cp == 0x17B5 || (cp >= 0x180B && cp <= 0x180D) || cp == 0x180F || cp == 0x2800
                || cp == 0x3164 || cp == 0xFFA0 || (cp >= 0xFE00 && cp <= 0xFE0F) || (cp >= 0xE0100 && cp <= 0xE01EF);
    }

    /** Normaliza e confere o nome: vazio, de 3 a 60 caracteres e ao menos uma letra (RF-09 / CA-15). */
    private static String nomeValido(String bruto) {
        String nome = normalizarNome(bruto);
        if (nome.isEmpty()) {
            throw new CampoInvalidoException("nome", "Informe o nome da categoria.");
        }
        int tamanho = nome.codePointCount(0, nome.length());
        if (tamanho < 3 || tamanho > 60) {
            throw new CampoInvalidoException("nome", "O nome deve ter de 3 a 60 caracteres.");
        }
        if (nome.codePoints().noneMatch(Character::isLetter)) {
            throw new CampoInvalidoException("nome", "Escreva o nome com pelo menos uma letra.");
        }
        return nome;
    }

    // o motivo vale como veio, sem aparar (RS-49); vazio e acima de 500 o DTO já recusou
    private static void exigirMotivo(String motivo) {
        if (motivo.length() < 10) {
            throw new CampoInvalidoException("motivo", "O motivo deve ter de 10 a 500 caracteres.");
        }
    }

    private Categoria buscar(Long id) {
        return categoriaRepository.findById(id)
                .orElseThrow(() -> new NaoEncontradoException("Categoria não encontrada."));
    }

    private Categoria gravar(Categoria categoria) {
        try {
            return categoriaRepository.saveAndFlush(categoria);
        } catch (DataIntegrityViolationException e) {
            // corrida entre dois pedidos com o mesmo nome: a chave única do banco decide (RS-16, RS-23)
            throw new ConflitoException(NOME_REPETIDO);
        }
    }

    // a falha daqui não é tratada: a transação inteira é desfeita (RF-09 / CA-12, RS-49)
    private void registrar(AcaoCategoria acao, Long categoriaId, String nomeAnterior, String nomeNovo, String motivo,
            Long usuarioId) {
        DecisaoCategoria registro = new DecisaoCategoria();
        registro.setAcao(acao);
        registro.setCategoriaId(categoriaId);
        registro.setNomeAnterior(nomeAnterior);
        registro.setNomeNovo(nomeNovo);
        registro.setMotivo(motivo);
        registro.setAutorId(usuarioId);
        registro.setDecididoEm(LocalDateTime.now(clock));
        decisaoCategoriaRepository.save(registro);
    }
}
