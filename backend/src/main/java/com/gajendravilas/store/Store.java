package com.gajendravilas.store;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "stores")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Store {
    @Id
    private UUID id;

    @Column(nullable = false, unique = true, length = 40)
    private String code;

    @Column(nullable = false, length = 160)
    private String name;

    @Column(name = "address_line1", nullable = false)
    private String addressLine1;

    @Column(name = "address_line2")
    private String addressLine2;

    @Column(nullable = false, length = 100)
    @Builder.Default
    private String city = "Virudhunagar";

    @Column(nullable = false, length = 100)
    @Builder.Default
    private String state = "Tamil Nadu";

    @Column(nullable = false, length = 15)
    private String pincode;

    @Column(nullable = false, length = 25)
    private String phone;

    @Column(length = 160)
    private String email;

    @Column(name = "opening_hours", nullable = false, length = 120)
    @Builder.Default
    private String openingHours = "Everyday: 9:00 AM - 9:30 PM";

    @Column(name = "google_maps_url", length = 500)
    private String googleMapsUrl;

    @Column(name = "image_url", length = 500)
    private String imageUrl;

    @Column(name = "is_active", nullable = false)
    @Builder.Default
    private boolean active = true;

    @Column(name = "pickup_enabled", nullable = false)
    @Builder.Default
    private boolean pickupEnabled = true;

    @Column(name = "delivery_enabled", nullable = false)
    @Builder.Default
    private boolean deliveryEnabled = true;

    @Column(name = "delivery_radius_km", nullable = false)
    @Builder.Default
    private int deliveryRadiusKm = 15;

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
