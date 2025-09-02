package com.hamiteldem.browseflix.service;

import org.springframework.data.domain.Sort;
import java.util.List;

public interface Sortable<T> {
    List<T> findAllSorted(Sort sort);
}