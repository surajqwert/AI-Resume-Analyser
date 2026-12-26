ALTER TABLE users ADD COLUMN role VARCHAR(20) NOT NULL DEFAULT 'RECRUITER';
ALTER TABLE resumes ADD COLUMN candidate_id BIGINT NULL;
ALTER TABLE resumes ADD UNIQUE KEY one_application (job_id, candidate_id);
