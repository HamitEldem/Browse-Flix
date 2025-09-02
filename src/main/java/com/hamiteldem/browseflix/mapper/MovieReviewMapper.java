package com.hamiteldem.browseflix.mapper;

import com.hamiteldem.browseflix.dto.MovieReviewDto;
import com.hamiteldem.browseflix.entity.MovieReview;

public class MovieReviewMapper {

    public static MovieReviewDto toDto(MovieReview entity) {
        if (entity == null) {
            return null;
        }

        return MovieReviewDto.builder()
                .id(entity.getId())
                .user(UserMapper.toDto(entity.getUser()))
                .movie(MovieMapper.toDto(entity.getMovie()))
                .rating(entity.getRating())
                .reviewText(entity.getReviewText())
                .build();
    }

    public static MovieReview toEntity(MovieReviewDto dto) {
        if (dto == null) {
            return null;
        }

        return MovieReview.builder()
                .id(dto.getId())
                .user(UserMapper.toEntity(dto.getUser()))
                .movie(MovieMapper.toEntity(dto.getMovie()))
                .rating(dto.getRating())
                .reviewText(dto.getReviewText())
                .build();
    }
}