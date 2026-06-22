package com.estates.repository;

import com.estates.model.PurchaseRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface PurchaseRequestRepository extends JpaRepository<PurchaseRequest, Long> {
    List<PurchaseRequest> findByPropertyOwnerIdOrderByCreatedAtDesc(Long ownerId);
    List<PurchaseRequest> findByPropertyIdOrderByCreatedAtDesc(Long propertyId);
    boolean existsByBuyerEmailAndPropertyId(String email, Long propertyId);
}
