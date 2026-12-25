package com.talentlens.backend.resume;

import java.io.ByteArrayInputStream;
import java.util.Set;
import org.apache.tika.Tika;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;

@Component
public class TextExtractor {
    private static final Set<String> ALLOWED = Set.of("application/pdf",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
    private final Tika tika = new Tika();

    public String extract(byte[] data, String fileName) {
        if (!ALLOWED.contains(tika.detect(data, fileName)))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Only PDF or DOCX");
        try {
            return redact(tika.parseToString(new ByteArrayInputStream(data)));
        } catch (Exception e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Could not read file");
        }
    }

    // Best effort: drops the first line (usually the name), emails, links and phone numbers
    private String redact(String text) {
        return text.strip()
            .replaceFirst("^[^\\n]*", "[REDACTED]")
            .replaceAll("[\\w.+-]+@[\\w-]+(\\.[\\w-]+)+", "[REDACTED]")
            .replaceAll("(?i)(https?://|www\\.|linkedin\\.com|github\\.com)\\S*", "[REDACTED]")
            .replaceAll("(?<!\\d)(\\+?\\d{1,3}[ -]?)?(\\d{10}|\\d{5}[ -]\\d{5}|\\(?\\d{3}\\)?[ -]\\d{3}[ -]\\d{4})(?!\\d)", "[REDACTED]");
    }
}
