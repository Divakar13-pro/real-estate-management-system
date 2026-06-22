package com.estates.service;

import com.estates.dto.PropertyDTO;
import com.estates.model.Property;
import com.estates.model.PropertyImage;
import com.estates.model.User;
import com.estates.repository.PropertyRepository;
import com.estates.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.*;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PropertyService {

    private final PropertyRepository propertyRepository;
    private final UserRepository userRepository;
    private final GoogleMapsService googleMapsService;

    @Value("${file.upload-dir}")
    private String uploadDir;

    // ── Get All ────────────────────────────────────
    public List<PropertyDTO.Response> getAllProperties() {
        return propertyRepository.findAll()
            .stream().map(this::toResponse).collect(Collectors.toList());
    }

    // ── Get By ID ──────────────────────────────────
    public PropertyDTO.Response getPropertyById(Long id) {
        Property p = propertyRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Property not found"));
        return toResponse(p);
    }

    // ── Get By Owner ID ────────────────────────────
    public List<PropertyDTO.Response> getPropertiesByOwner(Long ownerId) {
        return propertyRepository.findByOwnerId(ownerId)
            .stream().map(this::toResponse).collect(Collectors.toList());
    }

    // ── Get By Owner Email ─────────────────────────
    public List<PropertyDTO.Response> getPropertiesByOwnerEmail(String email) {
        User owner = userRepository.findByEmail(email)
            .orElseThrow(() -> new RuntimeException("Owner not found"));
        return propertyRepository.findByOwnerId(owner.getId())
            .stream().map(this::toResponse).collect(Collectors.toList());
    }

    // ── Create ─────────────────────────────────────
    public PropertyDTO.Response createProperty(PropertyDTO.CreateRequest req, String ownerEmail) {
        User owner = userRepository.findByEmail(ownerEmail)
            .orElseThrow(() -> new RuntimeException("Owner not found"));

        // Geocode address via Google Maps
        double[] coords = googleMapsService.geocodeAddress(req.getAddress());

        Property property = Property.builder()
            .owner(owner)
            .title(req.getTitle())
            .description(req.getDescription())
            .type(req.getType())
            .price(req.getPrice())
            .address(req.getAddress())
            .latitude(coords[0])
            .longitude(coords[1])
            .areaSqft(req.getAreaSqft())
            .bedrooms(req.getBedrooms())
            .bathrooms(req.getBathrooms())
            .status(Property.PropertyStatus.AVAILABLE)
            .build();

        return toResponse(propertyRepository.save(property));
    }

    // ── Update ─────────────────────────────────────
    public PropertyDTO.Response updateProperty(Long id, PropertyDTO.CreateRequest req, String ownerEmail) {
        Property property = propertyRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Property not found"));

        // Only owner or admin can update
        if (!property.getOwner().getEmail().equals(ownerEmail) &&
            !userRepository.findByEmail(ownerEmail).map(u -> u.getRole() == User.Role.ADMIN).orElse(false)) {
            throw new RuntimeException("Unauthorized");
        }

        double[] coords = googleMapsService.geocodeAddress(req.getAddress());

        property.setTitle(req.getTitle());
        property.setDescription(req.getDescription());
        property.setType(req.getType());
        property.setPrice(req.getPrice());
        property.setAddress(req.getAddress());
        property.setLatitude(coords[0]);
        property.setLongitude(coords[1]);
        property.setAreaSqft(req.getAreaSqft());
        property.setBedrooms(req.getBedrooms());
        property.setBathrooms(req.getBathrooms());

        return toResponse(propertyRepository.save(property));
    }

    // ── Delete ─────────────────────────────────────
    public void deleteProperty(Long id, String requesterEmail) {
        Property property = propertyRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Property not found"));

        boolean isAdmin = userRepository.findByEmail(requesterEmail)
            .map(u -> u.getRole() == User.Role.ADMIN).orElse(false);
        boolean isOwner = property.getOwner().getEmail().equals(requesterEmail);

        if (!isAdmin && !isOwner) throw new RuntimeException("Unauthorized");
        propertyRepository.delete(property);
    }

    // ── Upload Images ──────────────────────────────
    public PropertyDTO.Response uploadImages(Long propertyId, MultipartFile[] files, String ownerEmail) throws IOException {
        Property property = propertyRepository.findById(propertyId)
            .orElseThrow(() -> new RuntimeException("Property not found"));

        if (!property.getOwner().getEmail().equals(ownerEmail)) throw new RuntimeException("Unauthorized");

        Path uploadPath = Paths.get(uploadDir);
        if (!Files.exists(uploadPath)) Files.createDirectories(uploadPath);

        boolean firstImage = property.getImages() == null || property.getImages().isEmpty();

        for (MultipartFile file : files) {
            String filename = UUID.randomUUID() + "_" + file.getOriginalFilename();
            Path filePath = uploadPath.resolve(filename);
            Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);

            PropertyImage image = PropertyImage.builder()
                .property(property)
                .imageUrl("/uploads/" + filename)
                .isPrimary(firstImage)
                .build();

            if (property.getImages() == null) property.setImages(new ArrayList<>());
            property.getImages().add(image);
            firstImage = false;
        }

        return toResponse(propertyRepository.save(property));
    }

    // ── Map to Response ────────────────────────────
    private PropertyDTO.Response toResponse(Property p) {
        List<String> imageUrls = p.getImages() == null ? new ArrayList<>() :
            p.getImages().stream().map(PropertyImage::getImageUrl).collect(Collectors.toList());

        return PropertyDTO.Response.builder()
            .id(p.getId())
            .title(p.getTitle())
            .description(p.getDescription())
            .type(p.getType().name())
            .price(p.getPrice())
            .address(p.getAddress())
            .latitude(p.getLatitude())
            .longitude(p.getLongitude())
            .areaSqft(p.getAreaSqft())
            .bedrooms(p.getBedrooms())
            .bathrooms(p.getBathrooms())
            .status(p.getStatus().name())
            .ownerName(p.getOwner().getName())
            .ownerId(p.getOwner().getId())
            .imageUrls(imageUrls)
            .createdAt(p.getCreatedAt())
            .updatedAt(p.getUpdatedAt())
            .build();
    }
}
