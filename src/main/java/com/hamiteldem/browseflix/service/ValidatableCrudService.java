package com.hamiteldem.browseflix.service;

public interface ValidatableCrudService<T, ID> extends CrudService<T, ID>, Validatable<T> {
}