package com.hamiteldem.browseflix.service;

public interface FullService<T, ID> extends CrudService<T, ID>, Searchable<T>, Validatable<T> {
}