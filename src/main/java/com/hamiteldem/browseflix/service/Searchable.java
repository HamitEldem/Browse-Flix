package com.hamiteldem.browseflix.service;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import java.util.List;

public interface Searchable<T> {
    List<T> findByName(String name);
    Page<T> findAll(Pageable pageable);
}