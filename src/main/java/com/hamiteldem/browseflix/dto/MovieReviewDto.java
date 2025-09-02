package com.hamiteldem.browseflix.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MovieReviewDto {
    private Long id;
    private UserDto user;
    private MovieDto movie;
    private Integer rating;
    private String reviewText;
}