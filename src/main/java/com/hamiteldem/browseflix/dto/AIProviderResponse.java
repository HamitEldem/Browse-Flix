package com.hamiteldem.browseflix.dto;

import lombok.Builder;
import lombok.Data;

import java.util.List;

@Data
@Builder
public class AIProviderResponse {
    private List<String> availableProviders;
    private String currentProvider;
}