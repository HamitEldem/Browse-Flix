package com.hamiteldem.browseflix.repository;

import com.hamiteldem.browseflix.entity.Director;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface DirectorRepository extends JpaRepository<Director, Long> {
    
    List<Director> findByNameContainingIgnoreCase(String name);
    
    Page<Director> findByNameContainingIgnoreCase(String name, Pageable pageable);
    
    List<Director> findByNationality(String nationality);
    
    List<Director> findByBirthDateBetween(LocalDate startDate, LocalDate endDate);
    
    @Query("SELECT d FROM Director d WHERE d.nationality = :nationality")
    Page<Director> findByNationality(@Param("nationality") String nationality, Pageable pageable);
    
    @Query("SELECT DISTINCT d.nationality FROM Director d WHERE d.nationality IS NOT NULL ORDER BY d.nationality")
    List<String> findAllDistinctNationalities();
}