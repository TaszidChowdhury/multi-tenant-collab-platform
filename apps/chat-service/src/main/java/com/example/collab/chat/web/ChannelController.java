package com.example.collab.chat.web;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

import java.time.Instant;
import java.util.Map;

@RestController
@RequestMapping(path = "/channels", produces = MediaType.APPLICATION_JSON_VALUE)
public class ChannelController {

    @GetMapping
    public Flux<Map<String, Object>> list() {
        return Flux.just(
                Map.of("id", "00000000-0000-0000-0000-000000000001", "name", "#general", "created_at", Instant.now())
        );
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Mono<Map<String, Object>> create(@RequestBody Map<String, Object> body) {
        return Mono.just(Map.of("id", "00000000-0000-0000-0000-000000000002", "name", body.get("name")));
    }
}


