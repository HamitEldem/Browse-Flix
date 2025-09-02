package com.hamiteldem.browseflix.service;

public interface SearchableCrudService<T, ID> extends CrudService<T, ID>, Searchable<T> {
}