package com.quickshare.controller;

import com.quickshare.entity.FileMetadata;
import com.quickshare.service.FileService;
import com.quickshare.util.FileStore;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import com.quickshare.repository.FileRepository;

import java.io.File;
import java.io.IOException;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.nio.file.Path;
import java.nio.file.Paths;

@RestController
@RequestMapping("/api/files")
public class FileController {

    private final FileService fileService;
    private final FileRepository fileRepository;

    public FileController(FileRepository fileRepository, FileService fileService) {
        this.fileRepository = fileRepository;
        this.fileService = fileService;
    }

    //  Upload API
    @PostMapping("/upload")
    public ResponseEntity<String> uploadFile(
            @RequestParam("file") MultipartFile file,
            @RequestParam("expiryMinutes") int expiryMinutes,
            @RequestParam("oneTime") boolean oneTime,
            @RequestParam(required = false) String password) {

        try {
            String fileName = fileService.uploadFile(file, expiryMinutes, oneTime,password);

            String downloadUrl = "/api/files/secure-download/" + fileName;

            return ResponseEntity.ok("File uploaded. Link: " + downloadUrl);

        } catch (IOException e) {
            return ResponseEntity.internalServerError().body("Error uploading file");
        }
    }

    //  Download API + One-Time Delete
    @GetMapping("/download/{filename:.+}")
    public ResponseEntity<Resource> downloadFile(
            @PathVariable String filename,
            @RequestParam(required = false) String password) {

        try {
            String decodedFilename = URLDecoder.decode(filename, StandardCharsets.UTF_8);

            // 🔥 FETCH FROM DATABASE
            FileMetadata metadata = fileRepository.findByFileName(decodedFilename)
                    .orElseThrow(() -> new RuntimeException("File not found"));

            // 🔐 PASSWORD CHECK
            if (metadata.getPassword() != null && !metadata.getPassword().isEmpty()) {
                if (password == null || !metadata.getPassword().equals(password)) {
                    return ResponseEntity.status(403).body(null);
                }
            }

            Path filePath = Paths.get(System.getProperty("user.dir") + "/uploads/")
                    .resolve(decodedFilename)
                    .normalize();

            Resource resource = new UrlResource(filePath.toUri());

            if (!resource.exists()) {
                return ResponseEntity.notFound().build();
            }

            // 📊 INCREMENT DOWNLOAD COUNT
            metadata.setDownloadCount(metadata.getDownloadCount() + 1);
            fileRepository.save(metadata);

            // 🔥 ONE-TIME DELETE (DB BASED)
            if (metadata.isOneTime()) {

                File file = filePath.toFile();

                new Thread(() -> {
                    try {
                        Thread.sleep(2000);

                        file.delete();
                        fileRepository.delete(metadata);

                        System.out.println("Deleted after one-time download: " + decodedFilename);

                    } catch (Exception e) {
                        e.printStackTrace();
                    }
                }).start();
            }

            return ResponseEntity.ok()
                    .header("Content-Disposition", "attachment; filename=\"" + resource.getFilename() + "\"")
                    .body(resource);

        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }
    @GetMapping("/secure-download/{fileName}")
    public ResponseEntity<?> downloadFile2(
            @PathVariable String fileName,
            @RequestParam(required = false) String password) {

        try {
            // Check if file requires a password
            FileMetadata metadata = fileRepository.findByFileName(fileName)
                    .orElseThrow(() -> new RuntimeException("File not found"));

            if (metadata.getPassword() != null && !metadata.getPassword().isEmpty() &&
               (password == null || password.isEmpty())) {
                
                String html = "<!DOCTYPE html><html lang='en'><head><meta charset='UTF-8'><meta name='viewport' content='width=device-width, initial-scale=1.0'>" +
                    "<link rel='icon' type='image/svg+xml' href=\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke-linecap='round' stroke-linejoin='round'%3E%3Ccircle cx='18' cy='5' r='3' stroke='%233b82f6' stroke-width='2.5' fill='%23ffffff' /%3E%3Ccircle cx='6' cy='12' r='3' stroke='%238b5cf6' stroke-width='2.5' fill='%23ffffff' /%3E%3Ccircle cx='18' cy='19' r='3' stroke='%23ec4899' stroke-width='2.5' fill='%23ffffff' /%3E%3Cline x1='8.59' y1='13.51' x2='15.42' y2='17.49' stroke='%23cbd5e1' stroke-width='2' stroke-dasharray='6 4' /%3E%3Cline x1='15.41' y1='6.51' x2='8.59' y2='10.49' stroke='%23cbd5e1' stroke-width='2' stroke-dasharray='6 4' /%3E%3C/svg%3E\" />" +
                    "<title>GDrop - Secure Download</title><style>" +
                    "@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;800&display=swap');" +
                    "* { box-sizing: border-box; }" +
                    "body { background-color: #050505; background-image: radial-gradient(circle at 50% 0%, #1a103c 0%, #050505 70%); color: #f8fafc; font-family: 'Inter', sans-serif; display: flex; align-items: center; justify-content: center; height: 100vh; margin: 0; overflow: hidden; }" +
                    ".marquee-wrapper { position: absolute; top: 40%; left: -50%; width: 200%; transform: rotate(-10deg); z-index: 0; pointer-events: none; opacity: 0.04; white-space: nowrap; user-select: none; }" +
                    ".marquee { display: inline-block; font-size: 12vw; font-weight: 900; letter-spacing: 0.1em; text-transform: uppercase; animation: scroll 30s linear infinite; }" +
                    "@keyframes scroll { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }" +
                    ".container { position: relative; z-index: 1; width: 100%; max-width: 400px; padding: 2rem; display: flex; flex-direction: column; align-items: center; }" +
                    ".logo { font-size: 2.5rem; font-weight: 800; letter-spacing: -1px; margin-bottom: 0.5rem; background: linear-gradient(135deg, #a78bfa 0%, #3b82f6 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }" +
                    ".tagline { font-size: 0.9rem; color: #94a3b8; margin-bottom: 2.5rem; text-align: center; }" +
                    ".box { width: 100%; background: rgba(30, 41, 59, 0.5); backdrop-filter: blur(12px); border: 1px solid rgba(255, 255, 255, 0.1); padding: 2rem; border-radius: 16px; text-align: center; box-shadow: 0 20px 40px rgba(0,0,0,0.4); box-sizing: border-box; }" +
                    ".box h2 { margin-top: 0; font-size: 1.25rem; font-weight: 600; display: flex; align-items: center; justify-content: center; gap: 8px; }" +
                    ".box p { color: #cbd5e1; font-size: 0.9rem; margin-bottom: 1.5rem; }" +
                    "input { padding: 0.75rem 1rem; border-radius: 8px; border: 1px solid #475569; background: rgba(15, 23, 42, 0.8); color: white; margin-bottom: 1rem; width: 100%; box-sizing: border-box; font-size: 1rem; outline: none; transition: border-color 0.2s; }" +
                    "input:focus { border-color: #8b5cf6; box-shadow: 0 0 0 2px rgba(139, 92, 246, 0.2); }" +
                    "button { padding: 0.75rem 1rem; border-radius: 8px; border: none; background: linear-gradient(135deg, #8b5cf6 0%, #6366f1 100%); color: white; cursor: pointer; width: 100%; font-weight: 600; font-size: 1rem; transition: opacity 0.2s, transform 0.1s; }" +
                    "button:hover { opacity: 0.9; }" +
                    "button:active { transform: scale(0.98); }" +
                    "</style></head><body>" +
                    "<div class='marquee-wrapper'><div class='marquee'>PROTECTED • PROTECTED • PROTECTED • PROTECTED • PROTECTED • PROTECTED • PROTECTED • PROTECTED • PROTECTED • PROTECTED • </div></div>" +
                    "<div class='container'><div class='logo'>GDrop</div><div class='tagline'>The smarter way to share files.</div>" +
                    "<div class='box'><h2><svg width='20' height='20' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><rect x='3' y='11' width='18' height='11' rx='2' ry='2'></rect><path d='M7 11V7a5 5 0 0 1 10 0v4'></path></svg> Protected File</h2>" +
                    "<p>Enter the password to download</p>" +
                    "<form method='GET'>" +
                    "<input type='password' name='password' placeholder='Password' required />" +
                    "<button type='submit'>Download File</button>" +
                    "</form></div></div></body></html>";
                
                return ResponseEntity.status(org.springframework.http.HttpStatus.OK)
                        .contentType(org.springframework.http.MediaType.parseMediaType("text/html; charset=UTF-8"))
                        .body(html);
            }

            String url = fileService.getSecureDownloadUrl(fileName, password);
            return ResponseEntity.status(org.springframework.http.HttpStatus.FOUND)
                    .location(java.net.URI.create(url))
                    .build();

        } catch (Exception e) {
            String errorHtml = "<!DOCTYPE html><html lang='en'><head><meta charset='UTF-8'><meta name='viewport' content='width=device-width, initial-scale=1.0'>" +
                "<link rel='icon' type='image/svg+xml' href=\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke-linecap='round' stroke-linejoin='round'%3E%3Ccircle cx='18' cy='5' r='3' stroke='%233b82f6' stroke-width='2.5' fill='%23ffffff' /%3E%3Ccircle cx='6' cy='12' r='3' stroke='%238b5cf6' stroke-width='2.5' fill='%23ffffff' /%3E%3Ccircle cx='18' cy='19' r='3' stroke='%23ec4899' stroke-width='2.5' fill='%23ffffff' /%3E%3Cline x1='8.59' y1='13.51' x2='15.42' y2='17.49' stroke='%23cbd5e1' stroke-width='2' stroke-dasharray='6 4' /%3E%3Cline x1='15.41' y1='6.51' x2='8.59' y2='10.49' stroke='%23cbd5e1' stroke-width='2' stroke-dasharray='6 4' /%3E%3C/svg%3E\" />" +
                "<title>GDrop - Error</title><style>" +
                "@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;800&display=swap');" +
                "* { box-sizing: border-box; }" +
                "body { background-color: #050505; color: #f8fafc; font-family: 'Inter', sans-serif; display: flex; align-items: center; justify-content: center; height: 100vh; margin: 0; }" +
                ".container { width: 100%; max-width: 400px; padding: 2rem; display: flex; flex-direction: column; align-items: center; }" +
                ".logo { font-size: 2.5rem; font-weight: 800; letter-spacing: -1px; margin-bottom: 2.5rem; background: linear-gradient(135deg, #a78bfa 0%, #3b82f6 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }" +
                ".box { width: 100%; background: rgba(30, 41, 59, 0.5); border: 1px solid rgba(239, 68, 68, 0.3); padding: 2rem; border-radius: 16px; text-align: center; box-sizing: border-box; border-top: 4px solid #ef4444; }" +
                "h2 { margin-top: 0; font-size: 1.25rem; font-weight: 600; color: #ef4444; }" +
                "</style></head><body>" +
                "<div class='container'><div class='logo'>GDrop</div>" +
                "<div class='box'><h2>Access Denied</h2><p>" + e.getMessage() + "</p></div></div></body></html>";
            return ResponseEntity.status(org.springframework.http.HttpStatus.FORBIDDEN)
                    .contentType(org.springframework.http.MediaType.parseMediaType("text/html; charset=UTF-8"))
                    .body(errorHtml);
        }
    }
}