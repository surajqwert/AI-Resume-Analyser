package com.talentlens.backend.resume;

import com.talentlens.backend.ai.Analysis;
import com.talentlens.backend.ai.OpenAiClient;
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
public class AnalysisController {
    private final ResumeRepository resumes;
    private final JobRepository jobs;
    private final StorageService storage;
    private final TextExtractor extractor;
    private final OpenAiClient ai;
    private final ObjectMapper mapper;

    AnalysisController(ResumeRepository resumes, JobRepository jobs, StorageService storage,
                       TextExtractor extractor, OpenAiClient ai, ObjectMapper mapper) {
        this.resumes = resumes;
        this.jobs = jobs;
        this.storage = storage;
        this.extractor = extractor;
        this.ai = ai;
        this.mapper = mapper;
    }

    @PostMapping("/api/resumes/{id}/analyze")
    Map<String, Object> analyze(@AuthenticationPrincipal Jwt jwt, @PathVariable Long id)
            throws IOException {
        var notFound = new ResponseStatusException(HttpStatus.NOT_FOUND);
        Resume resume = resumes.findById(id).orElseThrow(() -> notFound);
        var job = jobs.findByIdAndOwnerId(resume.getJobId(), Long.valueOf(jwt.getSubject()))
            .orElseThrow(() -> notFound);

        String text = extractor.extract(storage.load(resume.getBlobName()), resume.getFileName());
        Analysis analysis = ai.analyse(job.getDescription(), text);
        int score = analysis.score(text);
        resume.complete(score, mapper.writeValueAsString(analysis));
        resumes.save(resume);
        return Map.of("score", score, "analysis", analysis);
    }
}
