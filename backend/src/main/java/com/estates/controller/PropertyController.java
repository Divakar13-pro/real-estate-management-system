package com.estates.controller;

import com.estates.dto.PropertyDTO;
import com.estates.service.PropertyService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:3000")
public class PropertyController {

    private final PropertyService propertyService;

    // ── Public ─────────────────────────────────────
    @GetMapping("/properties")
    public ResponseEntity<List<PropertyDTO.Response>> getAllProperties() {
        return ResponseEntity.ok(propertyService.getAllProperties());
    }

    @GetMapping("/properties/{id}")
    public ResponseEntity<PropertyDTO.Response> getProperty(@PathVariable Long id) {
        return ResponseEntity.ok(propertyService.getPropertyById(id));
    }

    // ── Owner ──────────────────────────────────────
    @GetMapping("/owner/properties")
    @PreAuthorize("hasAnyRole('OWNER','ADMIN')")
    public ResponseEntity<List<PropertyDTO.Response>> getMyProperties(Principal principal) {
        // fetch owner id from email then get properties
        return ResponseEntity.ok(propertyService.getPropertiesByOwnerEmail(principal.getName()));
    }

    @PostMapping("/owner/properties")
    @PreAuthorize("hasAnyRole('OWNER','ADMIN')")
    public ResponseEntity<PropertyDTO.Response> createProperty(
            @Valid @RequestBody PropertyDTO.CreateRequest request,
            Principal principal) {
        return ResponseEntity.ok(propertyService.createProperty(request, principal.getName()));
    }

    @PutMapping("/owner/properties/{id}")
    @PreAuthorize("hasAnyRole('OWNER','ADMIN')")
    public ResponseEntity<PropertyDTO.Response> updateProperty(
            @PathVariable Long id,
            @Valid @RequestBody PropertyDTO.CreateRequest request,
            Principal principal) {
        return ResponseEntity.ok(propertyService.updateProperty(id, request, principal.getName()));
    }

    @DeleteMapping("/owner/properties/{id}")
    @PreAuthorize("hasAnyRole('OWNER','ADMIN')")
    public ResponseEntity<Void> deleteProperty(
            @PathVariable Long id,
            Principal principal) {
        propertyService.deleteProperty(id, principal.getName());
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/owner/properties/{id}/images")
    @PreAuthorize("hasAnyRole('OWNER','ADMIN')")
    public ResponseEntity<PropertyDTO.Response> uploadImages(
            @PathVariable Long id,
            @RequestParam("files") MultipartFile[] files,
            Principal principal) throws IOException {
        return ResponseEntity.ok(propertyService.uploadImages(id, files, principal.getName()));
    }
}
