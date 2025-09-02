package com.hamiteldem.browseflix.service.impl;

import com.hamiteldem.browseflix.dto.FavoriteListDto;
import com.hamiteldem.browseflix.entity.FavoriteList;
import com.hamiteldem.browseflix.mapper.FavoriteListMapper;
import com.hamiteldem.browseflix.repository.FavoriteListRepository;
import com.hamiteldem.browseflix.repository.MovieRepository;
import com.hamiteldem.browseflix.repository.UserRepository;
import com.hamiteldem.browseflix.service.CrudService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
public class FavoriteListServiceImpl implements CrudService<FavoriteListDto, Long> {

    private final FavoriteListRepository favoriteListRepository;
    private final UserRepository userRepository;
    private final MovieRepository movieRepository;

    @Override
    @Transactional(readOnly = true)
    public Optional<FavoriteListDto> findById(Long id) {
        log.debug("Finding favorite list entry by id: {}", id);
        return favoriteListRepository.findById(id)
                .map(FavoriteListMapper::toDto);
    }

    @Override
    @Transactional(readOnly = true)
    public List<FavoriteListDto> findAll() {
        log.debug("Finding all favorite list entries");
        return favoriteListRepository.findAll().stream()
                .map(FavoriteListMapper::toDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public boolean existsById(Long id) {
        log.debug("Checking if favorite list entry exists by id: {}", id);
        return favoriteListRepository.existsById(id);
    }

    @Override
    @Transactional(readOnly = true)
    public long count() {
        log.debug("Counting all favorite list entries");
        return favoriteListRepository.count();
    }

    @Override
    public FavoriteListDto create(FavoriteListDto favoriteDto) {
        log.debug("Creating new favorite list entry for user: {} and movie: {}", 
                 favoriteDto.getUser().getId(), favoriteDto.getMovie().getId());
        
        FavoriteList favorite = FavoriteListMapper.toEntity(favoriteDto);
        
        if (favorite.getUser() != null && favorite.getUser().getId() != null) {
            favorite.setUser(userRepository.findById(favorite.getUser().getId())
                    .orElseThrow(() -> new IllegalArgumentException("User not found with id: " + favorite.getUser().getId())));
        }
        
        if (favorite.getMovie() != null && favorite.getMovie().getId() != null) {
            favorite.setMovie(movieRepository.findById(favorite.getMovie().getId())
                    .orElseThrow(() -> new IllegalArgumentException("Movie not found with id: " + favorite.getMovie().getId())));
        }
        
        if (favoriteListRepository.existsByUserAndMovie(favorite.getUser(), favorite.getMovie())) {
            throw new IllegalArgumentException("Movie already exists in user's favorites");
        }
        
        favorite.setAddedAt(Instant.now());

        FavoriteList savedFavorite = favoriteListRepository.save(favorite);
        log.debug("Created favorite list entry with id: {}", savedFavorite.getId());
        
        return FavoriteListMapper.toDto(savedFavorite);
    }

    @Override
    public Optional<FavoriteListDto> update(Long id, FavoriteListDto favoriteDto) {
        log.debug("Updating favorite list entry with id: {}", id);
        
        return favoriteListRepository.findById(id)
                .map(existingFavorite -> {
                    existingFavorite.setRating(favoriteDto.getRating());
                    existingFavorite.setReview(favoriteDto.getReview());

                    FavoriteList savedFavorite = favoriteListRepository.save(existingFavorite);
                    log.debug("Updated favorite list entry with id: {}", savedFavorite.getId());
                    
                    return FavoriteListMapper.toDto(savedFavorite);
                });
    }

    @Override
    public boolean deleteById(Long id) {
        log.debug("Deleting favorite list entry with id: {}", id);
        
        if (favoriteListRepository.existsById(id)) {
            favoriteListRepository.deleteById(id);
            log.debug("Deleted favorite list entry with id: {}", id);
            return true;
        }
        
        log.debug("Favorite list entry with id {} not found for deletion", id);
        return false;
    }

    @Override
    public void deleteAll() {
        log.debug("Deleting all favorite list entries");
        favoriteListRepository.deleteAll();
    }

    @Transactional(readOnly = true)
    public List<FavoriteListDto> findByUserId(Long userId) {
        log.debug("Finding favorites by user id: {}", userId);
        return favoriteListRepository.findByUserId(userId).stream()
                .map(FavoriteListMapper::toDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public Page<FavoriteListDto> findByUserId(Long userId, Pageable pageable) {
        log.debug("Finding favorites by user id: {} with pagination", userId);
        return favoriteListRepository.findByUserId(userId, pageable)
                .map(FavoriteListMapper::toDto);
    }

    @Transactional(readOnly = true)
    public List<FavoriteListDto> findByMovieId(Long movieId) {
        log.debug("Finding favorites by movie id: {}", movieId);
        return favoriteListRepository.findByMovieId(movieId).stream()
                .map(FavoriteListMapper::toDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<FavoriteListDto> findByUserIdAndRatingGreaterThanEqual(Long userId, Integer minRating) {
        log.debug("Finding favorites by user id: {} with rating >= {}", userId, minRating);
        return favoriteListRepository.findByUserIdAndRatingGreaterThanEqual(userId, minRating).stream()
                .map(FavoriteListMapper::toDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public Long getFavoriteCountByMovieId(Long movieId) {
        log.debug("Getting favorite count for movie id: {}", movieId);
        return favoriteListRepository.countFavoritesByMovieId(movieId);
    }

    @Transactional(readOnly = true)
    public boolean isFavoriteByUserAndMovie(Long userId, Long movieId) {
        log.debug("Checking if movie {} is favorite for user {}", movieId, userId);
        return userRepository.findById(userId)
                .flatMap(user -> movieRepository.findById(movieId)
                        .map(movie -> favoriteListRepository.existsByUserAndMovie(user, movie)))
                .orElse(false);
    }

    public boolean removeFromFavorites(Long userId, Long movieId) {
        log.debug("Removing movie {} from favorites for user {}", movieId, userId);
        return userRepository.findById(userId)
                .flatMap(user -> movieRepository.findById(movieId)
                        .map(movie -> {
                            favoriteListRepository.deleteByUserAndMovie(user, movie);
                            return true;
                        }))
                .orElse(false);
    }
}