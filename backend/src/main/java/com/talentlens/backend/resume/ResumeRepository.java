package com.talentlens.backend.resume;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ResumeRepository extends JpaRepository<Resume, Long> {
    List<Resume> findByJobIdOrderByScoreDesc(Long jobId);
}
