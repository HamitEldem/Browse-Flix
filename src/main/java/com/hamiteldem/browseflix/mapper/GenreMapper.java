package com.hamiteldem.browseflix.mapper;

import com.hamiteldem.browseflix.dto.GenreDto;
import com.hamiteldem.browseflix.entity.Genre;

public class GenreMapper {

    public static GenreDto toDto(Genre entity) {
        if (entity == null) {
            return null;
        }

        return GenreDto.builder()
                .id(entity.getId())
                .name(entity.getName())
                .build();
    }

    public static Genre toEntity(GenreDto dto) {
        if (dto == null) {
            return null;
        }

        return Genre.builder()
                .id(dto.getId())
                .name(dto.getName())
                .build();
    }
}