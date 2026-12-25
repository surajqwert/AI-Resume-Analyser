package com.talentlens.backend.resume;

import com.talentlens.backend.job.JobRepository;
import com.talentlens.backend.storage.StorageService;
import java.io.IOException;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/jobs/{jobId}/resumes")
public class ResumeController {
    private final ResumeRepository resumes;
    private final JobRepository jobs;
    private final StorageService storage;
    private final TextExtractor extractor;

    ResumeController(ResumeRepository resumes, JobRepository jobs,
                     StorageService storage, TextExtractor extractor) {
        this.resumes = resumes;
        this.jobs = jobs;
        this.storage = storage;
        this.extractor = extractor;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    Resume upload(@AuthenticationPrincipal Jwt jwt, @PathVariable Long jobId,
                  @RequestParam("file") MultipartFile file) throws IOException {
        checkOwner(jwt, jobId);
        byte[] data = file.getBytes();
        String name = String.valueOf(file.getOriginalFilename());
        String text = extractor.extract(data, name);
        String blob = UUID.randomUUID().toString();
        storage.save(blob, data);
        String status = text.length() < 100 ? "NEEDS_REVIEW" : "UPLOADED";
        return resumes.save(new Resume(jobId, name, blob, status));
    }

    @GetMapping
    List<Resume> list(@AuthenticationPrincipal Jwt jwt, @PathVariable Long jobId) {
        checkOwner(jwt, jobId);
        return resumes.findByJobIdOrderByScoreDesc(jobId);
    }

    private void checkOwner(Jwt jwt, Long jobId) {
        jobs.findByIdAndOwnerId(jobId, Long.valueOf(jwt.getSubject()))
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    }
}
