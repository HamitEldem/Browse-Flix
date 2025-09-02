package com.hamiteldem.browseflix.service.impl;

import com.hamiteldem.browseflix.dto.DirectorDto;
import com.hamiteldem.browseflix.entity.Director;
import com.hamiteldem.browseflix.mapper.DirectorMapper;
import com.hamiteldem.browseflix.repository.DirectorRepository;
import com.hamiteldem.browseflix.service.SearchableCrudService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
public class DirectorServiceImpl implements SearchableCrudService<DirectorDto, Long> {

    private final DirectorRepository directorRepository;

    @Override
    @Transactional(readOnly = true)
    public Optional<DirectorDto> findById(Long id) {
        log.debug("Finding director by id: {}", id);
        return directorRepository.findById(id)
                .map(DirectorMapper::toDto);
    }

    @Override
    @Transactional(readOnly = true)
    public List<DirectorDto> findAll() {
        log.debug("Finding all directors");
        return directorRepository.findAll().stream()
                .map(DirectorMapper::toDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public boolean existsById(Long id) {
        log.debug("Checking if director exists by id: {}", id);
        return directorRepository.existsById(id);
    }

    @Override
    @Transactional(readOnly = true)
    public long count() {
        log.debug("Counting all directors");
        return directorRepository.count();
    }

    @Override
    public DirectorDto create(DirectorDto directorDto) {
        log.debug("Creating new director: {}", directorDto.getName());

        Director director = DirectorMapper.toEntity(directorDto);
        director.setCreatedAt(Instant.now());
        director.setUpdatedAt(Instant.now());

        Director savedDirector = directorRepository.save(director);
        log.debug("Created director with id: {}", savedDirector.getId());
        
        return DirectorMapper.toDto(savedDirector);
    }

    @Override
    public Optional<DirectorDto> update(Long id, DirectorDto directorDto) {
        log.debug("Updating director with id: {}", id);
        
        return directorRepository.findById(id)
                .map(existingDirector -> {
                    existingDirector.setName(directorDto.getName());
                    existingDirector.setBio(directorDto.getBio());
                    existingDirector.setBirthDate(directorDto.getBirthDate());
                    existingDirector.setNationality(directorDto.getNationality());
                    existingDirector.setUpdatedAt(Instant.now());

                    Director savedDirector = directorRepository.save(existingDirector);
                    log.debug("Updated director with id: {}", savedDirector.getId());
                    
                    return DirectorMapper.toDto(savedDirector);
                });
    }

    @Override
    public boolean deleteById(Long id) {
        log.debug("Deleting director with id: {}", id);
        
        if (directorRepository.existsById(id)) {
            directorRepository.deleteById(id);
            log.debug("Deleted director with id: {}", id);
            return true;
        }
        
        log.debug("Director with id {} not found for deletion", id);
        return false;
    }

    @Override
    public void deleteAll() {
        log.debug("Deleting all directors");
        directorRepository.deleteAll();
    }

    @Override
    @Transactional(readOnly = true)
    public List<DirectorDto> findByName(String name) {
        log.debug("Finding directors by name containing: {}", name);
        return directorRepository.findByNameContainingIgnoreCase(name).stream()
                .map(DirectorMapper::toDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public Page<DirectorDto> findAll(Pageable pageable) {
        log.debug("Finding directors with pagination: {}", pageable);
        return directorRepository.findAll(pageable)
                .map(DirectorMapper::toDto);
    }

    @Transactional(readOnly = true)
    public Page<DirectorDto> findByNameContaining(String name, Pageable pageable) {
        log.debug("Finding directors by name containing: {} with pagination", name);
        return directorRepository.findByNameContainingIgnoreCase(name, pageable)
                .map(DirectorMapper::toDto);
    }

    @Transactional(readOnly = true)
    public List<DirectorDto> findByNationality(String nationality) {
        log.debug("Finding directors by nationality: {}", nationality);
        return directorRepository.findByNationality(nationality).stream()
                .map(DirectorMapper::toDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public Page<DirectorDto> findByNationality(String nationality, Pageable pageable) {
        log.debug("Finding directors by nationality: {} with pagination", nationality);
        return directorRepository.findByNationality(nationality, pageable)
                .map(DirectorMapper::toDto);
    }

    @Transactional(readOnly = true)
    public List<DirectorDto> findByBirthDateBetween(LocalDate startDate, LocalDate endDate) {
        log.debug("Finding directors by birth date between {} and {}", startDate, endDate);
        return directorRepository.findByBirthDateBetween(startDate, endDate).stream()
                .map(DirectorMapper::toDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<String> findAllDistinctNationalities() {
        log.debug("Finding all distinct nationalities");
        return directorRepository.findAllDistinctNationalities();
    }
}