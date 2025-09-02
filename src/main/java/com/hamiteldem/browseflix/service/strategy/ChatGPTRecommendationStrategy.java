package com.hamiteldem.browseflix.service.strategy;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.http.*;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Slf4j
@Component
@RequiredArgsConstructor
@ConditionalOnProperty(name = "app.ai.chatgpt.api-key")
public class ChatGPTRecommendationStrategy implements AIRecommendationStrategy {

    @Value("${app.ai.chatgpt.api-key:}")
    private String apiKey;

    @Value("${app.ai.chatgpt.model:gpt-3.5-turbo}")
    private String model;

    @Value("${app.ai.chatgpt.url:https://api.openai.com/v1/chat/completions}")
    private String apiUrl;

    private final RestTemplate restTemplate;

    @Override
    public String getProviderName() {
        return "ChatGPT";
    }

    @Override
    public boolean isAvailable() {
        return apiKey != null && !apiKey.trim().isEmpty();
    }

    @Override
    public String generateAIResponse(String prompt) {
        try {
            log.debug("Using ChatGPT to generate AI response");
            
            String aiResponse = callChatGPTAPI(prompt);
            
            log.debug("ChatGPT generated response successfully");
            return aiResponse;
                    
        } catch (Exception e) {
            log.error("Error generating response with ChatGPT", e);
            throw new RuntimeException("Failed to generate response with ChatGPT: " + e.getMessage());
        }
    }

    private String callChatGPTAPI(String prompt) {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.setBearerAuth(apiKey);

        Map<String, Object> requestBody = new HashMap<>();
        requestBody.put("model", model);
        requestBody.put("max_tokens", 1000);
        requestBody.put("temperature", 0.7);
        
        List<Map<String, String>> messages = new ArrayList<>();
        Map<String, String> message = new HashMap<>();
        message.put("role", "user");
        message.put("content", prompt);
        messages.add(message);
        requestBody.put("messages", messages);

        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);

        try {
            ResponseEntity<Map> response = restTemplate.postForEntity(apiUrl, entity, Map.class);
            Map<String, Object> responseBody = response.getBody();
            
            if (responseBody != null && responseBody.containsKey("choices")) {
                List<Map<String, Object>> choices = (List<Map<String, Object>>) responseBody.get("choices");
                if (!choices.isEmpty()) {
                    Map<String, Object> firstChoice = choices.get(0);
                    Map<String, String> messageContent = (Map<String, String>) firstChoice.get("message");
                    return messageContent.get("content");
                }
            }
            
            throw new RuntimeException("Invalid response from ChatGPT API");
            
        } catch (Exception e) {
            log.error("Error calling ChatGPT API", e);
            throw new RuntimeException("Failed to call ChatGPT API: " + e.getMessage());
        }
    }
}