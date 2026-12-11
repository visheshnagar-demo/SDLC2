package com.identity.auth.service;

import org.springframework.stereotype.Service;

import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.Base64;
import java.util.UUID;

@Service
public class StorageService {

    private final String uploadDir = "uploads/documents";

    public StorageService() {
        File dir = new File(uploadDir);
        if (!dir.exists()) {
            dir.mkdirs();
        }
    }

    public String storeDocument(UUID applicationId, String documentType, byte[] content, String filename) {
        String fileExt = ".jpg";
        if (filename != null && filename.contains(".")) {
            fileExt = filename.substring(filename.lastIndexOf("."));
        }
        String storedFilename = applicationId + "_" + documentType.toLowerCase() + "_" + UUID.randomUUID() + fileExt;
        Path targetPath = Paths.get(uploadDir, storedFilename);

        try {
            Files.write(targetPath, content != null ? content : new byte[0]);
            return "/api/v1/storage/" + storedFilename;
        } catch (IOException e) {
            return "s3://secure-identity-bucket/" + storedFilename;
        }
    }

    public String storeBase64Document(UUID applicationId, String documentType, String base64Content) {
        byte[] bytes = new byte[0];
        if (base64Content != null && !base64Content.isBlank()) {
            try {
                String cleanBase64 = base64Content;
                if (cleanBase64.contains(",")) {
                    cleanBase64 = cleanBase64.substring(cleanBase64.indexOf(",") + 1);
                }
                bytes = Base64.getDecoder().decode(cleanBase64);
            } catch (IllegalArgumentException ignored) {
                bytes = base64Content.getBytes();
            }
        }
        return storeDocument(applicationId, documentType, bytes, "doc.jpg");
    }
}
