package com.gajendravilas.store;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;
import java.time.LocalTime;
import java.util.UUID;

@Entity
@Table(name = "delivery_slots")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DeliverySlot {
    @Id
    private UUID id;

    @Column(name = "store_id")
    private UUID storeId;

    @Column(nullable = false, length = 80)
    private String label;

    @Column(name = "start_time", nullable = false)
    private LocalTime startTime;

    @Column(name = "end_time", nullable = false)
    private LocalTime endTime;

    @Column(name = "cutoff_hours_before", nullable = false)
    @Builder.Default
    private int cutoffHoursBefore = 2;

    @Column(name = "max_orders", nullable = false)
    @Builder.Default
    private int maxOrders = 50;

    @Column(name = "is_active", nullable = false)
    @Builder.Default
    private boolean active = true;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    @PrePersist
    void prePersist() {
        if (id == null) id = UUID.randomUUID();
        if (createdAt == null) createdAt = Instant.now();
    }
}
