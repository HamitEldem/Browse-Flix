package com.hamiteldem.browseflix.controller;

import com.hamiteldem.browseflix.dto.GenreDto;
import com.hamiteldem.browseflix.service.impl.GenreServiceImpl;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/genres")
@RequiredArgsConstructor
public class GenreController {

    private final GenreServiceImpl genreService;

    @GetMapping
    public ResponseEntity<List<GenreDto>> getAllGenres() {
        List<GenreDto> genres = genreService.findAll();
        return ResponseEntity.ok(genres);
    }

    @GetMapping("/paginated")
    public ResponseEntity<Page<GenreDto>> getAllGenres(Pageable pageable) {
        Page<GenreDto> genres = genreService.findAll(pageable);
        return ResponseEntity.ok(genres);
    }

    @GetMapping("/{id}")
    public ResponseEntity<GenreDto> getGenreById(@PathVariable Long id) {
        return genreService.findById(id)
                .map(genre -> ResponseEntity.ok(genre))
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/name/{name}")
    public ResponseEntity<GenreDto> getGenreByName(@PathVariable String name) {
        return genreService.findByExactName(name)
                .map(genre -> ResponseEntity.ok(genre))
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/search")
    public ResponseEntity<List<GenreDto>> searchGenres(@RequestParam String name) {
        List<GenreDto> genres = genreService.findByName(name);
        return ResponseEntity.ok(genres);
    }

    @GetMapping("/search/paginated")
    public ResponseEntity<Page<GenreDto>> searchGenres(
            @RequestParam String name,
            Pageable pageable) {
        Page<GenreDto> genres = genreService.findByNameContaining(name, pageable);
        return ResponseEntity.ok(genres);
    }

    @PostMapping
    public ResponseEntity<GenreDto> createGenre(@Valid @RequestBody GenreDto genreDto) {
        GenreDto createdGenre = genreService.create(genreDto);
        return ResponseEntity.status(HttpStatus.CREATED).body(createdGenre);
    }

    @PutMapping("/{id}")
    public ResponseEntity<GenreDto> updateGenre(
            @PathVariable Long id,
            @Valid @RequestBody GenreDto genreDto) {
        return genreService.update(id, genreDto)
                .map(genre -> ResponseEntity.ok(genre))
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteGenre(@PathVariable Long id) {
        boolean deleted = genreService.deleteById(id);
        return deleted ? ResponseEntity.noContent().build() : ResponseEntity.notFound().build();
    }

    @GetMapping("/count")
    public ResponseEntity<Long> getGenreCount() {
        long count = genreService.count();
        return ResponseEntity.ok(count);
    }

    @GetMapping("/exists/{id}")
    public ResponseEntity<Boolean> genreExists(@PathVariable Long id) {
        boolean exists = genreService.existsById(id);
        return ResponseEntity.ok(exists);
    }

    @GetMapping("/exists/name/{name}")
    public ResponseEntity<Boolean> genreExistsByName(@PathVariable String name) {
        boolean exists = genreService.existsByName(name);
        return ResponseEntity.ok(exists);
    }
}