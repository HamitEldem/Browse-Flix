package com.hamiteldem.browseflix.service;

public interface Deletable<ID> {
    boolean deleteById(ID id);
    void deleteAll();
}