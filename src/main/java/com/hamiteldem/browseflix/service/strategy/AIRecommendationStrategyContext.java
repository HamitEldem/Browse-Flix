package com.hamiteldem.browseflix.service.strategy;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Optional;

@Slf4j
@Component
@RequiredArgsConstructor
public class AIRecommendationStrategyContext {

    private final List<AIRecommendationStrategy> strategies;

    @Value("${app.ai.preferred-provider:ollama}")
    private String preferredProvider;

    public AIRecommendationStrategy getStrategy() {
        log.info("Selecting AI strategy. Preferred provider: {}", preferredProvider);
        
        Optional<AIRecommendationStrategy> preferredStrategy = strategies.stream()
                .filter(strategy -> strategy.getProviderName().toLowerCase().equals(preferredProvider.toLowerCase()))
                .filter(AIRecommendationStrategy::isAvailable)
                .findFirst();

        if (preferredStrategy.isPresent()) {
            log.info("Using preferred AI provider: {}", preferredStrategy.get().getProviderName());
            return preferredStrategy.get();
        }

        Optional<AIRecommendationStrategy> availableStrategy = strategies.stream()
                .filter(AIRecommendationStrategy::isAvailable)
                .findFirst();

        if (availableStrategy.isPresent()) {
            log.info("Preferred provider not available, using fallback: {}", availableStrategy.get().getProviderName());
            return availableStrategy.get();
        }

        log.error("No AI providers are available");
        throw new RuntimeException("No AI recommendation providers are available");
    }

    public List<String> getAvailableProviders() {
        return strategies.stream()
                .filter(AIRecommendationStrategy::isAvailable)
                .map(AIRecommendationStrategy::getProviderName)
                .toList();
    }

    public void setPreferredProvider(String providerName) {
        this.preferredProvider = providerName;
        log.info("Preferred AI provider changed to: {}", providerName);
    }

    public String getPreferredProvider() {
        return preferredProvider;
    }
}