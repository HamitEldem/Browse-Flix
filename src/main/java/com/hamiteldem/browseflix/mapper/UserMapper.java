package com.hamiteldem.browseflix.mapper;

import com.hamiteldem.browseflix.dto.UserDto;
import com.hamiteldem.browseflix.entity.User;
import com.hamiteldem.browseflix.entity.UserRole;
import com.hamiteldem.browseflix.repository.UserRoleRepository;

import java.util.List;
import java.util.stream.Collectors;

public class UserMapper {

    public static UserDto toDto(User entity) {
        if (entity == null) {
            return null;
        }

        return UserDto.builder()
                .id(entity.getId())
                .username(entity.getUsername())
                .email(entity.getEmail())
                .firstName(entity.getFirstName())
                .lastName(entity.getLastName())
                .enabled(entity.getEnabled())
                .active(entity.getEnabled()) // Map enabled to active for frontend compatibility
                .createdAt(entity.getCreatedAt())
                .build();
    }

    public static User toEntity(UserDto dto) {
        if (dto == null) {
            return null;
        }

        return User.builder()
                .id(dto.getId())
                .username(dto.getUsername())
                .email(dto.getEmail())
                .firstName(dto.getFirstName())
                .lastName(dto.getLastName())
                .password(dto.getPassword()) // This will be encoded in the service
                .enabled(dto.getEnabled())
                .build();
    }

    public static UserDto toDtoWithRoles(User entity, List<UserRole> userRoles) {
        if (entity == null) {
            return null;
        }

        List<String> roleNames = userRoles != null ? 
                userRoles.stream()
                        .map(ur -> ur.getRole().getName())
                        .collect(Collectors.toList()) : 
                List.of();

        return UserDto.builder()
                .id(entity.getId())
                .username(entity.getUsername())
                .email(entity.getEmail())
                .firstName(entity.getFirstName())
                .lastName(entity.getLastName())
                .enabled(entity.getEnabled())
                .active(entity.getEnabled()) // Map enabled to active for frontend compatibility
                .createdAt(entity.getCreatedAt())
                .roles(roleNames)
                .build();
    }
}