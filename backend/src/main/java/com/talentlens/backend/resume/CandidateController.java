package com.talentlens.backend.resume;
import com.talentlens.backend.ai.OpenAiClient;
import com.talentlens.backend.job.JobRepository;
import com.talentlens.backend.storage.StorageService;
import java.io.IOException;
import java.util.*;
import java.util.stream.Collectors;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

@RestController
public class CandidateController {
    record JobView(Long id, String title, String description, String status,
                   Integer score, JsonNode analysis) {}
    record Decision(String status) {}

    private final ResumeRepository resumes;
    private final JobRepository jobs;
    private final StorageService storage;
    private final TextExtractor extractor;
    private final OpenAiClient ai;
    private final ObjectMapper mapper;

    CandidateController(ResumeRepository resumes, JobRepository jobs, StorageService storage,
                        TextExtractor extractor, OpenAiClient ai, ObjectMapper mapper) {
        this.resumes = resumes; this.jobs = jobs; this.storage = storage;
        this.extractor = extractor; this.ai = ai; this.mapper = mapper;
    }

    @GetMapping("/api/candidate/jobs")
    List<JobView> openJobs(@AuthenticationPrincipal Jwt jwt) {
        var mine = resumes.findByCandidateId(Long.valueOf(jwt.getSubject())).stream()
            .collect(Collectors.toMap(Resume::getJobId, r -> r));
        return jobs.findAll().stream().map(j -> {
            Resume r = mine.get(j.getId());
            return new JobView(j.getId(), j.getTitle(), j.getDescription(),
                r == null ? null : r.getStatus(), r == null ? null : r.getScore(),
                r == null || r.getAnalysisJson() == null ? null : mapper.readTree(r.getAnalysisJson()));
        }).toList();
    }

    @PostMapping("/api/candidate/jobs/{jobId}/apply")
    @ResponseStatus(HttpStatus.CREATED)
    void apply(@AuthenticationPrincipal Jwt jwt, @PathVariable Long jobId,
               @RequestParam("file") MultipartFile file) throws IOException {
        Long userId = Long.valueOf(jwt.getSubject());
        var job = jobs.findById(jobId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        if (resumes.existsByJobIdAndCandidateId(jobId, userId))
            throw new ResponseStatusException(HttpStatus.CONFLICT);
        byte[] data = file.getBytes();
        String name = String.valueOf(file.getOriginalFilename());
        String text = extractor.extract(data, name);
        String blob = UUID.randomUUID().toString();
        Resume r = new Resume(jobId, name, blob, "NEEDS_REVIEW");
        r.appliedBy(userId);
        if (text.length() >= 100) {
            var analysis = ai.analyse(job.getDescription(), text);
            r.complete(analysis.score(text), mapper.writeValueAsString(analysis));
        }
        storage.save(blob, data);
        resumes.save(r);
    }

    @PutMapping("/api/resumes/{id}/status")
    void decide(@AuthenticationPrincipal Jwt jwt, @PathVariable Long id, @RequestBody Decision d) {
        if (!"SHORTLISTED".equals(d.status()) && !"REJECTED".equals(d.status()))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        var notFound = new ResponseStatusException(HttpStatus.NOT_FOUND);
        Resume r = resumes.findById(id).orElseThrow(() -> notFound);
        jobs.findByIdAndOwnerId(r.getJobId(), Long.valueOf(jwt.getSubject()))
            .orElseThrow(() -> notFound);
        r.decide(d.status());
        resumes.save(r);
    }
}
