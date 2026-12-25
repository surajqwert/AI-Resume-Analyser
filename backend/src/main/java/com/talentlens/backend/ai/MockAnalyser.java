package com.talentlens.backend.ai;

import java.util.*;
import java.util.regex.Pattern;

// Free keyword matching for development. This is NOT AI.
final class MockAnalyser {
    private static final List<String> SKILLS = List.of("Java", "Spring Boot", "Spring Security",
        "MySQL", "Docker", "Git", "Maven", "JWT", "Azure", "React", "Python", "AWS");

    static Analysis analyse(String job, String resume) {
        List<String> found = new ArrayList<>();
        List<Analysis.Requirement> requirements = new ArrayList<>();
        for (String skill : SKILLS) {
            Pattern p = Pattern.compile("(?<![a-z])" + Pattern.quote(skill) + "(?![a-z])",
                Pattern.CASE_INSENSITIVE);
            String evidence = resume.lines().filter(l -> p.matcher(l).find())
                .findFirst().orElse("").strip();
            if (!evidence.isEmpty()) found.add(skill);
            if (p.matcher(job).find())
                requirements.add(new Analysis.Requirement(skill, true,
                    evidence.isEmpty() ? "MISSING" : "MET", evidence));
        }
        return new Analysis(found, requirements, "DEMO MODE: keyword matching, not AI.");
    }
}
