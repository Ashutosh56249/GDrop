package com.quickshare.service;

import com.quickshare.entity.FileMetadata;
import com.quickshare.repository.FileRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.GetObjectRequest;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.services.s3.presigner.S3Presigner;
import software.amazon.awssdk.services.s3.presigner.model.GetObjectPresignRequest;

import java.io.IOException;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.UUID;

@Service
public class FileService {

    private final FileRepository fileRepository;
    private final S3Client s3Client;
    private final S3Presigner s3Presigner;

    @Value("${aws.bucketName}")
    private String bucketName;

    public FileService(FileRepository fileRepository, S3Client s3Client, S3Presigner s3Presigner) {
        this.fileRepository = fileRepository;
        this.s3Client = s3Client;
        this.s3Presigner = s3Presigner;
    }

    public String uploadFile(MultipartFile file, int expiryMinutes, boolean oneTime, String password) throws IOException {

        String fileName = UUID.randomUUID() + "_" + file.getOriginalFilename();

        // 🔥 Upload to S3
        PutObjectRequest request = PutObjectRequest.builder()
                .bucket(bucketName)
                .key(fileName)
                .build();

        s3Client.putObject(request, RequestBody.fromBytes(file.getBytes()));

        // 🔥 Save metadata in DB
        FileMetadata metadata = new FileMetadata();
        metadata.setFileName(fileName);
        metadata.setOriginalName(file.getOriginalFilename());
        metadata.setUploadTime(LocalDateTime.now());
        metadata.setExpiryTime(LocalDateTime.now().plusMinutes(expiryMinutes));
        metadata.setOneTime(oneTime);
        metadata.setPassword(password);
        metadata.setDownloadCount(0);

        fileRepository.save(metadata);

        return fileName;
    }

    public String generatePresignedUrl(String fileName) {

        GetObjectRequest getObjectRequest = GetObjectRequest.builder()
                .bucket(bucketName)
                .key(fileName)
                .build();

        GetObjectPresignRequest presignRequest =
                GetObjectPresignRequest.builder()
                        .signatureDuration(Duration.ofMinutes(5)) // link valid for 5 min
                        .getObjectRequest(getObjectRequest)
                        .build();

        return s3Presigner.presignGetObject(presignRequest)
                .url()
                .toString();
    }
    public String getSecureDownloadUrl(String fileName, String inputPassword) {

        FileMetadata file = fileRepository.findByFileName(fileName)
                .orElseThrow(() -> new RuntimeException("File not found"));

        // 🔐 Password check
        if (file.getPassword() != null && !file.getPassword().equals(inputPassword)) {
            throw new RuntimeException("Invalid password");
        }

        // ⏳ Expiry check
        if (file.getExpiryTime() != null &&
                file.getExpiryTime().isBefore(LocalDateTime.now())) {
            throw new RuntimeException("File expired");
        }

        // 🔁 One-time check
        if (file.isOneTime() && file.getDownloadCount() > 0) {
            throw new RuntimeException("File already downloaded");
        }

        // 📊 Increase download count
        file.setDownloadCount(file.getDownloadCount() + 1);
        fileRepository.save(file);

        // 🔥 Generate presigned URL
        return generatePresignedUrl(fileName);
    }
}