package com.gajendravilas.store;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "delivery_zones")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DeliveryZone {
    @Id
    private UUID id;

    @Column(name = "store_id")
    private UUID storeId;

    @Column(nullable = false, unique = true, length = 15)
    private String pincode;

    @Column(name = "area_name", nullable = false, length = 150)
    private String areaName;

    @Column(nullable = false, length = 100)
    private String city;

    @Column(nullable = false, length = 100)
    @Builder.Default
    private String state = "Tamil Nadu";

    @Column(name = "min_order_amount", nullable = false, precision = 12, scale = 2)
    @Builder.Default
    private BigDecimal minOrderAmount = BigDecimal.ZERO;

    @Column(name = "delivery_fee", nullable = false, precision = 12, scale = 2)
    @Builder.Default
    private BigDecimal deliveryFee = new BigDecimal("60.00");

    @Column(name = "free_delivery_threshold", nullable = false, precision = 12, scale = 2)
    @Builder.Default
    private BigDecimal freeDeliveryThreshold = new BigDecimal("999.00");

    @Column(name = "estimated_days", nullable = false)
    @Builder.Default
    private int estimatedDays = 1;

    @Column(name = "same_day_available", nullable = false)
    @Builder.Default
    private boolean sameDayAvailable = false;

    @Column(name = "cod_available", nullable = false)
    @Builder.Default
    private boolean codAvailable = true;

    @Column(name = "is_active", nullable = false)
    @Builder.Default
    private boolean active = true;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @PrePersist
    void prePersist() {
        if (id == null) id = UUID.randomUUID();
        Instant now = Instant.now();
        if (createdAt == null) createdAt = now;
        if (updatedAt == null) updatedAt = now;
    }

    @PreUpdate
    void preUpdate() {
        updatedAt = Instant.now();
    }
}
