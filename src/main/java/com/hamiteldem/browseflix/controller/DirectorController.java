package com.hamiteldem.browseflix.controller;

import com.hamiteldem.browseflix.dto.DirectorDto;
import com.hamiteldem.browseflix.service.impl.DirectorServiceImpl;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/directors")
@RequiredArgsConstructor
public class DirectorController {

    private final DirectorServiceImpl directorService;

    @GetMapping
    public ResponseEntity<List<DirectorDto>> getAllDirectors() {
        List<DirectorDto> directors = directorService.findAll();
        return ResponseEntity.ok(directors);
    }

    @GetMapping("/paginated")
    public ResponseEntity<Page<DirectorDto>> getAllDirectors(Pageable pageable) {
        Page<DirectorDto> directors = directorService.findAll(pageable);
        return ResponseEntity.ok(directors);
    }

    @GetMapping("/{id}")
    public ResponseEntity<DirectorDto> getDirectorById(@PathVariable Long id) {
        return directorService.findById(id)
                .map(director -> ResponseEntity.ok(director))
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/search")
    public ResponseEntity<List<DirectorDto>> searchDirectors(@RequestParam String name) {
        List<DirectorDto> directors = directorService.findByName(name);
        return ResponseEntity.ok(directors);
    }

    @GetMapping("/search/paginated")
    public ResponseEntity<Page<DirectorDto>> searchDirectors(
            @RequestParam String name,
            Pageable pageable) {
        Page<DirectorDto> directors = directorService.findByNameContaining(name, pageable);
        return ResponseEntity.ok(directors);
    }

    @GetMapping("/nationality/{nationality}")
    public ResponseEntity<List<DirectorDto>> getDirectorsByNationality(@PathVariable String nationality) {
        List<DirectorDto> directors = directorService.findByNationality(nationality);
        return ResponseEntity.ok(directors);
    }

    @GetMapping("/nationality/{nationality}/paginated")
    public ResponseEntity<Page<DirectorDto>> getDirectorsByNationality(
            @PathVariable String nationality,
            Pageable pageable) {
        Page<DirectorDto> directors = directorService.findByNationality(nationality, pageable);
        return ResponseEntity.ok(directors);
    }

    @GetMapping("/birth-date/range")
    public ResponseEntity<List<DirectorDto>> getDirectorsByBirthDateRange(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        List<DirectorDto> directors = directorService.findByBirthDateBetween(startDate, endDate);
        return ResponseEntity.ok(directors);
    }

    @GetMapping("/nationalities")
    public ResponseEntity<List<String>> getAllNationalities() {
        List<String> nationalities = directorService.findAllDistinctNationalities();
        return ResponseEntity.ok(nationalities);
    }

    @PostMapping
    public ResponseEntity<DirectorDto> createDirector(@Valid @RequestBody DirectorDto directorDto) {
        DirectorDto createdDirector = directorService.create(directorDto);
        return ResponseEntity.status(HttpStatus.CREATED).body(createdDirector);
    }

    @PutMapping("/{id}")
    public ResponseEntity<DirectorDto> updateDirector(
            @PathVariable Long id,
            @Valid @RequestBody DirectorDto directorDto) {
        return directorService.update(id, directorDto)
                .map(director -> ResponseEntity.ok(director))
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteDirector(@PathVariable Long id) {
        boolean deleted = directorService.deleteById(id);
        return deleted ? ResponseEntity.noContent().build() : ResponseEntity.notFound().build();
    }

    @GetMapping("/count")
    public ResponseEntity<Long> getDirectorCount() {
        long count = directorService.count();
        return ResponseEntity.ok(count);
    }

    @GetMapping("/exists/{id}")
    public ResponseEntity<Boolean> directorExists(@PathVariable Long id) {
        boolean exists = directorService.existsById(id);
        return ResponseEntity.ok(exists);
    }
}