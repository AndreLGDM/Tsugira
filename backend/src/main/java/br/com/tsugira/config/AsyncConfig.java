package br.com.tsugira.config;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.EnableAsync;
import org.springframework.scheduling.concurrent.ThreadPoolTaskExecutor;

/**
 * Executor do trabalho assíncrono (RS-36): 2 threads e fila de 100, e o excedente é descartado com uma linha de log,
 * para o pedido de redefinição nunca esperar nem falhar por causa do envio. Tamanhos fixos de propósito (RS-36).
 */
@Configuration
@EnableAsync
public class AsyncConfig {

    private static final Logger LOG = LoggerFactory.getLogger(AsyncConfig.class);

    @Bean
    public ThreadPoolTaskExecutor taskExecutor() {
        ThreadPoolTaskExecutor executor = new ThreadPoolTaskExecutor();
        executor.setCorePoolSize(2);
        executor.setMaxPoolSize(2);
        executor.setQueueCapacity(100);
        executor.setThreadNamePrefix("tsugira-async-");
        executor.setRejectedExecutionHandler((tarefa, pool) -> LOG.warn("Fila do trabalho assíncrono cheia: tarefa descartada"));
        return executor;
    }
}
