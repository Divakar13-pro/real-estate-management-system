package com.estates.repository;

import com.estates.model.Property;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface PropertyRepository extends JpaRepository<Property, Long> {
    List<Property> findByOwnerId(Long ownerId);
    List<Property> findByType(Property.PropertyType type);
    List<Property> findByStatus(Property.PropertyStatus status);
}
