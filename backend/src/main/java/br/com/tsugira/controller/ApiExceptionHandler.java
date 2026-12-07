package br.com.tsugira.controller;

import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Objects;
import java.util.stream.Collectors;

import jakarta.servlet.http.HttpServletRequest;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.TypeMismatchException;
import org.springframework.dao.OptimisticLockingFailureException;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ProblemDetail;
import org.springframework.web.ErrorResponse;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.method.annotation.HandlerMethodValidationException;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.servlet.HandlerMapping;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;

import tools.jackson.core.JacksonException;
import tools.jackson.databind.exc.MismatchedInputException;

import br.com.tsugira.exception.AcessoNegadoException;
import br.com.tsugira.exception.CampoInvalidoException;
import br.com.tsugira.exception.ConflitoException;
import br.com.tsugira.exception.ConsultaDeVazamentoIndisponivelException;
import br.com.tsugira.exception.MuitasTentativasException;
import br.com.tsugira.exception.NaoEncontradoException;

/** Todo erro sai em application/problem+json, em português e sem rastro (RS-23). */
@RestControllerAdvice
public class ApiExceptionHandler extends ResponseEntityExceptionHandler {

    private static final Logger LOG = LoggerFactory.getLogger(ApiExceptionHandler.class);

    @ExceptionHandler(CampoInvalidoException.class)
    public ProblemDetail tratarCampoInvalido(CampoInvalidoException ex) {
        return comCampos(Map.of(ex.getCampo(), ex.getMessage()));
    }

    @ExceptionHandler(AcessoNegadoException.class)
    public ProblemDetail tratarAcessoNegado(AcessoNegadoException ex) {
        return problema(HttpStatus.FORBIDDEN, "Acesso negado", ex.getMessage());
    }

    @ExceptionHandler(NaoEncontradoException.class)
    public ProblemDetail tratarNaoEncontrado(NaoEncontradoException ex) {
        return problema(HttpStatus.NOT_FOUND, "Não encontrado", ex.getMessage());
    }

    @ExceptionHandler(ConflitoException.class)
    public ProblemDetail tratarConflito(ConflitoException ex) {
        return problema(HttpStatus.CONFLICT, "Conflito", ex.getMessage());
    }

    // RS-15: a gravação que perdeu a corrida pela versão; só texto fixo, sem classe nem entidade (RS-23)
    @ExceptionHandler(OptimisticLockingFailureException.class)
    public ProblemDetail tratarConflitoDeVersao(OptimisticLockingFailureException ex) {
        return problema(HttpStatus.CONFLICT, "Conflito", "Os dados da organização mudaram. Confira de novo.");
    }

    @ExceptionHandler(MuitasTentativasException.class)
    public ProblemDetail tratarMuitasTentativas(MuitasTentativasException ex) {
        return problema(HttpStatus.TOO_MANY_REQUESTS, "Muitas tentativas", ex.getMessage());
    }

    // o service já registrou o motivo no log; aqui só a resposta fixa (RS-47)
    @ExceptionHandler(ConsultaDeVazamentoIndisponivelException.class)
    public ProblemDetail tratarConsultaDeVazamentoIndisponivel(ConsultaDeVazamentoIndisponivelException ex) {
        return problema(HttpStatus.SERVICE_UNAVAILABLE, "Serviço indisponível",
                "A consulta de senha vazada está indisponível agora.");
    }

    // RS-03: a mesma resposta para e-mail inexistente, senha errada e conta desativada
    @ExceptionHandler(AuthenticationException.class)
    public ProblemDetail tratarCredenciaisInvalidas(AuthenticationException ex) {
        return problema(HttpStatus.UNAUTHORIZED, "Não autenticado", "E-mail ou senha incorretos. Confira os dados e tente de novo.");
    }

    @ExceptionHandler(Exception.class)
    public ProblemDetail tratarErroInesperado(Exception ex, HttpServletRequest request) {
        // só método, padrão da rota e tipo, nunca o caminho recebido, a mensagem nem o rastro: podem trazer dado pessoal (RS-33)
        Object padrao = request.getAttribute(HandlerMapping.BEST_MATCHING_PATTERN_ATTRIBUTE);
        LOG.error("Erro inesperado: {} {}", padrao == null ? "sem rota" : request.getMethod() + " " + padrao,
                ex.getClass().getName());
        return problema(HttpStatus.INTERNAL_SERVER_ERROR, "Erro inesperado",
                "Ocorreu um erro inesperado. Tente de novo mais tarde.");
    }

    @Override
    protected ResponseEntity<Object> handleMethodArgumentNotValid(MethodArgumentNotValidException ex,
            HttpHeaders headers, HttpStatusCode status, WebRequest request) {
        Map<String, String> campos = new LinkedHashMap<>();
        ex.getBindingResult().getFieldErrors().forEach(erro -> campos.putIfAbsent(erro.getField(), erro.getDefaultMessage()));
        return ResponseEntity.badRequest().headers(headers).body(comCampos(campos));
    }

    // RS-23: valor que o leitor de JSON não converte; só o caminho do campo e um texto fixo, nunca o valor, o tipo nem a
    // mensagem do Jackson. Sem caminho (JSON malformado), o 400 genérico.
    @Override
    protected ResponseEntity<Object> handleHttpMessageNotReadable(HttpMessageNotReadableException ex,
            HttpHeaders headers, HttpStatusCode status, WebRequest request) {
        if (ex.getCause() instanceof MismatchedInputException erro) {
            String caminho = erro.getPath().stream().map(JacksonException.Reference::getPropertyName)
                    .filter(Objects::nonNull).collect(Collectors.joining("."));
            if (!caminho.isEmpty()) {
                return ResponseEntity.badRequest().headers(headers).body(comCampos(Map.of(caminho, "Valor inválido.")));
            }
        }
        return super.handleHttpMessageNotReadable(ex, headers, status, request);
    }

    // RS-16, RS-23: restrição de Bean Validation em parâmetro de consulta ou de caminho; a chave é o nome do parâmetro
    @Override
    protected ResponseEntity<Object> handleHandlerMethodValidationException(HandlerMethodValidationException ex,
            HttpHeaders headers, HttpStatusCode status, WebRequest request) {
        Map<String, String> campos = new LinkedHashMap<>();
        ex.getParameterValidationResults().forEach(resultado -> resultado.getResolvableErrors().forEach(
                erro -> campos.putIfAbsent(resultado.getMethodParameter().getParameterName(), erro.getDefaultMessage())));
        return ResponseEntity.badRequest().headers(headers).body(comCampos(campos));
    }

    // RS-23: valor que não converte para o tipo; só o nome do parâmetro e um texto fixo, nunca o valor nem o tipo
    @Override
    protected ResponseEntity<Object> handleTypeMismatch(TypeMismatchException ex, HttpHeaders headers,
            HttpStatusCode status, WebRequest request) {
        String parametro = ex instanceof MethodArgumentTypeMismatchException m ? m.getName() : ex.getPropertyName();
        return ResponseEntity.badRequest().headers(headers).body(comCampos(Map.of(parametro, "Valor inválido.")));
    }

    // Os erros padrão do Spring MVC (corpo malformado, rota inexistente, método não aceito) trazem
    // o texto em inglês: troca só o detalhe, pelo status.
    @Override
    protected ResponseEntity<Object> handleExceptionInternal(Exception ex, Object body, HttpHeaders headers,
            HttpStatusCode statusCode, WebRequest request) {
        ProblemDetail problema = body instanceof ProblemDetail pd ? pd : ex instanceof ErrorResponse resposta ? resposta.getBody() : null;
        if (problema != null) {
            problema.setDetail(switch (statusCode.value()) {
                case 400 -> "A requisição está inválida.";
                case 404 -> "Recurso não encontrado.";
                case 405 -> "Método não permitido para este recurso.";
                case 415 -> "Tipo de conteúdo não aceito.";
                default -> "Não foi possível atender a requisição.";
            });
        }
        return super.handleExceptionInternal(ex, body, headers, statusCode, request);
    }

    private static ProblemDetail comCampos(Map<String, String> campos) {
        ProblemDetail problema = problema(HttpStatus.BAD_REQUEST, "Dados inválidos", "Um ou mais campos estão inválidos.");
        problema.setProperty("campos", campos);
        return problema;
    }

    private static ProblemDetail problema(HttpStatus status, String titulo, String detalhe) {
        ProblemDetail problema = ProblemDetail.forStatusAndDetail(status, detalhe);
        problema.setTitle(titulo);
        return problema;
    }
}
