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
        return Flux.fromIterable(ChatStore.listMessages(channelId));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Mono<Map<String, Object>> post(@PathVariable("id") String channelId, @RequestBody Map<String, Object> body, @RequestHeader(value = "X-User-Id", required = false) String userId) {
        String text = String.valueOf(body.getOrDefault("body", ""));
        String uid = userId != null ? userId : "00000000-0000-0000-0000-000000000000";
        return Mono.just(ChatStore.addMessage(channelId, text, uid));
    }
}


