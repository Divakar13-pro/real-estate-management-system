package com.estates.dto;

import com.estates.model.Property;
import jakarta.validation.constraints.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public class PropertyDTO {

    @Data
    public static class CreateRequest {
        @NotBlank(message = "Title is required")
        private String title;

        private String description;

        @NotNull(message = "Property type is required")
        private Property.PropertyType type;

        @NotNull(message = "Price is required")
        @DecimalMin(value = "0.0", inclusive = false)
        private BigDecimal price;

        @NotBlank(message = "Address is required")
        private String address;

        private Integer areaSqft;
        private Integer bedrooms;
        private Integer bathrooms;
    }

    @Data @Builder @AllArgsConstructor @NoArgsConstructor
    public static class Response {
        private Long id;
        private String title;
        private String description;
        private String type;
        private BigDecimal price;
        private String address;
        private Double latitude;
        private Double longitude;
        private Integer areaSqft;
        private Integer bedrooms;
        private Integer bathrooms;
        private String status;
        private String ownerName;
        private Long ownerId;
        private List<String> imageUrls;
        private LocalDateTime createdAt;
        private LocalDateTime updatedAt;
    }
}
