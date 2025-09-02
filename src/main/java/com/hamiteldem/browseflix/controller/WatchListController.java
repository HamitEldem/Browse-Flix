package com.hamiteldem.browseflix.controller;

import com.hamiteldem.browseflix.dto.WatchListDto;
import com.hamiteldem.browseflix.service.impl.WatchListServiceImpl;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/watchlist")
@RequiredArgsConstructor
public class WatchListController {

    private final WatchListServiceImpl watchListService;

    @GetMapping
    public ResponseEntity<List<WatchListDto>> getAllWatchListItems() {
        List<WatchListDto> watchList = watchListService.findAll();
        return ResponseEntity.ok(watchList);
    }

    @GetMapping("/{id}")
    public ResponseEntity<WatchListDto> getWatchListItemById(@PathVariable Long id) {
        return watchListService.findById(id)
                .map(item -> ResponseEntity.ok(item))
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<WatchListDto>> getWatchListByUser(@PathVariable Long userId) {
        List<WatchListDto> watchList = watchListService.findByUserId(userId);
        return ResponseEntity.ok(watchList);
    }

    @GetMapping("/user/{userId}/paginated")
    public ResponseEntity<Page<WatchListDto>> getWatchListByUser(
            @PathVariable Long userId,
            Pageable pageable) {
        Page<WatchListDto> watchList = watchListService.findByUserId(userId, pageable);
        return ResponseEntity.ok(watchList);
    }

    @GetMapping("/user/{userId}/priority-ordered")
    public ResponseEntity<List<WatchListDto>> getWatchListByUserOrderedByPriority(@PathVariable Long userId) {
        List<WatchListDto> watchList = watchListService.findByUserIdOrderByPriorityDesc(userId);
        return ResponseEntity.ok(watchList);
    }

    @GetMapping("/movie/{movieId}")
    public ResponseEntity<List<WatchListDto>> getWatchListByMovie(@PathVariable Long movieId) {
        List<WatchListDto> watchList = watchListService.findByMovieId(movieId);
        return ResponseEntity.ok(watchList);
    }

    @GetMapping("/user/{userId}/priority/{minPriority}")
    public ResponseEntity<List<WatchListDto>> getWatchListByUserAndMinPriority(
            @PathVariable Long userId,
            @PathVariable Integer minPriority) {
        List<WatchListDto> watchList = watchListService.findByUserIdAndPriorityGreaterThanEqual(userId, minPriority);
        return ResponseEntity.ok(watchList);
    }

    @GetMapping("/movie/{movieId}/count")
    public ResponseEntity<Long> getWatchListCountByMovie(@PathVariable Long movieId) {
        Long count = watchListService.getWatchListCountByMovieId(movieId);
        return ResponseEntity.ok(count);
    }

    @GetMapping("/user/{userId}/movie/{movieId}/exists")
    public ResponseEntity<Boolean> isInWatchList(
            @PathVariable Long userId,
            @PathVariable Long movieId) {
        boolean isInWatchList = watchListService.isInWatchListByUserAndMovie(userId, movieId);
        return ResponseEntity.ok(isInWatchList);
    }

    @PostMapping
    public ResponseEntity<WatchListDto> addToWatchList(@Valid @RequestBody WatchListDto watchListDto) {
        WatchListDto createdItem = watchListService.create(watchListDto);
        return ResponseEntity.status(HttpStatus.CREATED).body(createdItem);
    }

    @PutMapping("/{id}")
    public ResponseEntity<WatchListDto> updateWatchListItem(
            @PathVariable Long id,
            @Valid @RequestBody WatchListDto watchListDto) {
        return watchListService.update(id, watchListDto)
                .map(item -> ResponseEntity.ok(item))
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> removeFromWatchList(@PathVariable Long id) {
        boolean deleted = watchListService.deleteById(id);
        return deleted ? ResponseEntity.noContent().build() : ResponseEntity.notFound().build();
    }

    @DeleteMapping("/user/{userId}/movie/{movieId}")
    public ResponseEntity<Void> removeFromWatchListByUserAndMovie(
            @PathVariable Long userId,
            @PathVariable Long movieId) {
        boolean removed = watchListService.removeFromWatchList(userId, movieId);
        return removed ? ResponseEntity.noContent().build() : ResponseEntity.notFound().build();
    }

    @GetMapping("/count")
    public ResponseEntity<Long> getWatchListCount() {
        long count = watchListService.count();
        return ResponseEntity.ok(count);
    }

    @GetMapping("/exists/{id}")
    public ResponseEntity<Boolean> watchListItemExists(@PathVariable Long id) {
        boolean exists = watchListService.existsById(id);
        return ResponseEntity.ok(exists);
    }
}