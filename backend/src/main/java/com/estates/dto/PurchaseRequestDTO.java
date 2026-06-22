package com.estates.dto;

import com.estates.model.PurchaseRequest;
import lombok.*;
import java.time.LocalDateTime;

public class PurchaseRequestDTO {

    @Data @NoArgsConstructor @AllArgsConstructor
    public static class CreateRequest {
        private Long propertyId;
        private String buyerName;
        private String buyerEmail;
        private String buyerPhone;
        private String moveInDate;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class Response {
        private Long id;
        private Long propertyId;
        private String propertyTitle;
        private String propertyAddress;
        private String buyerName;
        private String buyerEmail;
        private String buyerPhone;
        private String moveInDate;
        private String status;
        private String referenceCode;
        private LocalDateTime createdAt;
    }

    // Sent via WebSocket to owner when new request arrives
    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class Notification {
        private String type;        // "PURCHASE_REQUEST"
        private String message;
        private Response request;
    }
}
