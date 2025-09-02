package com.hamiteldem.browseflix.service;

public interface CrudService<T, ID> extends Readable<T, ID>, Creatable<T>, Updatable<T, ID>, Deletable<ID> {
}