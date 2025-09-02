package com.hamiteldem.browseflix.mapper;

import com.hamiteldem.browseflix.dto.RoleDto;
import com.hamiteldem.browseflix.entity.Role;

public class RoleMapper {

    public static RoleDto toDto(Role entity) {
        if (entity == null) {
            return null;
        }

        return RoleDto.builder()
                .id(entity.getId())
                .name(entity.getName())
                .description(entity.getDescription())
                .build();
    }

    public static Role toEntity(RoleDto dto) {
        if (dto == null) {
            return null;
        }

        return Role.builder()
                .id(dto.getId())
                .name(dto.getName())
                .description(dto.getDescription())
                .build();
    }
}