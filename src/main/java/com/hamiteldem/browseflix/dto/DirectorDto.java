package com.hamiteldem.browseflix.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DirectorDto {
    private Long id;
    private String name;
    private String bio;
    private LocalDate birthDate;
    private String nationality;
}