package com.hamiteldem.browseflix.service;

public interface Creatable<T> {
    T create(T entity);
}