package com.hamiteldem.browseflix.service;

public interface ReadOnlyService<T, ID> extends Readable<T, ID>, Searchable<T> {
}