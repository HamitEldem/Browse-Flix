package com.hamiteldem.browseflix.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.data.mongodb.repository.config.EnableMongoRepositories;

@Configuration
@EnableMongoRepositories(basePackages = "com.hamiteldem.browseflix.repository.mongodb")
public class MongoConfig {
    // MongoDB configuration is handled by application.properties
    // This class just enables MongoDB repositories with package scanning
}