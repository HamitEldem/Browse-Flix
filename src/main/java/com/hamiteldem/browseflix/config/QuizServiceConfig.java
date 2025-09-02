package com.hamiteldem.browseflix.config;

import com.hamiteldem.browseflix.service.MovieQuizService;
import com.hamiteldem.browseflix.service.impl.MovieQuizMongoServiceImpl;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Primary;

@Slf4j
@Configuration
public class QuizServiceConfig {

    @Bean
    @Primary
    public MovieQuizService mongoQuizService(MovieQuizMongoServiceImpl mongoServiceImpl) {
        log.info("Using MongoDB for quiz storage - optimized for performance");
        return mongoServiceImpl;
    }
}