package com.talentlens.backend.ai;

import java.util.List;

public record Analysis(List<String> skills, List<Requirement> requirements, String summary) {
    public record Requirement(String name, boolean mustHave, String status, String evidence) {}

    // Must-haves count double. Evidence not found in the resume scores nothing.
    public int score(String resume) {
        double got = 0, max = 0;
        String source = normalise(resume);
        for (Requirement r : requirements) {
            int weight = r.mustHave() ? 2 : 1;
            max += weight;
            if (r.evidence().isBlank() || !source.contains(normalise(r.evidence()))) continue;
            if (r.status().equals("MET")) got += weight;
            else if (r.status().equals("PARTIAL")) got += weight * 0.5;
        }
        return max == 0 ? 0 : (int) Math.round(100 * got / max);
    }

    private static String normalise(String s) {
        return s.toLowerCase().replaceAll("\\s+", " ").trim();
    }
}
