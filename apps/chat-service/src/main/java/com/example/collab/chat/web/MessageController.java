package com.example.collab.chat.web;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

import java.time.Instant;
import java.util.Map;

@RestController
@RequestMapping(path = "/channels/{id}/messages", produces = MediaType.APPLICATION_JSON_VALUE)
public class MessageController {

    @GetMapping
    public Flux<Map<String, Object>> list(@PathVariable("id") String channelId, @RequestParam(value = "limit", required = false) Integer limit) {
        return Flux.just(Map.of(
                "id", "00000000-0000-0000-0000-000000000010",
                "channel_id", channelId,
                "user_id", "00000000-0000-0000-0000-000000000000",
                "body", "Hello",
                "created_at", Instant.now()
        ));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Mono<Map<String, Object>> post(@PathVariable("id") String channelId, @RequestBody Map<String, Object> body) {
        return Mono.just(Map.of(
                "id", "00000000-0000-0000-0000-000000000011",
                "channel_id", channelId,
                "body", body.get("body")
        ));
    }
}


