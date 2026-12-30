package com.gajendravilas.customer;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface CustomerAddressRepository extends JpaRepository<CustomerAddress, UUID> {
    List<CustomerAddress> findByUserIdOrderByDefaultAddressDescCreatedAtDesc(UUID userId);
    Optional<CustomerAddress> findByIdAndUserId(UUID id, UUID userId);
}
