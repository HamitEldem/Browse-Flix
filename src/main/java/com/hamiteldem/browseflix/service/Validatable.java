package com.hamiteldem.browseflix.service;

public interface Validatable<T> {
    void validate(T entity);
    boolean isValid(T entity);
}