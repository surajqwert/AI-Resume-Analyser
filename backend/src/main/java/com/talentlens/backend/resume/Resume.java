package com.talentlens.backend.resume;
import jakarta.persistence.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

@Entity @Table(name = "resumes")
public class Resume {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    private Long jobId;
    private Long candidateId;
    private String fileName;
    private String blobName;
    private String status;
    private Integer score;
    @JdbcTypeCode(SqlTypes.JSON) private String analysisJson;
    protected Resume() {}
    public Resume(Long jobId, String fileName, String blobName, String status) {
        this.jobId = jobId; this.fileName = fileName; this.blobName = blobName; this.status = status;
    }
    public Long getId() { return id; }
    public Long getJobId() { return jobId; }
    public String getFileName() { return fileName; }
    public String getStatus() { return status; }
    public Integer getScore() { return score; }
    @com.fasterxml.jackson.annotation.JsonIgnore public String getBlobName() { return blobName; }
    @com.fasterxml.jackson.annotation.JsonIgnore public String getAnalysisJson() { return analysisJson; }
    public void appliedBy(Long userId) { this.candidateId = userId; }
    public void decide(String status) { this.status = status; }
    public void complete(int score, String json) {
        this.score = score; this.analysisJson = json; this.status = "DONE";
    }
}
