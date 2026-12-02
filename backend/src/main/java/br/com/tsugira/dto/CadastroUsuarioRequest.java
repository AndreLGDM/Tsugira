package br.com.tsugira.dto;

import java.time.LocalDate;

import br.com.tsugira.validation.SenhaValida;
import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Null;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record CadastroUsuarioRequest(
        @NotBlank(message = "Informe o nome.")
        @Size(min = 2, max = 120, message = "O nome deve ter de 2 a 120 caracteres.")
        String nome,

        // shortcut: formato e ASCII em uma expressão (aceita espaços nas pontas, que o service apara);
        // endereço com aspas ou comentário é recusado, trocar por validador próprio se algum usuário real pedir
        @NotNull(message = "Informe o e-mail.")
        @Size(max = 254, message = "O e-mail deve ter no máximo 254 caracteres.")
        @Pattern(regexp = "\\s*[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9-]+(\\.[A-Za-z0-9-]+)+\\s*",
                message = "Informe um e-mail válido, só com letras sem acento, números e símbolos comuns.")
        String email,

        @SenhaValida
        String senha,

        @NotNull(message = "Informe a data de nascimento.")
        LocalDate dataNascimento,

        @NotNull(message = "Para criar a conta, marque que você leu o aviso de privacidade.")
        @AssertTrue(message = "Para criar a conta, marque que você leu o aviso de privacidade.")
        Boolean aceitePrivacidade,

        // existe para ser recusado (ADR-015); o service nunca o lê
        @Null(message = "O perfil não pode ser informado.")
        String perfil) {
}
