package com.example.collab.file.web;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

import java.util.Map;

@RestController
@RequestMapping(path = "/files", produces = MediaType.APPLICATION_JSON_VALUE)
public class FileController {

    @PostMapping("/presign-upload")
    public Mono<Map<String, String>> presignUpload(@RequestBody Map<String, Object> req) {
        return Mono.just(Map.of("url", "http://minio:9000/presigned", "object_key", "demo/key"));
    }

    @GetMapping("/{id}/presign-download")
    public Mono<Map<String, String>> presignDownload(@PathVariable("id") String id) {
        return Mono.just(Map.of("url", "http://minio:9000/download"));
    }

    @GetMapping
    public Flux<Map<String, Object>> list() {
        return Flux.empty();
    }
}


