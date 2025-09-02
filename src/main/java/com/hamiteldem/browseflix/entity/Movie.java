package com.hamiteldem.browseflix.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.*;
import org.hibernate.annotations.ColumnDefault;
import org.springframework.validation.annotation.Validated;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Validated
@Table(name = "movies", schema = "browseflix", indexes = {
        @Index(name = "idx_title", columnList = "title"),
        @Index(name = "idx_release_date", columnList = "release_date"),
        @Index(name = "idx_rating", columnList = "rating"),
        @Index(name = "director_id", columnList = "director_id")
})
public class Movie {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id", nullable = false)
    private Long id;

    @Size(max = 255)
    @NotNull
    @Column(name = "title", nullable = false)
    private String title;

    @Lob
    @Column(name = "description")
    private String description;

    @Column(name = "release_date")
    private LocalDate releaseDate;

    @Column(name = "runtime")
    private Integer runtime;

    @Column(name = "rating", precision = 3, scale = 1)
    private BigDecimal rating;

    @Size(max = 500)
    @Column(name = "poster_url", length = 500)
    private String posterUrl;

    @Size(max = 500)
    @Column(name = "trailer_url", length = 500)
    private String trailerUrl;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "director_id")
    private Director director;

    @Column(name = "created_at")
    private Instant createdAt;

    @Column(name = "updated_at")
    private Instant updatedAt;

}