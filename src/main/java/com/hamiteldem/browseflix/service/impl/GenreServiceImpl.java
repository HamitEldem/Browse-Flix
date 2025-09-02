package com.hamiteldem.browseflix.service.impl;

import com.hamiteldem.browseflix.dto.GenreDto;
import com.hamiteldem.browseflix.entity.Genre;
import com.hamiteldem.browseflix.mapper.GenreMapper;
import com.hamiteldem.browseflix.repository.GenreRepository;
import com.hamiteldem.browseflix.service.SearchableCrudService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
public class GenreServiceImpl implements SearchableCrudService<GenreDto, Long> {

    private final GenreRepository genreRepository;

    @Override
    @Transactional(readOnly = true)
    public Optional<GenreDto> findById(Long id) {
        log.debug("Finding genre by id: {}", id);
        return genreRepository.findById(id)
                .map(GenreMapper::toDto);
    }

    @Override
    @Transactional(readOnly = true)
    public List<GenreDto> findAll() {
        log.debug("Finding all genres");
        return genreRepository.findAll().stream()
                .map(GenreMapper::toDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public boolean existsById(Long id) {
        log.debug("Checking if genre exists by id: {}", id);
        return genreRepository.existsById(id);
    }

    @Override
    @Transactional(readOnly = true)
    public long count() {
        log.debug("Counting all genres");
        return genreRepository.count();
    }

    @Override
    public GenreDto create(GenreDto genreDto) {
        log.debug("Creating new genre: {}", genreDto.getName());
        
        if (genreRepository.existsByName(genreDto.getName())) {
            throw new IllegalArgumentException("Genre already exists with name: " + genreDto.getName());
        }

        Genre genre = GenreMapper.toEntity(genreDto);
        Genre savedGenre = genreRepository.save(genre);
        log.debug("Created genre with id: {}", savedGenre.getId());
        
        return GenreMapper.toDto(savedGenre);
    }

    @Override
    public Optional<GenreDto> update(Long id, GenreDto genreDto) {
        log.debug("Updating genre with id: {}", id);
        
        return genreRepository.findById(id)
                .map(existingGenre -> {
                    if (!existingGenre.getName().equals(genreDto.getName()) && 
                        genreRepository.existsByName(genreDto.getName())) {
                        throw new IllegalArgumentException("Genre already exists with name: " + genreDto.getName());
                    }

                    existingGenre.setName(genreDto.getName());
                    Genre savedGenre = genreRepository.save(existingGenre);
                    log.debug("Updated genre with id: {}", savedGenre.getId());
                    
                    return GenreMapper.toDto(savedGenre);
                });
    }

    @Override
    public boolean deleteById(Long id) {
        log.debug("Deleting genre with id: {}", id);
        
        if (genreRepository.existsById(id)) {
            genreRepository.deleteById(id);
            log.debug("Deleted genre with id: {}", id);
            return true;
        }
        
        log.debug("Genre with id {} not found for deletion", id);
        return false;
    }

    @Override
    public void deleteAll() {
        log.debug("Deleting all genres");
        genreRepository.deleteAll();
    }

    @Override
    @Transactional(readOnly = true)
    public List<GenreDto> findByName(String name) {
        log.debug("Finding genres by name containing: {}", name);
        return genreRepository.findByNameContainingIgnoreCase(name).stream()
                .map(GenreMapper::toDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public Page<GenreDto> findAll(Pageable pageable) {
        log.debug("Finding genres with pagination: {}", pageable);
        return genreRepository.findAll(pageable)
                .map(GenreMapper::toDto);
    }

    @Transactional(readOnly = true)
    public Optional<GenreDto> findByExactName(String name) {
        log.debug("Finding genre by exact name: {}", name);
        return genreRepository.findByName(name)
                .map(GenreMapper::toDto);
    }

    @Transactional(readOnly = true)
    public Page<GenreDto> findByNameContaining(String name, Pageable pageable) {
        log.debug("Finding genres by name containing: {} with pagination", name);
        return genreRepository.findByNameContainingIgnoreCase(name, pageable)
                .map(GenreMapper::toDto);
    }

    @Transactional(readOnly = true)
    public boolean existsByName(String name) {
        log.debug("Checking if genre exists by name: {}", name);
        return genreRepository.existsByName(name);
    }
}