package br.com.tsugira;

import java.time.Clock;
import java.time.ZoneId;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;

@SpringBootApplication
public class TsugiraApplication {

    public static void main(String[] args) {
        SpringApplication.run(TsugiraApplication.class, args);
    }

    // Relógio injetado (RS-34): a idade e as datas usam o fuso de Brasília, e o teste fixa o tempo.
    @Bean
    public Clock clock() {
        return Clock.system(ZoneId.of("America/Sao_Paulo"));
    }
}
