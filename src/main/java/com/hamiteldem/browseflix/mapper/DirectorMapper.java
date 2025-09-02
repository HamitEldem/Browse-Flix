package com.hamiteldem.browseflix.mapper;

import com.hamiteldem.browseflix.dto.DirectorDto;
import com.hamiteldem.browseflix.entity.Director;

public class DirectorMapper {

    public static DirectorDto toDto(Director entity) {
        if (entity == null) {
            return null;
        }

        return DirectorDto.builder()
                .id(entity.getId())
                .name(entity.getName())
                .bio(entity.getBio())
                .birthDate(entity.getBirthDate())
                .nationality(entity.getNationality())
                .build();
    }

    public static Director toEntity(DirectorDto dto) {
        if (dto == null) {
            return null;
        }

        return Director.builder()
                .id(dto.getId())
                .name(dto.getName())
                .bio(dto.getBio())
                .birthDate(dto.getBirthDate())
                .nationality(dto.getNationality())
                .build();
    }
}