package com.hamiteldem.browseflix.mapper;

import com.hamiteldem.browseflix.dto.MovieDto;
import com.hamiteldem.browseflix.entity.Movie;
import com.hamiteldem.browseflix.entity.MovieGenre;

import java.util.List;
import java.util.stream.Collectors;

public class MovieMapper {

    public static MovieDto toDto(Movie entity) {
        if (entity == null) {
            return null;
        }

        return MovieDto.builder()
                .id(entity.getId())
                .title(entity.getTitle())
                .description(entity.getDescription())
                .releaseDate(entity.getReleaseDate())
                .runtime(entity.getRuntime())
                .rating(entity.getRating())
                .posterUrl(entity.getPosterUrl())
                .trailerUrl(entity.getTrailerUrl())
                .director(DirectorMapper.toDto(entity.getDirector()))
                .build();
    }

    public static MovieDto toDtoWithGenres(Movie entity, List<MovieGenre> movieGenres) {
        if (entity == null) {
            return null;
        }

        MovieDto dto = toDto(entity);
        if (movieGenres != null) {
            dto.setGenres(movieGenres.stream()
                    .map(mg -> GenreMapper.toDto(mg.getGenre()))
                    .collect(Collectors.toList()));
        }
        return dto;
    }

    public static Movie toEntity(MovieDto dto) {
        if (dto == null) {
            return null;
        }

        return Movie.builder()
                .id(dto.getId())
                .title(dto.getTitle())
                .description(dto.getDescription())
                .releaseDate(dto.getReleaseDate())
                .runtime(dto.getRuntime())
                .rating(dto.getRating())
                .posterUrl(dto.getPosterUrl())
                .trailerUrl(dto.getTrailerUrl())
                .director(DirectorMapper.toEntity(dto.getDirector()))
                .build();
    }
}