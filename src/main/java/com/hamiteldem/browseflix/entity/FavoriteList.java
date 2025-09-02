package com.hamiteldem.browseflix.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;
import lombok.*;
import org.hibernate.annotations.ColumnDefault;
import org.hibernate.annotations.OnDelete;
import org.hibernate.annotations.OnDeleteAction;
import org.springframework.validation.annotation.Validated;

import java.time.Instant;

@Data
@Validated
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "favorite_lists", schema = "browseflix", indexes = {
        @Index(name = "idx_user_id", columnList = "user_id"),
        @Index(name = "movie_id", columnList = "movie_id"),
        @Index(name = "idx_rating", columnList = "rating")
}, uniqueConstraints = {
        @UniqueConstraint(name = "unique_user_movie_favorite", columnNames = {"user_id", "movie_id"})
})
public class FavoriteList {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id", nullable = false)
    private Long id;

    @NotNull
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @OnDelete(action = OnDeleteAction.CASCADE)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @NotNull
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @OnDelete(action = OnDeleteAction.CASCADE)
    @JoinColumn(name = "movie_id", nullable = false)
    private Movie movie;

    @Column(name = "added_at")
    private Instant addedAt;

    @Column(name = "rating")
    private Integer rating;

    @Lob
    @Column(name = "review")
    private String review;

}