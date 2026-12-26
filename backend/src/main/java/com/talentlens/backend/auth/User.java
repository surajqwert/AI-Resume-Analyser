package com.talentlens.backend.auth;
import jakarta.persistence.*;

@Entity @Table(name = "users")
public class User {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    private String email;
    private String passwordHash;
    private String role;
    protected User() {}
    public User(String email, String passwordHash, String role) {
        this.email = email; this.passwordHash = passwordHash; this.role = role;
    }
    public Long getId() { return id; }
    public String getPasswordHash() { return passwordHash; }
    public String getRole() { return role; }
}
