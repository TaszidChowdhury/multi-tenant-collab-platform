package com.example.collab.chat.web;

import java.time.Instant;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Simple in-memory store for channels and messages to enable multi-user demo.
 * Not for production use. Replace with Postgres/Redis in real implementation.
 */
public final class ChatStore {
    public static final String ROLE_ADMIN = "ADMIN";
    public static final String ROLE_OWNER = "OWNER";

    static class Channel {
        String id;
        String name;
        boolean isPrivate;
        Instant createdAt;
    }

    private static final Map<String, Channel> channels = new ConcurrentHashMap<>();
    private static final Map<String, List<Map<String, Object>>> channelIdToMessages = new ConcurrentHashMap<>();

    static {
        ensureDefaultChannel();
    }

    private static void ensureDefaultChannel() {
        if (channels.isEmpty()) {
            createChannel("general", false);
        }
    }

    public static Collection<Map<String, Object>> listChannels() {
        ensureDefaultChannel();
        List<Map<String, Object>> out = new ArrayList<>();
        for (Channel c : channels.values()) {
            out.add(Map.of(
                    "id", c.id,
                    "name", "#" + c.name,
                    "is_private", c.isPrivate,
                    "created_at", c.createdAt
            ));
        }
        // stable order
        out.sort(Comparator.comparing(m -> (String)m.get("name")));
        return out;
    }

    public static Map<String, Object> createChannel(String name, boolean isPrivate) {
        Channel c = new Channel();
        c.id = UUID.randomUUID().toString();
        c.name = name.startsWith("#") ? name.substring(1) : name;
        c.isPrivate = isPrivate;
        c.createdAt = Instant.now();
        channels.put(c.id, c);
        channelIdToMessages.put(c.id, new ArrayList<>());
        return Map.of(
                "id", c.id,
                "name", "#" + c.name,
                "is_private", c.isPrivate,
                "created_at", c.createdAt
        );
    }

    public static List<Map<String, Object>> listMessages(String channelId) {
        channelIdToMessages.putIfAbsent(channelId, new ArrayList<>());
        return channelIdToMessages.get(channelId);
    }

    public static Map<String, Object> addMessage(String channelId, String body, String userId) {
        Map<String, Object> msg = new LinkedHashMap<>();
        msg.put("id", UUID.randomUUID().toString());
        msg.put("channel_id", channelId);
        msg.put("user_id", userId);
        msg.put("body", body);
        msg.put("created_at", Instant.now());
        channelIdToMessages.computeIfAbsent(channelId, k -> new ArrayList<>()).add(msg);
        return msg;
    }
}


