package com.shoplite.demo.documents;

import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.io.IOException;
import java.util.Map;

@RestController
public class DocumentController {
    private final DocumentStore store;
    public DocumentController(DocumentStore store) { this.store = store; }

    @GetMapping("/public/invoice")
    public ResponseEntity<byte[]> sampleInvoice(@RequestParam String file) throws IOException {
        return store.open(store.publicDir(), file);
    }
    @GetMapping("/account/invoice")
    public ResponseEntity<byte[]> myInvoice(@RequestParam String file) throws IOException {
        return store.open(store.privateDir(), file);
    }
    @PostMapping("/auth/login")
    public ResponseEntity<?> login(@RequestBody Map<String,String> body, HttpServletRequest request) {
        String user = body.getOrDefault("username", "");
        String pass = body.getOrDefault("password", "");
        // Fixed demo credentials; never use this authentication implementation in production.
        boolean valid = (user.equals("alice") && pass.equals("alice-demo")) || (user.equals("bob") && pass.equals("bob-demo"));
        if (!valid) return ResponseEntity.status(401).body(Map.of("error", "Use the published demo credentials"));
        request.getSession(true).setAttribute("demoUser", user);
        return ResponseEntity.ok(Map.of("message", "Logged in", "username", user));
    }
    @PostMapping("/auth/logout")
    public ResponseEntity<?> logout(HttpServletRequest request) {
        if (request.getSession(false) != null) request.getSession(false).invalidate();
        return ResponseEntity.ok(Map.of("message", "Logged out"));
    }
    @GetMapping("/health") public Map<String,String> health() { return Map.of("status", "ok", "lab", "ShopLite Path Traversal"); }
    @GetMapping("/demo-info") public Map<String,Object> info() {
        return Map.of("accounts", Map.of("alice", "alice-demo", "bob", "bob-demo"),
                "fixtures", new String[]{"sample-invoice.pdf", "INV-2024-001.pdf", "INV-2024-002.pdf", "INV-2024-003.pdf"},
                "safety", "Filesystem reads are confined to seeded demo fixtures.");
    }
}
