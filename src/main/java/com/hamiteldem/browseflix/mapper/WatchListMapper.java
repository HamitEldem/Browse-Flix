package com.hamiteldem.browseflix.mapper;

import com.hamiteldem.browseflix.dto.WatchListDto;
import com.hamiteldem.browseflix.entity.WatchList;

public class WatchListMapper {

    public static WatchListDto toDto(WatchList entity) {
        if (entity == null) {
            return null;
        }

        return WatchListDto.builder()
                .id(entity.getId())
                .user(UserMapper.toDto(entity.getUser()))
                .movie(MovieMapper.toDto(entity.getMovie()))
                .notes(entity.getNotes())
                .priority(entity.getPriority())
                .build();
    }

    public static WatchList toEntity(WatchListDto dto) {
        if (dto == null) {
            return null;
        }

        return WatchList.builder()
                .id(dto.getId())
                .user(UserMapper.toEntity(dto.getUser()))
                .movie(MovieMapper.toEntity(dto.getMovie()))
                .notes(dto.getNotes())
                .priority(dto.getPriority())
                .build();
    }
}