package com.talentlens.backend.storage;

import java.io.IOException;
import java.nio.file.*;
import org.springframework.stereotype.Service;

@Service
@org.springframework.boot.autoconfigure.condition.ConditionalOnProperty(name = "app.storage", havingValue = "local", matchIfMissing = true)
public class LocalStorageService implements StorageService {
    private final Path root = Path.of("uploads");

    public void save(String name, byte[] data) throws IOException {
        Files.createDirectories(root);
        Files.write(root.resolve(name), data);
    }
    public byte[] load(String name) throws IOException {
        return Files.readAllBytes(root.resolve(name));
    }
    public void delete(String name) throws IOException {
        Files.deleteIfExists(root.resolve(name));
    }
}
