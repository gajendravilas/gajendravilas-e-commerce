package com.gajendravilas.store;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface DeliverySlotRepository extends JpaRepository<DeliverySlot, UUID> {
    List<DeliverySlot> findByActiveTrueOrderByStartTimeAsc();
}
