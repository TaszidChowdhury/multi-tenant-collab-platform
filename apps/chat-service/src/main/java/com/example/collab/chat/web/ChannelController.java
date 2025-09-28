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
        return Flux.fromIterable(ChatStore.listChannels());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Mono<Map<String, Object>> create(@RequestBody Map<String, Object> body, @RequestHeader(value = "X-User-Role", required = false) String role) {
        // Admin/Owner only in demo
        if (role == null || !(role.equalsIgnoreCase(ChatStore.ROLE_ADMIN) || role.equalsIgnoreCase(ChatStore.ROLE_OWNER))) {
            return Mono.error(new IllegalStateException("Only admins can create channels in this demo"));
        }
        String name = String.valueOf(body.getOrDefault("name", "new"));
        boolean isPrivate = Boolean.parseBoolean(String.valueOf(body.getOrDefault("is_private", false)));
        return Mono.just(ChatStore.createChannel(name, isPrivate));
    }
}


