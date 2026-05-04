package com.quickshare.service;

import com.quickshare.entity.FileMetadata;
import com.quickshare.repository.FileRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import software.amazon.awssdk.services.s3.S3Client;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class FileCleanupService {

    private final FileRepository fileRepository;
    private final S3Client s3Client;

    @Value("${aws.bucketName}")
    private String bucketName;

    public FileCleanupService(FileRepository fileRepository, S3Client s3Client) {
        this.fileRepository = fileRepository;
        this.s3Client = s3Client;
    }

    // 🔥 Runs every 1 minute
    @Scheduled(fixedRate = 60000)
    public void deleteExpiredFiles() {

        List<FileMetadata> files = fileRepository.findAll();

        for (FileMetadata file : files) {

            if (file.getExpiryTime() != null &&
                    LocalDateTime.now().isAfter(file.getExpiryTime())) {

                try {
                    // 🔥 Delete from S3
                    s3Client.deleteObject(b -> b
                            .bucket(bucketName)
                            .key(file.getFileName())
                    );

                    // 🔥 Delete from DB
                    fileRepository.delete(file);

                    System.out.println("Deleted expired file from S3: " + file.getFileName());

                } catch (Exception e) {
                    System.out.println("Error deleting file: " + file.getFileName());
                    e.printStackTrace();
                }
            }
        }
    }
}