package com.hamiteldem.browseflix.service;

import java.util.Optional;

public interface Updatable<T, ID> {
    Optional<T> update(ID id, T entity);
}