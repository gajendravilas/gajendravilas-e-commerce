package com.gajendravilas.store;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface DeliveryZoneRepository extends JpaRepository<DeliveryZone, UUID> {
    Optional<DeliveryZone> findByPincodeAndActiveTrue(String pincode);
    List<DeliveryZone> findAllByOrderByPincodeAsc();
}
