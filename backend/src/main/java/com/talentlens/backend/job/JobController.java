package com.talentlens.backend.job;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/jobs")
public class JobController {

    record JobRequest(@NotBlank @Size(max = 150) String title,
                      @NotBlank @Size(max = 10000) String description) {}

    private final JobRepository jobs;

    JobController(JobRepository jobs) { this.jobs = jobs; }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    Job create(@AuthenticationPrincipal Jwt jwt, @Valid @RequestBody JobRequest r) {
        return jobs.save(new Job(userId(jwt), r.title(), r.description()));
    }

    @GetMapping
    List<Job> list(@AuthenticationPrincipal Jwt jwt) {
        return jobs.findByOwnerIdOrderByIdDesc(userId(jwt));
    }

    @GetMapping("/{id}")
    Job get(@AuthenticationPrincipal Jwt jwt, @PathVariable Long id) {
        return find(jwt, id);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void delete(@AuthenticationPrincipal Jwt jwt, @PathVariable Long id) {
        jobs.delete(find(jwt, id));
    }

    private Job find(Jwt jwt, Long id) {
        return jobs.findByIdAndOwnerId(id, userId(jwt))
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    }

    private Long userId(Jwt jwt) { return Long.valueOf(jwt.getSubject()); }
}
