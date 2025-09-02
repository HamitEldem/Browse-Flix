package com.hamiteldem.browseflix.service;

import java.util.List;

public interface BatchOperations<T, ID> {
    List<T> createAll(List<T> entities);
    List<T> updateAll(List<T> entities);
    void deleteAllByIds(List<ID> ids);
    List<T> findAllByIds(List<ID> ids);
}