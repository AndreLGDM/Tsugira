package br.com.tsugira.config;

import java.util.concurrent.ThreadPoolExecutor;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.EnableAsync;
import org.springframework.scheduling.concurrent.ThreadPoolTaskExecutor;

/**
 * Executor do trabalho assíncrono (RS-36): 2 threads e fila de 100, e o excedente é descartado com uma linha de log,
 * para o pedido de redefinição nunca esperar nem falhar por causa do envio. Os tamanhos seguem
 * spring.task.execution.pool.*; os padrões ficam aqui porque o application.properties dos testes não os traz.
 */
@Configuration
@EnableAsync
public class AsyncConfig {

    private static final Logger LOG = LoggerFactory.getLogger(AsyncConfig.class);

    @Bean
    public ThreadPoolTaskExecutor taskExecutor(@Value("${spring.task.execution.pool.core-size:2}") int tamanho,
            @Value("${spring.task.execution.pool.max-size:2}") int maximo,
            @Value("${spring.task.execution.pool.queue-capacity:100}") int fila) {
        ThreadPoolTaskExecutor executor = new ThreadPoolTaskExecutor();
        executor.setCorePoolSize(tamanho);
        executor.setMaxPoolSize(maximo);
        executor.setQueueCapacity(fila);
        executor.setThreadNamePrefix("tsugira-async-");
        executor.setRejectedExecutionHandler((tarefa, pool) -> LOG.warn("Fila do trabalho assíncrono cheia: tarefa descartada"));
        return executor;
    }
}
