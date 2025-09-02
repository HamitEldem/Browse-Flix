package com.hamiteldem.browseflix.service.strategy;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.ai.chat.model.ChatModel;
import org.springframework.ai.chat.model.ChatResponse;
import org.springframework.ai.chat.messages.UserMessage;
import org.springframework.ai.chat.prompt.Prompt;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class OllamaRecommendationStrategy implements AIRecommendationStrategy {

    private final ChatModel chatModel;

    @Override
    public String getProviderName() {
        return "Ollama";
    }

    @Override
    public boolean isAvailable() {
        try {
            log.info("Testing Ollama availability with quick timeout");
            Prompt testPrompt = new Prompt(new UserMessage("Test"));
            
            // Use a short timeout to test availability quickly
            long startTime = System.currentTimeMillis();
            chatModel.call(testPrompt);
            long duration = System.currentTimeMillis() - startTime;
            
            // If it takes more than 10 seconds for a simple test, consider it too slow
            if (duration > 10000) {
                log.warn("Ollama is too slow ({}ms for test), marking as unavailable", duration);
                return false;
            }
            
            log.info("Ollama is available and responsive ({}ms)", duration);
            return true;
        } catch (Exception e) {
            log.warn("Ollama is not available: {}", e.getMessage());
            return false;
        }
    }

    @Override
    public String generateAIResponse(String prompt) {
        try {
            log.info("Using Ollama to generate AI response");
            long startTime = System.currentTimeMillis();
            
            Prompt aiPrompt = new Prompt(new UserMessage(prompt));
            ChatResponse response = chatModel.call(aiPrompt);
            String aiResponse = response.getResult().getOutput().getText();
            
            long duration = System.currentTimeMillis() - startTime;
            log.info("Ollama generated response successfully in {}ms", duration);
            return aiResponse;
                    
        } catch (Exception e) {
            log.error("Error generating response with Ollama", e);
            throw new RuntimeException("Failed to generate response with Ollama: " + e.getMessage());
        }
    }
}