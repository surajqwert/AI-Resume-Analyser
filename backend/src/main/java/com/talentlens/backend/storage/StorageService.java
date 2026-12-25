package com.talentlens.backend.storage;

import java.io.IOException;

public interface StorageService {
    void save(String name, byte[] data) throws IOException;
    byte[] load(String name) throws IOException;
    void delete(String name) throws IOException;
}
