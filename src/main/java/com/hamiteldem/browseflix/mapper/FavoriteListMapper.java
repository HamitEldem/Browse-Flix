package com.hamiteldem.browseflix.mapper;

import com.hamiteldem.browseflix.dto.FavoriteListDto;
import com.hamiteldem.browseflix.entity.FavoriteList;

public class FavoriteListMapper {

    public static FavoriteListDto toDto(FavoriteList entity) {
        if (entity == null) {
            return null;
        }

        return FavoriteListDto.builder()
                .id(entity.getId())
                .user(UserMapper.toDto(entity.getUser()))
                .movie(MovieMapper.toDto(entity.getMovie()))
                .rating(entity.getRating())
                .review(entity.getReview())
                .build();
    }

    public static FavoriteList toEntity(FavoriteListDto dto) {
        if (dto == null) {
            return null;
        }

        return FavoriteList.builder()
                .id(dto.getId())
                .user(UserMapper.toEntity(dto.getUser()))
                .movie(MovieMapper.toEntity(dto.getMovie()))
                .rating(dto.getRating())
                .review(dto.getReview())
                .build();
    }
}