package com.estates.controller;

import com.estates.dto.ChatDTO;
import com.estates.model.ChatMessage;
import com.estates.repository.ChatMessageRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@Controller
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:3000")
public class ChatController {

    private final SimpMessagingTemplate messagingTemplate;
    private final ChatMessageRepository chatRepo;

    // Called when client sends to /app/chat.send
    @MessageMapping("/chat.send")
    public void sendMessage(@Payload ChatDTO.MessagePayload payload) {
        // Persist to DB
        ChatMessage saved = chatRepo.save(ChatMessage.builder()
            .roomId(payload.getRoomId())
            .senderEmail(payload.getSenderEmail())
            .senderName(payload.getSenderName())
            .senderRole(payload.getSenderRole())
            .content(payload.getContent())
            .build());

        ChatDTO.MessageResponse response = toResponse(saved);

        // Broadcast to everyone subscribed to this room
        messagingTemplate.convertAndSend(
            "/topic/chat/" + payload.getRoomId(),
            response
        );
    }

    // REST: get chat history for a room
    @GetMapping("/api/chat/{roomId}/history")
    @ResponseBody
    public ResponseEntity<List<ChatDTO.MessageResponse>> getHistory(@PathVariable String roomId) {
        List<ChatDTO.MessageResponse> messages = chatRepo
            .findByRoomIdOrderBySentAtAsc(roomId)
            .stream().map(this::toResponse)
            .collect(Collectors.toList());
        return ResponseEntity.ok(messages);
    }

    private ChatDTO.MessageResponse toResponse(ChatMessage m) {
        return ChatDTO.MessageResponse.builder()
            .id(m.getId())
            .roomId(m.getRoomId())
            .senderEmail(m.getSenderEmail())
            .senderName(m.getSenderName())
            .senderRole(m.getSenderRole())
            .content(m.getContent())
            .sentAt(m.getSentAt())
            .build();
    }
}
