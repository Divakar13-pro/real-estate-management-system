package com.estates.controller;

import com.estates.dto.PurchaseRequestDTO;
import com.estates.model.Property;
import com.estates.model.PurchaseRequest;
import com.estates.repository.PropertyRepository;
import com.estates.repository.PurchaseRequestRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/purchase")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:3000")
public class PurchaseController {

    private final PurchaseRequestRepository purchaseRepo;
    private final PropertyRepository propertyRepo;
    private final SimpMessagingTemplate messagingTemplate;

    // User submits purchase request
    @PostMapping("/request")
    public ResponseEntity<PurchaseRequestDTO.Response> createRequest(
            @RequestBody PurchaseRequestDTO.CreateRequest req) {

        Property property = propertyRepo.findById(req.getPropertyId())
            .orElseThrow(() -> new RuntimeException("Property not found"));

        String refCode = "EST-" + UUID.randomUUID().toString().toUpperCase().replace("-","").substring(0,6);

        PurchaseRequest saved = purchaseRepo.save(PurchaseRequest.builder()
            .property(property)
            .buyerName(req.getBuyerName())
            .buyerEmail(req.getBuyerEmail())
            .buyerPhone(req.getBuyerPhone())
            .moveInDate(req.getMoveInDate())
            .referenceCode(refCode)
            .status(PurchaseRequest.RequestStatus.PENDING)
            .build());

        PurchaseRequestDTO.Response response = toResponse(saved);

        // Send real-time notification to owner via WebSocket
        // Owner subscribes to /topic/owner/{ownerId}/notifications
        Long ownerId = property.getOwner().getId();
        messagingTemplate.convertAndSend(
            "/topic/owner/" + ownerId + "/notifications",
            PurchaseRequestDTO.Notification.builder()
                .type("PURCHASE_REQUEST")
                .message(req.getBuyerName() + " wants to purchase \"" + property.getTitle() + "\"")
                .request(response)
                .build()
        );

        return ResponseEntity.ok(response);
    }

    // Owner gets all purchase requests for their properties
    @GetMapping("/owner/{ownerId}")
    public ResponseEntity<List<PurchaseRequestDTO.Response>> getOwnerRequests(
            @PathVariable Long ownerId) {
        List<PurchaseRequestDTO.Response> list = purchaseRepo
            .findByPropertyOwnerIdOrderByCreatedAtDesc(ownerId)
            .stream().map(this::toResponse)
            .collect(Collectors.toList());
        return ResponseEntity.ok(list);
    }

    // Owner updates status (CONTACTED / APPROVED / REJECTED)
    @PutMapping("/{id}/status")
    public ResponseEntity<PurchaseRequestDTO.Response> updateStatus(
            @PathVariable Long id,
            @RequestParam String status) {
        PurchaseRequest req = purchaseRepo.findById(id)
            .orElseThrow(() -> new RuntimeException("Request not found"));
        req.setStatus(PurchaseRequest.RequestStatus.valueOf(status));
        return ResponseEntity.ok(toResponse(purchaseRepo.save(req)));
    }

    private PurchaseRequestDTO.Response toResponse(PurchaseRequest r) {
        return PurchaseRequestDTO.Response.builder()
            .id(r.getId())
            .propertyId(r.getProperty().getId())
            .propertyTitle(r.getProperty().getTitle())
            .propertyAddress(r.getProperty().getAddress())
            .buyerName(r.getBuyerName())
            .buyerEmail(r.getBuyerEmail())
            .buyerPhone(r.getBuyerPhone())
            .moveInDate(r.getMoveInDate())
            .status(r.getStatus().name())
            .referenceCode(r.getReferenceCode())
            .createdAt(r.getCreatedAt())
            .build();
    }
}
