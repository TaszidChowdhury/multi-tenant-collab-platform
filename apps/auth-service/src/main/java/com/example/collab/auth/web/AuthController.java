package com.example.collab.auth.web;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import reactor.core.publisher.Mono;

import java.util.Map;

@RestController
@RequestMapping(path = "/auth", produces = MediaType.APPLICATION_JSON_VALUE)
public class AuthController {

    public record RegisterRequest(String email, String password) {}
    public record LoginRequest(String email, String password) {}
    public record TokenResponse(String access_token, String refresh_token) {}

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public Mono<Void> register(@RequestBody RegisterRequest req) {
        // TODO implement persistence; placeholder no-op
        return Mono.empty();
    }

    @PostMapping("/login")
    public Mono<TokenResponse> login(@RequestBody LoginRequest req, @RequestHeader(value = "X-Tenant-Id", required = false) String tenantId) {
        // TODO implement auth, return signed JWT. Placeholder tokens for now
        return Mono.just(new TokenResponse("dummy-access-token", "dummy-refresh-token"));
    }

    @PostMapping("/tenants")
    @ResponseStatus(HttpStatus.CREATED)
    public Mono<Map<String, String>> createTenant(@RequestBody Map<String, String> body) {
        // TODO implement create tenant + call provision function
        return Mono.just(Map.of("status", "created"));
    }

    @PostMapping("/tenants/{id}/invite")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public Mono<Void> invite(@PathVariable("id") String id, @RequestBody Map<String, String> body) {
        // TODO implement invite logic
        return Mono.empty();
    }

    @GetMapping("/me")
    public Mono<Map<String, Object>> me() {
        // TODO resolve user from JWT subject and list memberships
        return Mono.just(Map.of("id", "00000000-0000-0000-0000-000000000000", "email", "demo@example.com", "memberships", java.util.List.of()));
    }
}


