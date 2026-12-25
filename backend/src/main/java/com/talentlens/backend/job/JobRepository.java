package com.talentlens.backend.job;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface JobRepository extends JpaRepository<Job, Long> {
    List<Job> findByOwnerIdOrderByIdDesc(Long ownerId);
    Optional<Job> findByIdAndOwnerId(Long id, Long ownerId);
}
