package com.hamiteldem.browseflix.service.impl;

import com.hamiteldem.browseflix.dto.WatchListDto;
import com.hamiteldem.browseflix.entity.WatchList;
import com.hamiteldem.browseflix.mapper.WatchListMapper;
import com.hamiteldem.browseflix.repository.MovieRepository;
import com.hamiteldem.browseflix.repository.UserRepository;
import com.hamiteldem.browseflix.repository.WatchListRepository;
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
public class WatchListServiceImpl implements CrudService<WatchListDto, Long> {

    private final WatchListRepository watchListRepository;
    private final UserRepository userRepository;
    private final MovieRepository movieRepository;

    @Override
    @Transactional(readOnly = true)
    public Optional<WatchListDto> findById(Long id) {
        log.debug("Finding watch list entry by id: {}", id);
        return watchListRepository.findById(id)
                .map(WatchListMapper::toDto);
    }

    @Override
    @Transactional(readOnly = true)
    public List<WatchListDto> findAll() {
        log.debug("Finding all watch list entries");
        return watchListRepository.findAll().stream()
                .map(WatchListMapper::toDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public boolean existsById(Long id) {
        log.debug("Checking if watch list entry exists by id: {}", id);
        return watchListRepository.existsById(id);
    }

    @Override
    @Transactional(readOnly = true)
    public long count() {
        log.debug("Counting all watch list entries");
        return watchListRepository.count();
    }

    @Override
    public WatchListDto create(WatchListDto watchListDto) {
        log.debug("Creating new watch list entry for user: {} and movie: {}", 
                 watchListDto.getUser().getId(), watchListDto.getMovie().getId());
        
        WatchList watchList = WatchListMapper.toEntity(watchListDto);
        
        if (watchList.getUser() != null && watchList.getUser().getId() != null) {
            watchList.setUser(userRepository.findById(watchList.getUser().getId())
                    .orElseThrow(() -> new IllegalArgumentException("User not found with id: " + watchList.getUser().getId())));
        }
        
        if (watchList.getMovie() != null && watchList.getMovie().getId() != null) {
            watchList.setMovie(movieRepository.findById(watchList.getMovie().getId())
                    .orElseThrow(() -> new IllegalArgumentException("Movie not found with id: " + watchList.getMovie().getId())));
        }
        
        if (watchListRepository.existsByUserAndMovie(watchList.getUser(), watchList.getMovie())) {
            throw new IllegalArgumentException("Movie already exists in user's watch list");
        }
        
        watchList.setAddedAt(Instant.now());
        
        if (watchList.getPriority() == null) {
            watchList.setPriority(0);
        }

        WatchList savedWatchList = watchListRepository.save(watchList);
        log.debug("Created watch list entry with id: {}", savedWatchList.getId());
        
        return WatchListMapper.toDto(savedWatchList);
    }

    @Override
    public Optional<WatchListDto> update(Long id, WatchListDto watchListDto) {
        log.debug("Updating watch list entry with id: {}", id);
        
        return watchListRepository.findById(id)
                .map(existingWatchList -> {
                    existingWatchList.setNotes(watchListDto.getNotes());
                    existingWatchList.setPriority(watchListDto.getPriority());

                    WatchList savedWatchList = watchListRepository.save(existingWatchList);
                    log.debug("Updated watch list entry with id: {}", savedWatchList.getId());
                    
                    return WatchListMapper.toDto(savedWatchList);
                });
    }

    @Override
    public boolean deleteById(Long id) {
        log.debug("Deleting watch list entry with id: {}", id);
        
        if (watchListRepository.existsById(id)) {
            watchListRepository.deleteById(id);
            log.debug("Deleted watch list entry with id: {}", id);
            return true;
        }
        
        log.debug("Watch list entry with id {} not found for deletion", id);
        return false;
    }

    @Override
    public void deleteAll() {
        log.debug("Deleting all watch list entries");
        watchListRepository.deleteAll();
    }

    @Transactional(readOnly = true)
    public List<WatchListDto> findByUserId(Long userId) {
        log.debug("Finding watch list by user id: {}", userId);
        return watchListRepository.findByUserId(userId).stream()
                .map(WatchListMapper::toDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public Page<WatchListDto> findByUserId(Long userId, Pageable pageable) {
        log.debug("Finding watch list by user id: {} with pagination", userId);
        return watchListRepository.findByUserId(userId, pageable)
                .map(WatchListMapper::toDto);
    }

    @Transactional(readOnly = true)
    public List<WatchListDto> findByMovieId(Long movieId) {
        log.debug("Finding watch list entries by movie id: {}", movieId);
        return watchListRepository.findByMovieId(movieId).stream()
                .map(WatchListMapper::toDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<WatchListDto> findByUserIdOrderByPriorityDesc(Long userId) {
        log.debug("Finding watch list by user id: {} ordered by priority", userId);
        return watchListRepository.findByUserIdOrderByPriorityDesc(userId).stream()
                .map(WatchListMapper::toDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<WatchListDto> findByUserIdAndPriorityGreaterThanEqual(Long userId, Integer minPriority) {
        log.debug("Finding watch list by user id: {} with priority >= {}", userId, minPriority);
        return watchListRepository.findByUserIdAndPriorityGreaterThanEqual(userId, minPriority).stream()
                .map(WatchListMapper::toDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public Long getWatchListCountByMovieId(Long movieId) {
        log.debug("Getting watch list count for movie id: {}", movieId);
        return watchListRepository.countWatchListsByMovieId(movieId);
    }

    @Transactional(readOnly = true)
    public boolean isInWatchListByUserAndMovie(Long userId, Long movieId) {
        log.debug("Checking if movie {} is in watch list for user {}", movieId, userId);
        return userRepository.findById(userId)
                .flatMap(user -> movieRepository.findById(movieId)
                        .map(movie -> watchListRepository.existsByUserAndMovie(user, movie)))
                .orElse(false);
    }

    public boolean removeFromWatchList(Long userId, Long movieId) {
        log.debug("Removing movie {} from watch list for user {}", movieId, userId);
        return userRepository.findById(userId)
                .flatMap(user -> movieRepository.findById(movieId)
                        .map(movie -> {
                            watchListRepository.deleteByUserAndMovie(user, movie);
                            return true;
                        }))
                .orElse(false);
    }
}