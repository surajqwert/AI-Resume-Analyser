package com.talentlens.backend.storage;

import com.azure.core.util.BinaryData;
import com.azure.storage.blob.BlobContainerClient;
import com.azure.storage.blob.BlobContainerClientBuilder;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Service;

@Service
@ConditionalOnProperty(name = "app.storage", havingValue = "azure")
public class AzureStorageService implements StorageService {
    private final BlobContainerClient container;

    public AzureStorageService(@Value("${app.azure.connection-string}") String connection) {
        container = new BlobContainerClientBuilder()
            .connectionString(connection)
            .containerName("resumes")
            .buildClient();
    }

    public void save(String name, byte[] data) {
        container.getBlobClient(name).upload(BinaryData.fromBytes(data), true);
    }
    public byte[] load(String name) {
        return container.getBlobClient(name).downloadContent().toBytes();
    }
    public void delete(String name) {
        container.getBlobClient(name).deleteIfExists();
    }
}
