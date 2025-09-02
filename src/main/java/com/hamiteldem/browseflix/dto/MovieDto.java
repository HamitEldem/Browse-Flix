package com.hamiteldem.browseflix.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MovieDto {
    private Long id;
    private String title;
    private String description;
    private LocalDate releaseDate;
    private Integer runtime;
    private BigDecimal rating;
    private String posterUrl;
    private String trailerUrl;
    private DirectorDto director;
    private List<GenreDto> genres;
    
    // For admin form submissions
    private List<Long> genreIds;
    private Long directorId;
    private String directorName;
}