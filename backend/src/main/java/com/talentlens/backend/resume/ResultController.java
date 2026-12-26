package com.talentlens.backend.resume;

import com.talentlens.backend.ai.Analysis;
import com.talentlens.backend.job.JobRepository;
import com.talentlens.backend.storage.StorageService;
import java.io.IOException;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import tools.jackson.databind.ObjectMapper;

@RestController
@RequestMapping("/api/resumes/{id}")
public class ResultController {
    private final ResumeRepository resumes;
    private final JobRepository jobs;
    private final StorageService storage;
    private final ObjectMapper mapper;

    ResultController(ResumeRepository resumes, JobRepository jobs,
                     StorageService storage, ObjectMapper mapper) {
        this.resumes = resumes;
        this.jobs = jobs;
        this.storage = storage;
        this.mapper = mapper;
    }

    @GetMapping
    Map<String, Object> get(@AuthenticationPrincipal Jwt jwt, @PathVariable Long id) {
        Resume r = find(jwt, id);
        if (r.getAnalysisJson() == null)
            throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        return Map.of("score", r.getScore(),
            "analysis", mapper.readValue(r.getAnalysisJson(), Analysis.class));
    }

    @DeleteMapping
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void delete(@AuthenticationPrincipal Jwt jwt, @PathVariable Long id) throws IOException {
        Resume r = find(jwt, id);
        storage.delete(r.getBlobName());
        resumes.delete(r);
    }

    private Resume find(Jwt jwt, Long id) {
        var notFound = new ResponseStatusException(HttpStatus.NOT_FOUND);
        Resume r = resumes.findById(id).orElseThrow(() -> notFound);
        jobs.findByIdAndOwnerId(r.getJobId(), Long.valueOf(jwt.getSubject()))
            .orElseThrow(() -> notFound);
        return r;
    }
}
