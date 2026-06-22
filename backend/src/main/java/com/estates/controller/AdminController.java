package com.estates.controller;

import com.estates.model.User;
import com.estates.repository.UserRepository;
import com.estates.repository.PropertyRepository;
import com.estates.dto.PropertyDTO;
import com.estates.service.PropertyService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:3000")
public class AdminController {

    private final UserRepository userRepository;
    private final PropertyRepository propertyRepository;
    private final PropertyService propertyService;

    @GetMapping("/users")
    public ResponseEntity<List<User>> getAllUsers() {
        return ResponseEntity.ok(userRepository.findAll());
    }

    @DeleteMapping("/users/{id}")
    public ResponseEntity<Void> deleteUser(@PathVariable Long id) {
        userRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/users/{id}/role")
    public ResponseEntity<User> updateUserRole(
            @PathVariable Long id,
            @RequestParam User.Role role) {
        User user = userRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("User not found"));
        user.setRole(role);
        return ResponseEntity.ok(userRepository.save(user));
    }

    @GetMapping("/properties")
    public ResponseEntity<List<PropertyDTO.Response>> getAllProperties() {
        return ResponseEntity.ok(propertyService.getAllProperties());
    }

    @DeleteMapping("/properties/{id}")
    public ResponseEntity<Void> deleteProperty(@PathVariable Long id) {
        propertyRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/stats")
    public ResponseEntity<?> getStats() {
        long totalUsers    = userRepository.count();
        long totalProps    = propertyRepository.count();
        long ownerCount    = userRepository.findAll().stream()
            .filter(u -> u.getRole() == User.Role.OWNER).count();
        long userCount     = userRepository.findAll().stream()
            .filter(u -> u.getRole() == User.Role.USER).count();

        return ResponseEntity.ok(java.util.Map.of(
            "totalUsers",      totalUsers,
            "totalProperties", totalProps,
            "totalOwners",     ownerCount,
            "totalRegularUsers", userCount
        ));
    }
}
