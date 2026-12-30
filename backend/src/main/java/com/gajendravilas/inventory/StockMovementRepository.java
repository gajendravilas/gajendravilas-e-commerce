package com.gajendravilas.inventory;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface StockMovementRepository extends JpaRepository<StockMovement, UUID> {
    Page<StockMovement> findByInventoryIdOrderByCreatedAtDesc(UUID inventoryId, Pageable pageable);
    Page<StockMovement> findAllByOrderByCreatedAtDesc(Pageable pageable);
}
