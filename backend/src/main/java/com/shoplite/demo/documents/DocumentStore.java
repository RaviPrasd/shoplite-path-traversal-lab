package com.shoplite.demo.documents;

import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Component;
import java.io.File;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;

@Component
public class DocumentStore {
    private final Path sandboxRoot;
    public DocumentStore(@Value("${demo.document-root:/tmp/shoplite-demo-data}") String root) {
        this.sandboxRoot = Path.of(root).toAbsolutePath().normalize();
    }
    @PostConstruct public void seedDemoFiles() throws IOException {
        Path pub = sandboxRoot.resolve("invoices/public");
        Path priv = sandboxRoot.resolve("invoices/private");
        Files.createDirectories(pub); Files.createDirectories(priv);
        Files.writeString(pub.resolve("sample-invoice.pdf"), "SHOPLITE DEMO PUBLIC INVOICE\\nFixture only; not a real customer document.\\n", StandardCharsets.UTF_8);
        Files.writeString(priv.resolve("INV-2024-001.pdf"), "SHOPLITE DEMO PRIVATE INVOICE 001\\nOwned by alice. Dummy training data only.\\n", StandardCharsets.UTF_8);
        Files.writeString(priv.resolve("INV-2024-002.pdf"), "SHOPLITE DEMO PRIVATE INVOICE 002\\nOwned by bob. Dummy training data only.\\n", StandardCharsets.UTF_8);
        Files.writeString(priv.resolve("INV-2024-003.pdf"), "SHOPLITE DEMO PRIVATE INVOICE 003\\nOwned by alice. Dummy training data only.\\n", StandardCharsets.UTF_8);
        Files.writeString(sandboxRoot.resolve("application.properties"), "demo.notice=Seeded demo configuration fixture only\\n", StandardCharsets.UTF_8);
    }
    public String publicDir() { return sandboxRoot.resolve("invoices/public").toString() + File.separator; }
    public String privateDir() { return sandboxRoot.resolve("invoices/private").toString() + File.separator; }
    public ResponseEntity<byte[]> open(String baseDir, String fileName) throws IOException {
        File file = new File(baseDir + fileName);
        String resolved = file.getCanonicalPath();
        // Public-lab safety boundary: traversal may cross public/private fixture folders,
        // but it cannot escape the dedicated demo root into the Railway host filesystem.
        if (!Path.of(resolved).startsWith(sandboxRoot.toRealPath())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("outside demo sandbox".getBytes(StandardCharsets.UTF_8));
        }
        if (!file.isFile()) return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .header("X-Demo-Resolved-Path", resolved).contentType(MediaType.TEXT_PLAIN)
                .body("not found".getBytes(StandardCharsets.UTF_8));
        return ResponseEntity.ok().header("X-Demo-Resolved-Path", resolved)
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"demo-document.txt\"")
                .contentType(MediaType.TEXT_PLAIN).body(Files.readAllBytes(file.toPath()));
    }
}
