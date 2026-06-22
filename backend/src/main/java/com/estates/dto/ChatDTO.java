package com.estates.dto;

import lombok.*;
import java.time.LocalDateTime;

public class ChatDTO {

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class MessagePayload {
        private String roomId;
        private String senderEmail;
        private String senderName;
        private String senderRole;
        private String content;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class MessageResponse {
        private Long id;
        private String roomId;
        private String senderEmail;
        private String senderName;
        private String senderRole;
        private String content;
        private LocalDateTime sentAt;
    }
}
